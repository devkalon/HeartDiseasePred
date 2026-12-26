import metrics from '../../backend/models/metrics.json';

export const clinicalMetrics = metrics;

export function benchmark(key: keyof typeof metrics.models) {
  const model = metrics.models[key];
  return {
    accuracy: (model.test_accuracy * 100).toFixed(2) + '%',
    auc: model.auc.toFixed(3),
    f1: model.f1.toFixed(3),
  };
}
