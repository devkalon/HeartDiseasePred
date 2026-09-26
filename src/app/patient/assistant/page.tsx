'use client';

import { PatientLayout } from '@/components/layout/patient-layout';
import { RagChat } from '@/components/rag/rag-chat';

export default function PatientAssistantPage() {
  return (
    <PatientLayout>
      <div className="max-w-6xl mx-auto space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Health Assistant</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Explore your clinical assessments, cardiovascular guidelines, and evidence-grounded care recommendations.
          </p>
        </div>
        
        <RagChat 
          userType="patient"
          initialGreeting="Hello! I'm your CardioAI Health Assistant, grounded in certified cardiology ontologies and your personal EHR assessments. How can I assist you with your health records or clinical guidelines today?"
          suggestedPrompts={[
            "What does my latest risk score mean?",
            "What are the latest 2024 blood pressure guidelines?",
            "What lifestyle changes reduce cardiovascular risk?",
            "How does exercise-induced ST depression affect my heart?"
          ]}
        />
      </div>
    </PatientLayout>
  );
}
