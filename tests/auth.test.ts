import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { destination, registration } from '../src/lib/auth-flow';
import { verifyToken } from '../src/lib/auth';

test('return paths stay in role and onboarding comes first', () => {
  assert.equal(destination('patient', true, '/patient/history'), '/patient/onboarding');
  assert.equal(destination('patient', false, '/patient/history'), '/patient/history');
  for (const next of ['/admin/dashboard', '//example.com', '/patient/../admin', 'https://example.com']) {
    assert.equal(destination('patient', false, next), '/patient/dashboard');
  }
  assert.equal(destination('management', true, null), '/management/dashboard');
  assert.equal(destination('doctor', false, '/doctor/messages'), '/doctor/messages');
  assert.equal(destination('admin', false, null), '/admin/dashboard');
});

test('patient registration, session and inactive account handling', async () => {
  process.env.JWT_SECRET = 'test-only'.repeat(5);
  const input = { name: '  Test User ', email: ' Test@Example.com ', password: 'test-pass-only', role: 'admin' };
  assert.equal(registration.safeParse({ ...input, name: '   ' }).success, false);
  assert.equal(registration.safeParse({ ...input, password: 'short' }).success, false);
  let active = true;
  let saved: typeof input | null = null;
  globalThis.prismaGlobal = {
    $queryRaw:async()=>[{key:"test"}],
    $transaction:async(work:(tx:unknown)=>unknown)=>work(globalThis.prismaGlobal),
    auditLog:{create:async()=>({})},
    user: {
    findFirst: async () => saved && { ...saved, id: 'test', isActive: active, patientProfile: null },
    create: async ({ data }: { data: typeof input }) => {
      assert.notEqual(data.password, input.password);
      assert.equal(data.email, 'test@example.com');
      assert.equal(data.name, 'Test User');
      assert.equal(data.role, 'patient');
      saved = data;
      return { ...data, id: 'test' };
    },
  } } as unknown as typeof globalThis.prismaGlobal;
  const { POST: register } = await import('../src/app/api/auth/register/route');
  const { POST: login } = await import('../src/app/api/auth/login/route');
  const request = () => new Request('http://localhost/', { method: 'POST', body: JSON.stringify(input) });
  const created = await register(request());
  assert.equal(created.status, 200);
  assert.equal((await register(request())).status, 409);
  const result = await login(request());
  assert.equal(result.status, 200);
  assert.equal((await result.json()).needsOnboarding, true);
  const cookie = result.cookies.get('token');
  assert.ok(cookie?.httpOnly);
  assert.equal((await verifyToken(cookie.value))?.role, 'patient');
  active = false;
  assert.equal((await login(request())).status, 401);
});

test('unverified sign-in routes cannot issue sessions', async () => {
  const google = await import('../src/app/api/auth/google/route');
  const phone = await import('../src/app/api/auth/phone/route');
  assert.equal(google.POST().status, 410);
  assert.equal(phone.POST().status, 410);
  const callback = await import('../src/app/api/auth/google/callback/route');
  const response = await callback.GET(new NextRequest('http://localhost/api/auth/google/callback?code=unused'));
  assert.equal(response.cookies.has('token'), false);
  assert.equal(response.headers.get('location'), 'http://localhost/login?error=google');
});
