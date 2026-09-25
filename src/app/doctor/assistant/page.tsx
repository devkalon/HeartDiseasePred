'use client';

import { DoctorLayout } from '@/components/layout/doctor-layout';
import { RagChat } from '@/components/rag/rag-chat';

const DOCTOR_CONTEXTS = [
  { title: 'ACC/AHA 2024 Guidelines', type: 'guideline' as const, snippet: 'For patients with high ASCVD risk and elevated LDL-C despite maximum tolerated statin therapy, addition of a PCSK9 inhibitor is recommended.' },
  { title: 'Patient Record: John Doe', type: 'ehr' as const, snippet: '55 y/o male. Current meds: Atorvastatin 40mg. Recent AI Risk Score: 68% (High). Max HR: 130.' },
  { title: 'XGBoost Model Specs v3.2', type: 'dataset' as const, snippet: 'The current ensemble model weighs asymptomatic chest pain as the highest risk factor (+15% impact). False positive rate is <1.2%.' },
  { title: 'ESC Hypertension Guidelines', type: 'guideline' as const, snippet: 'Target blood pressure for patients aged 18-65 years without CKD is 120-130 mmHg systolic.' },
];

export default function DoctorAssistantPage() {
  return (
    <DoctorLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Clinical AI Co-pilot</h1>
          <p className="text-muted-foreground">Query medical guidelines, patient records, and AI model reasoning.</p>
        </div>
        
        <RagChat 
          userType="doctor"
          initialGreeting="Dr. Wilson, your AI Co-pilot is online. I'm connected to the latest ACC/AHA guidelines, your patient EHR database, and the CardioAI prediction engine. What clinical query can I assist with?"
          suggestedPrompts={[
            "Summarize John Doe's latest AI risk assessment.",
            "What are the latest guidelines for statin therapy?",
            "Why did the model flag patient P-142 as High Risk?",
            "Are there any drug interactions with Atorvastatin?"
          ]}
          mockContexts={DOCTOR_CONTEXTS}
        />
      </div>
    </DoctorLayout>
  );
}
