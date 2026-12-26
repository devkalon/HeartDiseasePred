type Review={reviewedAt?:string,reviewedBy?:string,clinicalNotes?:string,createdAt?:string,id?:string};
type Clinical=Review & {modelUsed?:string,model_used?:string,age:number,sex:number,cp:number,trestbps:number,chol:number,fbs:number,restecg:number,thalach:number,exang:number,oldpeak:number,slope:number,prediction:number,riskLevel:string,risk_probability:number};
type ECG=Review & {modality?:string,diagnosis_title:string,primary_diagnosis:string,source:string,model_used:string,confidence:number,risk_level:string,clinical_recommendation:string,probabilities?:Record<string,number>,is_abnormal:boolean};
export function UnifiedClinicalReport({result,ecgResult,patientDisplayName,patientDisplayId,assessmentDate}:{
 result?:Clinical|null,ecgResult?:ECG|null,patientDisplayName:string,patientDisplayId:string,assessmentDate:string
}){
 if(!result&&!ecgResult)return <p>No assessments conducted.</p>;
  const riskPct = result ? Math.round(result.risk_probability * 1000) / 10 : 0;
  const isHighOrCritical = result?.riskLevel === 'high' || result?.riskLevel === 'critical';

  return (
    <>
      {/* Report Header */}
      <div className="border-b-2 border-slate-900 pb-4 mb-5 print:pb-3 print:mb-4">
        <div className="flex justify-between items-start gap-4">
          <div>
            <div className="text-xl font-bold tracking-tight text-slate-950 font-sans">
              CARDIOAI CLINICAL INFORMATICS
            </div>
            <div className="text-xs text-slate-600 font-mono mt-0.5">
              Unified Cardiovascular Risk &amp; 12-Lead ECG AI Decision Support Report
            </div>
          </div>
          <div className="text-right text-[11px] font-mono text-slate-600">
            <div><strong className="text-slate-900">Report ID:</strong> {result?.id || ecgResult?.id || 'CDS-ASSESS-01'}</div>
            <div><strong className="text-slate-900">Generated:</strong> {assessmentDate}</div>
            <div>
              <strong className="text-slate-900">Models:</strong>{' '}
              {[result&&(result.modelUsed||result.model_used||"Clinical model"),ecgResult?.model_used].filter(Boolean).join(" + ")}
            </div>
          </div>
        </div>
      </div>

      {/* Patient Identification Block */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 mb-5 print:mb-4 text-xs grid grid-cols-2 sm:grid-cols-4 gap-4 print-avoid-break">
        <div>
          <span className="text-slate-500 block text-[10px] font-mono uppercase">Subject Name</span>
          <span className="font-bold text-slate-900">{patientDisplayName}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px] font-mono uppercase">Patient ID / MRN</span>
          <span className="font-mono font-semibold text-slate-900">{patientDisplayId}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px] font-mono uppercase">Demographics</span>
          <span className="font-medium text-slate-900">
            {result
              ? `${result.age} Years · ${result.sex === 1 ? 'Male' : 'Female'}`
              : 'Not recorded'}
          </span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px] font-mono uppercase">Clinical Attending</span>
          <span className="font-medium text-slate-900">{result?.reviewedBy || ecgResult?.reviewedBy || 'Pending review'}</span>
        </div>
      </div>

      {/* PART 1: CLINICAL RISK ASSESSMENT (11-PARAMETER SCREENING) */}
      <div className="mb-5 print:mb-4">
        <div className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900 mb-2.5 border-b border-slate-300 pb-1">
          1. Clinical Risk Assessment (11-Parameter Biomarker Screening)
        </div>

        {result ? (
          <>
            <div className="mb-3.5 p-3.5 rounded-lg border-2 border-slate-900 bg-slate-50 print-avoid-break">
              <div className="flex justify-between items-center gap-4">
                <div>
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600">
                    CLINICAL TRIAGE OUTCOME
                  </div>
                  <div className="text-base font-bold text-slate-950 mt-0.5">
                    {result.prediction === 1
                      ? 'Elevated Probability of Obstructive Coronary Artery Disease'
                      : 'Low Probability of Significant Coronary Artery Stenosis'}
                  </div>
                  <div className="text-xs text-slate-700 mt-1">
                    Screening Endpoint: &ge;50% coronary luminal stenosis in &ge;1 major epicardial coronary artery.
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-mono uppercase text-slate-500">Risk Probability</div>
                  <div className="text-3xl font-extrabold font-mono text-slate-950 tabular-metrics">
                    {riskPct}%
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-900 mt-0.5">
                    {result.riskLevel?.toUpperCase() || 'EVALUATED'} RISK TIER
                  </div>
                </div>
              </div>
            </div>

            <div className="print-avoid-break">
              <div className="text-[11px] font-bold font-mono uppercase tracking-wider text-slate-700 mb-1.5">
                Standardized Input Biomarker Matrix
              </div>
              <table className="w-full text-xs text-left border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-mono text-[10px] uppercase">
                    <th className="p-1.5 border border-slate-300">Biomarker</th>
                    <th className="p-1.5 border border-slate-300">Measured Value</th>
                    <th className="p-1.5 border border-slate-300">Target Range</th>
                    <th className="p-1.5 border border-slate-300">Clinical Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-1.5 border border-slate-300 font-medium">Resting Blood Pressure</td>
                    <td className="p-1.5 border border-slate-300 font-mono">{result.trestbps} mmHg</td>
                    <td className="p-1.5 border border-slate-300 font-mono text-slate-600">&lt; 120 mmHg</td>
                    <td className="p-1.5 border border-slate-300">{result.trestbps >= 140 ? 'Stage 2 HTN' : result.trestbps >= 130 ? 'Stage 1 HTN' : 'Normal'}</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 border border-slate-300 font-medium">Serum Cholesterol</td>
                    <td className="p-1.5 border border-slate-300 font-mono">{result.chol} mg/dL</td>
                    <td className="p-1.5 border border-slate-300 font-mono text-slate-600">&lt; 200 mg/dL</td>
                    <td className="p-1.5 border border-slate-300">{result.chol >= 240 ? 'Elevated' : result.chol >= 200 ? 'Borderline' : 'Desirable'}</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 border border-slate-300 font-medium">Fasting Blood Sugar</td>
                    <td className="p-1.5 border border-slate-300 font-mono">{result.fbs === 1 ? '> 120 mg/dL' : '<= 120 mg/dL'}</td>
                    <td className="p-1.5 border border-slate-300 font-mono text-slate-600">&le; 120 mg/dL</td>
                    <td className="p-1.5 border border-slate-300">{result.fbs === 1 ? 'Elevated (>120 mg/dL)' : 'Normal Glycemia'}</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 border border-slate-300 font-medium">Resting 12-Lead ECG</td>
                    <td className="p-1.5 border border-slate-300 font-mono">{result.restecg === 0 ? 'Normal' : result.restecg === 1 ? 'ST-T Wave Abnormality' : 'LV Hypertrophy'}</td>
                    <td className="p-1.5 border border-slate-300 font-mono text-slate-600">Normal Baseline</td>
                    <td className="p-1.5 border border-slate-300">{result.restecg === 0 ? 'Optimal' : 'Repolarization Anomaly'}</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 border border-slate-300 font-medium">Peak Exercise Heart Rate</td>
                    <td className="p-1.5 border border-slate-300 font-mono">{result.thalach} BPM</td>
                    <td className="p-1.5 border border-slate-300 font-mono text-slate-600">&ge; 85% Predicted ({Math.round((220 - result.age) * 0.85)} BPM)</td>
                    <td className="p-1.5 border border-slate-300">{result.thalach >= (220 - result.age) * 0.85 ? 'Adequate Reserve' : 'Submaximal Rate'}</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 border border-slate-300 font-medium">ST-Segment Depression (oldpeak)</td>
                    <td className="p-1.5 border border-slate-300 font-mono">{result.oldpeak.toFixed(1)} mm</td>
                    <td className="p-1.5 border border-slate-300 font-mono text-slate-600">&le; 0.5 mm</td>
                    <td className="p-1.5 border border-slate-300">{result.oldpeak >= 1.0 ? 'Diagnostic of Ischemia' : 'Normal Response'}</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 border border-slate-300 font-medium">ST Peak Slope</td>
                    <td className="p-1.5 border border-slate-300 font-mono">{result.slope === 1 ? 'Upsloping' : result.slope === 2 ? 'Flat' : 'Downsloping'}</td>
                    <td className="p-1.5 border border-slate-300 font-mono text-slate-600">Upsloping</td>
                    <td className="p-1.5 border border-slate-300">{result.slope === 1 ? 'Normal' : 'Ischemic Morphology'}</td>
                  </tr>
                  <tr>
                    <td className="p-1.5 border border-slate-300 font-medium">Exercise Angina &bull; Chest Pain Type</td>
                    <td className="p-1.5 border border-slate-300 font-mono">{result.exang === 1 ? 'Positive' : 'Negative'} &bull; Type {result.cp}</td>
                    <td className="p-1.5 border border-slate-300 font-mono text-slate-600">Negative</td>
                    <td className="p-1.5 border border-slate-300">{result.exang === 1 ? 'Exertional Angina' : 'Asymptomatic / Atypical'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="p-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 text-xs text-slate-600 italic print-avoid-break">
            Not performed during this session.
          </div>
        )}
      </div>

      {/* PART 2: 12-LEAD ECG / ARRHYTHMIA AI RECOGNITION */}
      <div className="mb-5 print:mb-4">
        <div className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900 mb-2.5 border-b border-slate-300 pb-1">
          2. 12-Lead ECG &amp; Waveform AI Recognition
        </div>

        {ecgResult ? (
          <div className="space-y-3 print-avoid-break">
            <div className="p-3.5 rounded-lg border-2 border-slate-900 bg-slate-50">
              <div className="flex justify-between items-center gap-4">
                <div>
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600">
                    {ecgResult.modality === 'holter' ? 'AMBULATORY HOLTER BEAT CLASSIFICATION' : '12-LEAD ECG AI CLASSIFICATION (RESEARCH ONLY)'}
                  </div>
                  <div className="text-base font-bold text-slate-950 mt-0.5">
                    {ecgResult.diagnosis_title} ({ecgResult.primary_diagnosis})
                  </div>
                  <div className="text-xs text-slate-700 mt-1">
                    <strong>Source:</strong> {ecgResult.source} &bull; <strong>Model:</strong> {ecgResult.model_used}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-mono uppercase text-slate-500">AI Confidence</div>
                  <div className="text-3xl font-extrabold font-mono text-slate-950 tabular-metrics">
                    {ecgResult.confidence}%
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-900 mt-0.5">
                    {ecgResult.risk_level.toUpperCase()} RISK TIER
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
              <strong className="block text-slate-900 mb-1">ECG Clinical Protocol &amp; Interpretation:</strong>
              <p className="text-slate-700 leading-relaxed text-[11px]">{ecgResult.clinical_recommendation}</p>
            </div>

            <div>
              <div className="text-[11px] font-bold font-mono uppercase tracking-wider text-slate-700 mb-1.5">
                Diagnostic Class Probability Distribution
              </div>
              <table className="w-full text-xs text-left border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-mono text-[10px] uppercase">
                    <th className="p-1.5 border border-slate-300">Diagnostic Class</th>
                    <th className="p-1.5 border border-slate-300">Probability</th>
                    <th className="p-1.5 border border-slate-300">Classification Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {Object.entries(ecgResult.probabilities || {}).map(([clsKey, prob]) => {
                    const pct = Math.round(prob * 100);
                    const isPrimary = clsKey === ecgResult.primary_diagnosis;
                    return (
                      <tr key={clsKey} className={isPrimary ? 'bg-slate-50 font-semibold' : ''}>
                        <td className="p-1.5 border border-slate-300 font-mono">{clsKey}</td>
                        <td className="p-1.5 border border-slate-300 font-mono">{pct}%</td>
                        <td className="p-1.5 border border-slate-300">
                          {isPrimary ? 'Primary AI Prediction' : pct >= 20 ? 'Secondary Signal' : 'Low Likelihood'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 text-xs text-slate-600 italic print-avoid-break">
            Not performed during this session.
          </div>
        )}
      </div>

      {/* Evidence-Based Clinical Recommendations */}
      <div className="mb-5 print:mb-4 print-avoid-break text-xs">
        <div className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-300 pb-1">
          Guideline-Directed Clinical Pathways
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <strong className="block text-slate-900 mb-1">1. Lifestyle &amp; Dietary Guidance (ACC/AHA):</strong>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Adopt DASH dietary protocol (sodium &lt;1,500 mg/day). Target 150 minutes weekly of moderate aerobic exercise after clinical clearance. Tobacco cessation and sleep optimization.
            </p>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <strong className="block text-slate-900 mb-1">2. Recommended Clinical Investigations:</strong>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              {isHighOrCritical || ecgResult?.is_abnormal
                ? 'Prompt cardiology consultation recommended. Correlate with standard 12-lead ECG, troponin/biomarker panel, stress echocardiography, or coronary CTA as clinically indicated.'
                : 'Routine outpatient follow-up. Periodic lipid, blood pressure, and baseline ECG surveillance per standard preventive schedule.'}
            </p>
          </div>
        </div>
      </div>

      {/* Formal AI-Generated Risk Assessment & Doctor Consultation Note */}
      <div className="p-3 bg-amber-50/70 border border-amber-300 rounded-lg text-[11px] text-slate-800 leading-relaxed mb-5 print:mb-4 print-avoid-break">
        <strong className="text-slate-950 block mb-0.5">
          Important Note — AI-Generated Risk Assessment (Please Consult a Doctor):
        </strong>
        This report is an <strong>AI-generated cardiovascular risk assessment</strong> created by CardioAI&apos;s machine learning models for decision support and informational screening only. It is not a definitive medical diagnosis and may contain errors. <strong>Please consult a qualified doctor or cardiologist</strong> to review these results alongside a physical examination, medical history, and confirmatory clinical tests before making any health or treatment decisions.
      </div>

      <section className="border-t-2 border-slate-900 pt-4 text-xs print-avoid-break">
        <strong>Physician review and attestation</strong>
        {[result,ecgResult].map((r,i)=>r&&<div key={i} className="my-2">
          {i?"ECG":"Clinical"} {r.id} {r.createdAt&&new Date(r.createdAt).toLocaleString()}
          {r.reviewedAt?<><p>Signed by physician {r.reviewedBy} on {new Date(r.reviewedAt).toLocaleString()}</p>
            <p className="whitespace-pre-wrap break-words">{r.clinicalNotes}</p></>:<p>Pending clinical signature</p>}
        </div>)}
      </section>
    </>
  );
}
