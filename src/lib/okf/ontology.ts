/**
 * CARDIOAI OKF (Ontology-grounded Knowledge Framework)
 * Core Cardiovascular Clinical Ontology & Knowledge Graph
 * 
 * Formal structured entities, clinical relationships, therapeutic guidelines,
 * diagnostic biomarker criteria, and contraindications.
 */

export interface ClinicalEntity {
  id: string;
  name: string;
  category: 'pathology' | 'biomarker' | 'guideline' | 'pharmacotherapy' | 'diagnostic_criterion';
  synonyms: string[];
  description: string;
  clinicalStandard: string; // e.g. "ACC/AHA 2019", "ESC 2021", "ADA 2024"
  normalRange?: string;
  criticalThreshold?: string;
  relations: Array<{
    relation: 'INDICATES' | 'TREATS' | 'EXACERBATES' | 'CONTRAINDICATED_IN' | 'CORRELATES_WITH' | 'RECOMMENDS';
    targetId: string;
    targetName: string;
    evidenceLevel: 'Class I (Level A)' | 'Class I (Level B)' | 'Class IIa (Level B)' | 'Class IIb (Level C)' | 'Class III (Harm)';
    rationale: string;
  }>;
}

export const CARDIO_ONTOLOGY: Record<string, ClinicalEntity> = {
  // Pathologies
  ascvd: {
    id: 'ascvd',
    name: 'Atherosclerotic Cardiovascular Disease (ASCVD)',
    category: 'pathology',
    synonyms: ['coronary artery disease', 'cad', 'heart disease', 'ischemic heart disease', 'ihd', 'myocardial infarction'],
    description: 'Spectrum of conditions caused by arterial plaque buildup, comprising acute coronary syndromes, myocardial infarction, stable angina, and arterial revascularization.',
    clinicalStandard: 'ACC/AHA 2019 Primary Prevention Guidelines',
    relations: [
      {
        relation: 'RECOMMENDS',
        targetId: 'statin_high_intensity',
        targetName: 'High-Intensity Statin Therapy (Atorvastatin 40-80mg or Rosuvastatin 20-40mg)',
        evidenceLevel: 'Class I (Level A)',
        rationale: 'Primary target is ≥50% reduction in baseline LDL-C to lower secondary ischemic event risk.'
      },
      {
        relation: 'CORRELATES_WITH',
        targetId: 'calcium_score',
        targetName: 'Coronary Artery Calcium (CAC) Scoring',
        evidenceLevel: 'Class IIa (Level B)',
        rationale: 'CAC > 100 Agatston units reclassifies intermediate-risk individuals into high-risk statin benefit.'
      }
    ]
  },
  hypertension: {
    id: 'hypertension',
    name: 'Essential & Secondary Hypertension',
    category: 'pathology',
    synonyms: ['hypertension', 'high blood pressure', 'blood pressure', 'elevated bp', 'hypertensive', 'trestbps', 'systolic bp', 'diastolic bp', 'bp'],
    description: 'Chronic sustained elevation of systemic arterial pressure exceeding clinical normative thresholds.',
    clinicalStandard: 'ESC/ESH 2024 & ACC/AHA 2017 Guidelines',
    normalRange: '< 120 / < 80 mmHg',
    criticalThreshold: '≥ 140 / 90 mmHg (Stage 2) or > 180 / 120 mmHg (Hypertensive Crisis)',
    relations: [
      {
        relation: 'INDICATES',
        targetId: 'first_line_antihypertensive',
        targetName: 'ACE-I / ARB / CCB / Thiazide-like Diuretic',
        evidenceLevel: 'Class I (Level A)',
        rationale: 'Initiate dual combination therapy in Stage 2 hypertension for cardiovascular and renal event mitigation.'
      },
      {
        relation: 'EXACERBATES',
        targetId: 'ascvd',
        targetName: 'Atherosclerotic Cardiovascular Disease',
        evidenceLevel: 'Class I (Level A)',
        rationale: 'Each 20 mmHg increase in systolic BP doubles cardiovascular mortality across 40-89 age cohorts.'
      }
    ]
  },
  diabetes_t2: {
    id: 'diabetes_t2',
    name: 'Type 2 Diabetes Mellitus with Cardiovascular Risk',
    category: 'pathology',
    synonyms: ['diabetes', 't2d', 'hyperglycemia', 'fbs', 'elevated blood sugar', 'fasting blood glucose'],
    description: 'Metabolic disease of insulin resistance and deficiency associated with accelerated macrovascular and microvascular atherosclerosis.',
    clinicalStandard: 'ADA Standards of Care in Diabetes 2024',
    normalRange: 'Fasting glucose 70-99 mg/dL; HbA1c < 5.7%',
    criticalThreshold: 'Fasting glucose ≥ 126 mg/dL; HbA1c ≥ 6.5%',
    relations: [
      {
        relation: 'RECOMMENDS',
        targetId: 'sglt2i_glp1ra',
        targetName: 'SGLT2 Inhibitor (Empagliflozin/Dapagliflozin) or GLP-1 RA (Semaglutide)',
        evidenceLevel: 'Class I (Level A)',
        rationale: 'Independent of baseline HbA1c, proven to reduce MACE (Major Adverse Cardiac Events) and heart failure hospitalization.'
      }
    ]
  },
  angina_ischemia: {
    id: 'angina_ischemia',
    name: 'Myocardial Ischemia & Angina Pectoris',
    category: 'pathology',
    synonyms: ['angina', 'chest pain', 'cp', 'exang', 'oldpeak', 'st depression', 'ischemic pain'],
    description: 'Substernal chest discomfort precipitated by exertion, emotion, or stress, reflecting an imbalance between myocardial oxygen demand and supply.',
    clinicalStandard: 'Cleveland Clinic Diagnostic Protocol & ACC/AHA 2023 Chronic Coronary Disease Guidelines',
    relations: [
      {
        relation: 'INDICATES',
        targetId: 'ischemia_workup',
        targetName: 'Functional Stress Imaging / Coronary CT Angiography',
        evidenceLevel: 'Class I (Level B)',
        rationale: 'Exercise-induced ST depression > 1.0 mm (oldpeak) with angina (exang=1) indicates high probability of obstructive epicardial disease.'
      }
    ]
  },

  // Biomarkers & Features
  oldpeak_biomarker: {
    id: 'oldpeak_biomarker',
    name: 'ST Depression Induced by Exercise Relative to Rest (oldpeak)',
    category: 'biomarker',
    synonyms: ['oldpeak', 'st segment depression', 'st depression', 'exercise ecg depression'],
    description: 'Electrocardiographic measurement in millimeters of horizontal or downsloping ST-segment displacement below baseline during treadmill exertion.',
    clinicalStandard: 'Standard Bruce Treadmill Protocol',
    normalRange: '0.0 mm (no depression)',
    criticalThreshold: '≥ 2.0 mm (severe ischemia)',
    relations: [
      {
        relation: 'CORRELATES_WITH',
        targetId: 'ascvd',
        targetName: 'Multi-vessel Coronary Disease',
        evidenceLevel: 'Class I (Level A)',
        rationale: 'Oldpeak is one of the highest weighted predictive parameters in CardioAI Stacking Ensemble.'
      }
    ]
  },
  cholesterol_biomarker: {
    id: 'cholesterol_biomarker',
    name: 'Serum Total Cholesterol & Atherogenic Lipoproteins (chol)',
    category: 'biomarker',
    synonyms: ['chol', 'serum cholesterol', 'total cholesterol', 'ldl', 'lipid profile'],
    description: 'Sum of all circulating cholesterol fractions measured in fasting plasma in mg/dL.',
    clinicalStandard: 'NCEP ATP III & ACC/AHA Multi-Society Cholesterol Guidelines',
    normalRange: '< 200 mg/dL (Total); < 100 mg/dL (LDL-C)',
    criticalThreshold: '≥ 240 mg/dL (Severe hypercholesterolemia)',
    relations: [
      {
        relation: 'RECOMMENDS',
        targetId: 'statin_high_intensity',
        targetName: 'Statin Pharmacotherapy',
        evidenceLevel: 'Class I (Level A)',
        rationale: 'Cumulative exposure to apoB-containing lipoproteins drives atherogenesis.'
      }
    ]
  },
  fluoroscopy_ca: {
    id: 'fluoroscopy_ca',
    name: 'Major Epicardial Vessels Colored by Fluoroscopy (ca: 0-3)',
    category: 'biomarker',
    synonyms: ['ca', 'major vessels', 'fluoroscopy vessels', 'coronary calcification count'],
    description: 'Number of major epicardial coronary arteries (LAD, LCx, RCA) demonstrating calcific opacity on fluoroscopic screening.',
    clinicalStandard: 'Fluoroscopic Diagnostic Criteria',
    normalRange: '0 vessels',
    criticalThreshold: '≥ 2 vessels (Multi-vessel calcification)',
    relations: [
      {
        relation: 'INDICATES',
        targetId: 'ascvd',
        targetName: 'Advanced Coronary Atherosclerosis',
        evidenceLevel: 'Class I (Level A)',
        rationale: 'ca=2 or 3 exhibits high positive likelihood ratio for significant anatomical stenosis.'
      }
    ]
  }
};

/**
 * Deterministic Entity & Concept Extractor
 */
export function resolveClinicalEntities(query: string): ClinicalEntity[] {
  const normalized = query.toLowerCase();
  const matchedEntities: ClinicalEntity[] = [];

  for (const entity of Object.values(CARDIO_ONTOLOGY)) {
    // Check primary name
    if (normalized.includes(entity.name.toLowerCase())) {
      matchedEntities.push(entity);
      continue;
    }

    // Check entity name keywords (> 4 characters)
    const nameKeywords = entity.name.toLowerCase().split(/[\s,()/-]+/).filter(w => w.length > 4);
    const hasNameKeyword = nameKeywords.some(kw => normalized.includes(kw));
    if (hasNameKeyword) {
      matchedEntities.push(entity);
      continue;
    }

    // Check synonyms
    const hasSynonym = entity.synonyms.some(syn => {
      if (syn.length <= 3) {
        const regex = new RegExp(`\\b${syn}\\b`, 'i');
        return regex.test(normalized);
      }
      return normalized.includes(syn);
    });

    if (hasSynonym) {
      matchedEntities.push(entity);
    }
  }

  return matchedEntities;
}
