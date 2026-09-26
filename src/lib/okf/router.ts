/**
 * CARDIOAI OKF (Ontology-grounded Knowledge Framework)
 * Intelligent 6-Way Query Router
 */

export type QueryCategory = 
  | 'static_ontology'
  | 'realtime_search'
  | 'patient_ehr'
  | 'model_benchmark'
  | 'combined'
  | 'unsupported_or_emergency';

export interface RouteDecision {
  category: QueryCategory;
  categoryLabel: string;
  confidence: number;
  requiresRealtime: boolean;
  requiresEhr: boolean;
  requiresModelMetrics: boolean;
  isEmergency: boolean;
  reasoning: string;
}

// Emergency keywords requiring immediate triage redirection
const EMERGENCY_KEYWORDS = [
  'crushing chest pain',
  'radiating to jaw',
  'radiating to left arm',
  'sudden shortness of breath',
  'collapsing',
  'passed out',
  'unconscious',
  'severe acute chest pain',
  'coughing pink froth',
  'cardiac arrest',
  'heart attack right now',
  'dying of chest pain'
];

// Time-sensitive real-time search triggers
const REALTIME_TRIGGERS = [
  'latest',
  'recent',
  '2024',
  '2025',
  '2026',
  'update',
  'new research',
  'recently published',
  'new findings',
  'clinical trial results',
  'current status',
  'what changed',
  'have there been recent',
  'latest statistics',
  'new guideline'
];

// Patient-specific EHR triggers
const EHR_TRIGGERS = [
  'my risk',
  'my blood pressure',
  'my record',
  'my history',
  'my assessment',
  'my cholesterol',
  'patient report',
  'patient history',
  'patient record',
  'patient p-',
  'john doe',
  'my prediction',
  'my latest score',
  'summarize my',
  'prescribed to me'
];

// Model and ML architecture triggers
const MODEL_TRIGGERS = [
  'model accuracy',
  'auc',
  'roc',
  'stacking classifier',
  'xgboost',
  'random forest',
  'lightgbm',
  'f1 score',
  'cross-validation',
  'cv accuracy',
  'shap',
  'feature importance',
  'training dataset',
  'uci cleveland',
  'algorithm',
  'model limitation',
  'confusion matrix',
  'how does cardioai predict',
  'how accurate'
];

export function routeClinicalQuery(query: string, userRole: string = 'patient'): RouteDecision {
  const q = query.toLowerCase();

  // 1. Emergency safety check
  const isEmergency = EMERGENCY_KEYWORDS.some(kw => q.includes(kw));
  if (isEmergency) {
    return {
      category: 'unsupported_or_emergency',
      categoryLabel: 'Emergency Clinical Alert',
      confidence: 0.99,
      requiresRealtime: false,
      requiresEhr: false,
      requiresModelMetrics: false,
      isEmergency: true,
      reasoning: 'Critical acute symptoms detected requiring immediate emergency medical triage.'
    };
  }

  // Count trigger matches
  const hasRealtime = REALTIME_TRIGGERS.some(kw => q.includes(kw));
  const hasEhr = EHR_TRIGGERS.some(kw => q.includes(kw));
  const hasModel = MODEL_TRIGGERS.some(kw => q.includes(kw));

  // Multi-source combined condition
  const triggerCount = (hasRealtime ? 1 : 0) + (hasEhr ? 1 : 0) + (hasModel ? 1 : 0);
  if (triggerCount >= 2) {
    return {
      category: 'combined',
      categoryLabel: 'Multi-Source Clinical Synthesis',
      confidence: 0.92,
      requiresRealtime: hasRealtime,
      requiresEhr: hasEhr,
      requiresModelMetrics: hasModel,
      isEmergency: false,
      reasoning: 'Query spans multiple distinct domains requiring multi-hop evidence reconciliation.'
    };
  }

  // Real-time external query
  if (hasRealtime) {
    return {
      category: 'realtime_search',
      categoryLabel: 'Real-Time Medical Intelligence',
      confidence: 0.94,
      requiresRealtime: true,
      requiresEhr: false,
      requiresModelMetrics: false,
      isEmergency: false,
      reasoning: 'Time-sensitive clinical guideline update or recent research inquiry.'
    };
  }

  // Patient EHR query
  if (hasEhr) {
    return {
      category: 'patient_ehr',
      categoryLabel: 'Patient EHR Grounded',
      confidence: 0.95,
      requiresRealtime: false,
      requiresEhr: true,
      requiresModelMetrics: false,
      isEmergency: false,
      reasoning: 'Involves personal electronic health records and clinical history.'
    };
  }

  // Model-specific query
  if (hasModel) {
    return {
      category: 'model_benchmark',
      categoryLabel: 'CardioAI ML Architecture & Telemetry',
      confidence: 0.96,
      requiresRealtime: false,
      requiresEhr: false,
      requiresModelMetrics: true,
      isEmergency: false,
      reasoning: 'Machine learning model benchmarks, cross-validation metrics, or explainability parameters.'
    };
  }

  // Static ontology baseline
  return {
    category: 'static_ontology',
    categoryLabel: 'Clinical Ontology & Standard Guidelines',
    confidence: 0.90,
    requiresRealtime: false,
    requiresEhr: false,
    requiresModelMetrics: false,
    isEmergency: false,
    reasoning: 'Grounded in CardioAI verified cardiovascular ontology and standard practice guidelines.'
  };
}
