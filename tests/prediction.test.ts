import { test } from 'node:test';
import assert from 'node:assert/strict';
import { predictionResult } from '../src/lib/prediction-result';
import { clinicalMetrics, benchmark } from '../src/lib/clinical-metrics';

test('the API envelope controls save status', () => {
  const prediction = { id: 'abc', savedToDatabase: false };
  const saved = predictionResult({ prediction, savedToDatabase: true });
  assert.equal(saved.savedToDatabase, true);
  assert.equal(saved.id, prediction.id);
  assert.equal(predictionResult({ prediction, savedToDatabase: false }).saveFailed, false);
  const failed = predictionResult({ prediction, savedToDatabase: false, saveFailed: true });
  assert.equal(failed.savedToDatabase, false);
  assert.equal(failed.saveFailed, true);
});

test('the public accuracy matches the evaluated stacking model', () => {
  assert.equal(benchmark('stacking').accuracy, clinicalMetrics.accuracy);
});
