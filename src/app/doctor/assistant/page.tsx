'use client';

import { DoctorLayout } from '@/components/layout/doctor-layout';
import { RagChat } from '@/components/rag/rag-chat';

export default function DoctorAssistantPage() {
  return (
    <DoctorLayout>
      <div className="max-w-6xl mx-auto space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Clinical Assistant</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Evidence-based clinical decision support, patient record summaries, and cardiology guideline reference.
          </p>
        </div>
        
        <RagChat 
          userType="doctor"
          initialGreeting="Clinical Assistant ready. Grounded in ACC/AHA, ESC, and ADA cardiology guidelines and your patient records. How can I help with a patient assessment or guideline question today?"
          suggestedPrompts={[
            "Summarize the latest patient assessment.",
            "What are the latest 2024 ESC guidelines for hypertension?",
            "What is CardioAI model accuracy, AUC, and stacking architecture?",
            "What are the guideline recommendations for SGLT2 inhibitors in diabetes with CVD?"
          ]}
        />
      </div>
    </DoctorLayout>
  );
}
