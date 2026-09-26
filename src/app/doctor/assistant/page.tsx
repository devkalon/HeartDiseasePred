'use client';

import { DoctorLayout } from '@/components/layout/doctor-layout';
import { RagChat } from '@/components/rag/rag-chat';

export default function DoctorAssistantPage() {
  return (
    <DoctorLayout>
      <div className="max-w-6xl mx-auto space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Clinical AI Co-pilot</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Ontology-grounded clinical decision support, EHR cohort telemetry, and real-time guideline intelligence.
          </p>
        </div>
        
        <RagChat 
          userType="doctor"
          initialGreeting="Clinical AI Co-pilot active. Grounded in ACC/AHA, ESC, ADA clinical practice ontologies, Prisma EHR records, and CardioAI multi-center ensemble telemetry. How may I assist your diagnostic or treatment triage today?"
          suggestedPrompts={[
            "Summarize the latest cohort patient assessment.",
            "What are the latest 2024 ESC guidelines for hypertension?",
            "What is CardioAI model accuracy, AUC, and stacking architecture?",
            "What are the guideline recommendations for SGLT2 inhibitors in diabetes with CVD?"
          ]}
        />
      </div>
    </DoctorLayout>
  );
}
