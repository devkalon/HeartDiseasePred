'use client';

import { PatientLayout } from '@/components/layout/patient-layout';
import { RagChat } from '@/components/rag/rag-chat';

const PATIENT_CONTEXTS = [
  { title: 'AI Risk Report (Jul 25)', type: 'ehr' as const, snippet: 'Patient exhibits elevated cardiovascular risk (68%). Primary driving factors: Asymptomatic Chest Pain and Exercise-Induced Angina.' },
  { title: 'Recent Vitals', type: 'ehr' as const, snippet: 'Blood Pressure: 130/85 mmHg. Heart Rate: 72 bpm resting, max 130 bpm during exercise stress test.' },
  { title: 'AHA Diet Guidelines', type: 'guideline' as const, snippet: 'For high cardiovascular risk, a Mediterranean-style diet emphasizing vegetables, fruits, whole grains, and lean proteins is strongly recommended.' },
  { title: 'Cardiologist Notes', type: 'ehr' as const, snippet: 'Dr. Sarah Wilson: Patient advised to begin moderate aerobic exercise 3x weekly and monitor cholesterol levels.' },
];

export default function PatientAssistantPage() {
  return (
    <PatientLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Health Assistant</h1>
          <p className="text-muted-foreground">Ask questions about your health data, reports, and AI predictions.</p>
        </div>
        
        <RagChat 
          userType="patient"
          initialGreeting="Hello! I'm your CardioAI health assistant. I have access to your recent AI predictions and medical reports. How can I help you understand your health today?"
          suggestedPrompts={[
            "What does my latest risk score mean?",
            "What lifestyle changes should I make?",
            "Explain my SHAP feature analysis.",
            "Can I exercise safely with my condition?"
          ]}
          mockContexts={PATIENT_CONTEXTS}
        />
      </div>
    </PatientLayout>
  );
}
