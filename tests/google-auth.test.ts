import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { verifyToken } from '../src/lib/auth';
import { GET as start } from '../src/app/api/auth/google/url/route';

test('Google OAuth validates state and verified identity before creating a session', async (t) => {
  process.env.JWT_SECRET = 'test-only'.repeat(5);
  process.env.GOOGLE_APP_ORIGIN = 'https://portal.example.com';
  process.env.GOOGLE_CLIENT_ID = 'test-id';
  delete process.env.GOOGLE_CLIENT_SECRET;
  const url = 'http://localhost/api/auth/google/url?next=/patient/history';
  assert.deepEqual(await (await start(new Request(url))).json(), { configured: false });
  process.env.GOOGLE_CLIENT_SECRET = 'test-secret';
  const result = await start(new Request(url));
  const auth = new URL((await result.json()).url);
  assert.equal(auth.origin, 'https://accounts.google.com');
  const callback = 'https://portal.example.com/api/auth/google/callback';
  assert.equal(auth.searchParams.get('redirect_uri'), callback);
  const cookie = result.cookies.get('google_flow');
  assert.ok(cookie?.httpOnly);
  const state = auth.searchParams.get('state');
  assert.ok(state);
  const request = (value: string) => new NextRequest(callback + '?code=test&state=' + value, {
    headers: { cookie: 'google_flow=' + encodeURIComponent(cookie.value) },
  });
  const account = { id: 'test', role: 'patient', email: 'example@gmail.com', isActive: true, patientProfile: { age: 30 } };
  let exists = false;
  globalThis.prismaGlobal = {
    $transaction:async(work:(tx:unknown)=>unknown)=>work(globalThis.prismaGlobal),
    auditLog:{create:async()=>({})},
    user: {
    findFirst: async () => exists ? account : null,
    create: async ({ data }: { data: { role: string } }) => {
      assert.equal(data.role, 'patient');
      exists = true;
      return { ...account, patientProfile: {} };
    },
  } } as unknown as typeof globalThis.prismaGlobal;
  const { GET: finish } = await import('../src/app/api/auth/google/callback/route');
  let verified = false;
  const fetchMock = t.mock.method(globalThis, 'fetch', async (target: string, init: RequestInit) => {
    if (target === 'https://oauth2.googleapis.com/token') {
      assert.equal((init.body as URLSearchParams).get('redirect_uri'), callback);
      return Response.json({ access_token: 'mock' });
    }
    return Response.json({ email: account.email, email_verified: verified });
  });
  assert.equal((await finish(request('wrong'))).cookies.has('token'), false);
  assert.equal(fetchMock.mock.callCount(), 0);
  assert.equal((await finish(request(state))).cookies.has('token'), false);
  assert.equal(exists, false);
  verified = true;
  const first = await finish(request(state));
  assert.equal(first.headers.get('location'), 'https://portal.example.com/patient/onboarding');
  assert.equal(first.cookies.get('google_flow')?.maxAge, 0);
  assert.equal((await verifyToken(first.cookies.get('token')!.value))?.role, 'patient');
  assert.equal((await finish(request(state))).headers.get('location'), 'https://portal.example.com/patient/history');
  account.isActive = false;
  assert.equal((await finish(request(state))).cookies.has('token'), false);
});
