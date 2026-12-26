import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { signToken } from '../src/lib/auth';

test('prediction and profile are saved together or reported as unsaved', async (t) => {
  process.env.JWT_SECRET = 'test-only'.repeat(5);
  const token = await signToken({ id: 'patient', email: 'user@example.com', role: 'patient' });
  const explanation = { baseline: 0.2, contributions: { Age: 0.1 } };
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    has_disease: false, risk_probability: 0.3, model_used: 'Stacking Ensemble', explanation,
  }));
  let failUpdate = false;
  let commits = 0;
  process.env.ML_API_KEY="test";
  const tx = {
    user:{findFirst:async()=>({id:"patient"})},
    auditLog:{create:async()=>({})},
    $executeRaw:async()=>1,
    $queryRaw:async()=>[{id:BigInt(1)}],
    patientProfile: {
      findFirstOrThrow:async()=>({id:"profile"}),
      findUniqueOrThrow: async () => ({ id: 'profile' }),
      update: async () => { if (failUpdate) throw new Error('Simulated update failure'); },
    },
    predictionRecord: { create: async () => ({ id: 'record' }) },
  };
  globalThis.prismaGlobal = {
    user:{findUnique:async()=>({id:"patient",role:"patient",isActive:true,tokenVersion:0})},
    $queryRaw:async()=>[{key:"test"}],
    $transaction: async (run: (client: typeof tx) => Promise<unknown>) => {
      const result = await run(tx);
      commits++;
      return result;
    },
  } as unknown as typeof globalThis.prismaGlobal;
  const { POST } = await import('../src/app/api/predictions/route');
  const submit = async (authenticated: boolean) => {
    const request = new NextRequest('http://localhost/api/predictions', {
      method: 'POST', headers: authenticated ? { cookie: 'token=' + token } : {},
      body: JSON.stringify({
        age: 50, sex: 1, chest_pain_type: 2, resting_bp: 120, cholesterol: 180,
        fasting_blood_sugar: 0, resting_ecg: 0, max_heart_rate: 160,
        exercise_angina: 0, oldpeak: 1, st_slope: 2, ca:0,thal:2,
      }),
    });
    return (await POST(request)).json();
  };
  const saved = await submit(true);
  assert.equal(saved.savedToDatabase, true);
  assert.deepEqual(saved.prediction.explanation, explanation);
  assert.equal(commits, 1);
  failUpdate = true;
  t.mock.method(console, 'warn', () => {});
  const log = t.mock.method(console, 'error', () => {});
  const failed = await submit(true);
  assert.deepEqual(log.mock.calls.map(call => call.arguments), [['Request failed', 'INTERNAL_ERROR']]);
  assert.equal(failed.saveFailed, true);
  assert.equal(failed.savedToDatabase, false);
  assert.deepEqual(failed.prediction.explanation, explanation);
  const guest = await submit(false);
  assert.equal(guest.saveFailed, false);
  assert.equal(guest.savedToDatabase, false);
  assert.equal(commits, 1);
});
