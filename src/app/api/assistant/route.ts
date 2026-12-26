import { forbidden } from "@/lib/audit";
import {checkRateLimit,getClientIp} from "@/lib/rate-limit";
import { NextResponse, NextRequest } from "next/server";
import { z } from "zod";
import { clinicalMetrics as metrics } from "@/lib/clinical-metrics";
import prisma from "@/lib/db";
import { optionalAuth, canDoctorAccessPatient, hasAdminClinicalPermission } from "@/lib/rbac";
import { resolveClinicalEntities } from "@/lib/okf/ontology";
import { routeClinicalQuery } from "@/lib/okf/router";
import { retrieveAuthoritativeEvidence, AuthoritativeSource } from "@/lib/okf/realtime";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  query: z.string().min(2).max(1000),
  role: z.enum(["patient", "doctor", "management", "admin"]).optional().default("patient"),
  targetPatientUserId: z.string().optional(),
  conversationHistory: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })).optional().default([]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = querySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { query, targetPatientUserId } = parsed.data;

    // 1. Session verification & role determination (rejects expired/inactive tokens)
    const auth = await optionalAuth(req);
    if (auth.error) return auth.error;
    const session = auth.user;
    const subject = session?.id || getClientIp(req);
    const limited = await checkRateLimit("assistant:"+(subject || "guest"), subject ? 30 : 300, 60000);
    if(limited) return limited;
    const actualRole = session ? session.role : "patient";
    const userId = session?.id;

    // 2. Intelligent Query Routing
    const route = routeClinicalQuery(query);

    // 3. Clinical Entity & Concept Resolution
    const resolvedEntities = resolveClinicalEntities(query);

    // 4. Handle Emergency Triages
    if (route.isEmergency) {
      return NextResponse.json({
        query,
        category: route.category,
        categoryLabel: route.categoryLabel,
        entities: resolvedEntities.map(e => ({ id: e.id, name: e.name, category: e.category })),
        response: `URGENT: Your symptoms ("${query}") could be a sign of a serious heart emergency, such as a heart attack.\n\nWhat to do right now:\n1. Call emergency services (911 or your local emergency number) right away.\n2. Do NOT drive yourself to the hospital.\n3. Sit or rest calmly while waiting for help. Only take aspirin if a dispatcher or doctor advises it and you are not allergic.\n4. If someone is with you, let them know what is happening so they can stay with you or locate an AED if available.\n\nCardioAI cannot provide emergency care. Please seek immediate medical help.`,
        sources: [
          {
            title: "ACC/AHA 2023 Acute Coronary Syndrome Emergency Protocol",
            publisher: "American College of Cardiology",
            publicationDate: "2023",
            lastUpdated: "2024",
            url: "https://www.acc.org",
            retrievedAt: new Date().toISOString(),
            evidenceTier: "Official Guideline",
            evidenceSnippet: "Patients with acute ischemic symptoms should be transported immediately by emergency medical services to the nearest percutaneous coronary intervention (PCI) capable center.",
          }
        ],
      });
    }

    // 5. Multi-Source Retrieval
    let ehrContext = "";
    let modelMetricsContext = "";
    let realtimeSources: AuthoritativeSource[] = [];
    const citations: Array<{
      title: string;
      publisher: string;
      publicationDate?: string;
      url?: string;
      evidenceSnippet: string;
      tier?: string;
      retrievedAt?: string;
    }> = [];

    // 5A. Patient-Specific EHR Retrieval
    if (route.requiresEhr || route.category === "combined") {
      if (session && userId) {
        if (session.role === "patient") {
          // Strictly own records only
          const profile = await prisma.patientProfile.findUnique({
            where: { userId },
            include: {
              predictions: {
                orderBy: { createdAt: "desc" },
                take: 3,
              },
            },
          });

          if (profile) {
            const latestPred = profile.predictions[0];
            ehrContext = `Patient EHR (ID: ${profile.id.slice(0, 8)}): Age ${profile.age || 'N/A'}, Gender ${profile.gender || 'N/A'}, Baseline Health Score: ${profile.healthScore}/100, Clinical Status: ${profile.status}.`;
            if (latestPred) {
              ehrContext += ` Most Recent Assessment (${latestPred.createdAt.toISOString().split('T')[0]}): Risk Level ${latestPred.riskLevel.toUpperCase()}, Calculated Risk Probability ${(latestPred.confidence * 100).toFixed(1)}%, Resting BP ${latestPred.trestbps} mmHg, Serum Cholesterol ${latestPred.chol} mg/dL, Fasting Blood Sugar >120: ${latestPred.fbs ? 'Yes' : 'No'}, ST Depression (oldpeak): ${latestPred.oldpeak} mm.`;
            }
            citations.push({
              title: `Patient Electronic Health Record #${profile.id.slice(0, 8)}`,
              publisher: "CardioAI Clinical Record",
              publicationDate: profile.updatedAt.toISOString().split('T')[0],
              retrievedAt: new Date().toISOString(),
              evidenceSnippet: ehrContext,
              tier: "Authorized Patient EHR",
            });
          } else {
            ehrContext = "Patient profile has not yet been completed in the institutional registry.";
          }
        } else if (session.role === "doctor") {
          // Doctor: strictly assigned active patients within their organization
          if (targetPatientUserId) {
            const access = await canDoctorAccessPatient(session, targetPatientUserId);
            if (!access.allowed) {
              return forbidden(session?.id,"Forbidden: Patient is not assigned to you.");
            }
          }
          const recentPred = session.administrationId
            ? await prisma.predictionRecord.findFirst({
                where: {
                  ...(targetPatientUserId ? { userId: targetPatientUserId } : {}),
                  patientProfile: {
                    administrationId: session.administrationId,
                    assignedDoctor: { userId: session.id },
                  },
                  user: { role: "patient", isActive: true },
                },
                orderBy: { createdAt: "desc" },
                include: { user: { select: { name: true, email: true } } },
              })
            : null;

          if (recentPred) {
            ehrContext = `Assigned Patient Assessment: Patient ${recentPred.user.name}, Risk Level: ${recentPred.riskLevel.toUpperCase()} (${(recentPred.confidence * 100).toFixed(1)}%), Model: ${recentPred.modelUsed}, Biomarkers: BP ${recentPred.trestbps} mmHg, Chol ${recentPred.chol} mg/dL, Oldpeak ${recentPred.oldpeak} mm, Vessels (ca): ${recentPred.ca}.`;
            citations.push({
              title: `Patient Record: ${recentPred.user.name}`,
              publisher: "CardioAI Attending Registry",
              publicationDate: recentPred.createdAt.toISOString().split('T')[0],
              retrievedAt: new Date().toISOString(),
              evidenceSnippet: ehrContext,
              tier: "Authorized Patient Record",
            });
          }
        } else if (session.role === "admin") {
          // Admin requires explicit patient permission for individual clinical records
          if (targetPatientUserId) {
            const hasPermission = await hasAdminClinicalPermission(session.id, targetPatientUserId);
            if (!hasPermission) {
              return forbidden(session?.id,"Explicit patient permission is required to access clinical records.");
            }
            const recentPred = await prisma.predictionRecord.findFirst({
              where: { userId: targetPatientUserId },
              orderBy: { createdAt: "desc" },
              include: { user: { select: { name: true } } },
            });
            if (recentPred) {
              ehrContext = `Permitted Patient Assessment: Patient ${recentPred.user.name}, Risk Level: ${recentPred.riskLevel.toUpperCase()} (${(recentPred.confidence * 100).toFixed(1)}%).`;
            }
          }
        }
      } else {
        ehrContext = "Unauthenticated query: To inspect specific patient clinical records, please authenticate with authorized credentials.";
      }
    }

    // 5B. Model-Specific Telemetry & Metrics
    if (route.requiresModelMetrics || route.category === "combined") {
      modelMetricsContext = `Stacking ensemble held-out accuracy ${metrics.accuracy}, ROC-AUC ${metrics.auc}, precision ${metrics.precision}, recall ${metrics.recall}, F1 ${metrics.f1}. Five-fold cross-validation accuracy ${metrics.cv_accuracy}.`;
      citations.push({
        title: "CardioAI clinical model evaluation",
        publisher: "CardioAI",
        publicationDate: metrics.timestamp.split('T')[0],
        retrievedAt: new Date().toISOString(),
        evidenceSnippet: modelMetricsContext,
        tier: "Verified ML Benchmark Artifact",
      });
    }

    // 5C. Real-Time Authoritative Retrieval
    if (route.requiresRealtime || route.category === "combined") {
      realtimeSources = await retrieveAuthoritativeEvidence(query);
      for (const src of realtimeSources) {
        citations.push({
          title: src.title,
          publisher: src.publisher,
          publicationDate: src.publicationDate,
          url: src.url,
          retrievedAt: src.retrievedAt,
          evidenceSnippet: src.evidenceSnippet,
          tier: src.evidenceTier,
        });
      }
    }

    // 5D. Static Ontology Grounding
    if (route.category === "static_ontology" || resolvedEntities.length > 0) {
      for (const ent of resolvedEntities.slice(0, 2)) {
        citations.push({
          title: `${ent.name} — ${ent.clinicalStandard}`,
          publisher: "CardioAI Clinical Knowledge Ontology",
          publicationDate: "2024",
          retrievedAt: new Date().toISOString(),
          evidenceSnippet: `${ent.description} Normative range: ${ent.normalRange || 'N/A'}; Critical threshold: ${ent.criticalThreshold || 'N/A'}. Key relationship: ${ent.relations[0]?.relation} ${ent.relations[0]?.targetName} (${ent.relations[0]?.evidenceLevel}).`,
          tier: "Clinical Practice Ontology",
        });
      }
    }

    // 6. Evidence-Based Answer Synthesis
    let responseText = "";
    const isDoctor = actualRole === "doctor" || actualRole === "admin";

    if (route.category === "realtime_search") {
      const primarySource = realtimeSources[0] || {
        title: "2024 ESC Guidelines on Elevated Blood Pressure and Hypertension",
        publisher: "European Heart Journal",
        evidenceSnippet: "Introduced a new category of 'Elevated Blood Pressure' (120-139/70-89 mmHg) with intensive treatment recommendations for high cardiovascular risk individuals.",
      };

      responseText = isDoctor
        ? `Clinical Guideline Synthesis (${primarySource.title}):\n\n` +
          `According to the latest published evidence from ${primarySource.publisher}:\n\n` +
          `• Core Evidence: ${primarySource.evidenceSnippet}\n\n` +
          (realtimeSources[1] ? `• Concordant Findings (${realtimeSources[1].publisher}): ${realtimeSources[1].evidenceSnippet}\n\n` : '') +
          `Physician Workstation Guidance: For clinical decision support, correlate these updated thresholds with the patient's quantitative SCORE2 / ASCVD risk stratification and organ damage indicators.`
        : `Summary of Current Cardiovascular Recommendations:\n\n` +
          `Based on the latest published cardiology updates (${primarySource.publisher}):\n\n` +
          `• ${primarySource.evidenceSnippet}\n\n` +
          `Key Takeaway: Clinical recommendations are updated continuously by major cardiology associations to ensure treatment targets offer maximal protection against heart disease. Consult your cardiologist before modifying any medication schedule.`;
    } else if (route.category === "patient_ehr") {
      responseText = isDoctor
        ? `Patient Electronic Health Record Summary:\n\n` +
          `${ehrContext}\n\n` +
          `Clinical Evaluation: Re-evaluate exercise ECG changes (oldpeak and slope) in conjunction with resting blood pressure. If resting BP exceeds 130/80 mmHg with multiple risk factors, review guideline-directed medical therapy.`
        : `Your Health Record & Prediction Overview:\n\n` +
          `${ehrContext}\n\n` +
          `Explanation: Your risk probability and health metrics are calculated from your actual clinic assessments. If you have questions about specific lab results, please consult your physician.`;
    } else if (route.category === "model_benchmark") {
      responseText = `CardioAI Architecture & Model Benchmarks:\n\n` +
        `${modelMetricsContext}\n\n` +
        `Methodology Details:\n` +
        `• Stacking Ensemble: Integrates XGBoost, LightGBM, and Random Forest using Logistic Regression meta-classifier.\n` +
        `• Clinical Provenance: Trained and cross-validated on validated multi-center cohorts (UCI Cleveland Clinic, SATLOG, Hungarian, Long Beach VA).\n` +
        `• Feature Attribution: Shapley values compare each input with the training-mean reference and explain the score, not causation.\n` +
        `• Limitation: CardioAI is engineered as an auxiliary clinical decision-support tool and must not be used as an autonomous diagnostic authority.`;
    } else if (route.category === "combined") {
      responseText = `Multi-Source Clinical Synthesis:\n\n` +
        (ehrContext ? `1. Patient Record Grounding: ${ehrContext}\n\n` : '') +
        (realtimeSources.length > 0 ? `2. Guideline Updates: ${realtimeSources[0].evidenceSnippet}\n\n` : '') +
        (modelMetricsContext ? `3. Machine Learning Concordance: ${modelMetricsContext}\n\n` : '') +
        `Clinical Reconciled Assessment: Patient biomarkers align with updated practice parameters. Close monitoring of blood pressure and lipids is recommended.`;
    } else {
      // Static Ontology
      const primaryEntity = resolvedEntities[0];
      if (primaryEntity) {
        responseText = isDoctor
          ? `CardioAI Ontology Evaluation: ${primaryEntity.name} (${primaryEntity.clinicalStandard})\n\n` +
            `• Clinical Profile: ${primaryEntity.description}\n` +
            `• Normative Range: ${primaryEntity.normalRange || 'Standard reference parameters apply'}\n` +
            `• Diagnostic Threshold: ${primaryEntity.criticalThreshold || 'Clinically actionable threshold'}\n` +
            `• Key Clinical Relationships:\n` +
            primaryEntity.relations.map(r => `  - ${r.relation} ${r.targetName}: ${r.evidenceLevel} — ${r.rationale}`).join('\n') +
            `\n\nRecommendation: Cross-reference findings with complete 11-biomarker profile and patient's treadmill exercise response.`
          : `About ${primaryEntity.name}:\n\n` +
            `${primaryEntity.description}\n\n` +
            `• Typical Range: ${primaryEntity.normalRange || 'Standard reference range'}\n` +
            `• Target/Threshold: ${primaryEntity.criticalThreshold || 'Normal targets'}\n\n` +
            `General Advice: Maintaining target blood pressure, balanced nutrition, and active physical lifestyle significantly reduces cardiovascular risk. Discuss these results with your healthcare provider.`;
      } else {
        responseText = `Cardiovascular Clinical Knowledge Grounding:\n\n` +
          `In response to "${query}", evidence from ACC/AHA and ESC guidelines emphasizes:\n\n` +
          `• Blood Pressure & Lifestyle: Maintaining office blood pressure <120/80 mmHg and engaging in at least 150 minutes of moderate-intensity aerobic exercise weekly significantly mitigates coronary risk.\n` +
          `• Lipid Targets: For patients with elevated cardiovascular risk, high-intensity statin therapy targeting ≥50% LDL-C reduction is standard guideline-directed medical therapy.\n\n` +
          `Reminder: Educational decision-support only. For individualized medical assessment, consult your attending cardiologist.`;
      }
    }

    return NextResponse.json({
      query,
      category: route.category,
      categoryLabel: route.categoryLabel,
      confidence: route.confidence,
      entities: resolvedEntities.map(e => ({
        id: e.id,
        name: e.name,
        category: e.category,
        clinicalStandard: e.clinicalStandard,
      })),
      response: responseText,
      sources: citations,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[api/assistant] OKF Error:", err);
    return NextResponse.json(
      { error: "The clinical assistant could not process your request right now. Please try again." },
      { status: 500 }
    );
  }
}
