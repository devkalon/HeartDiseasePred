// Explicit integration check. All synthetic writes are in one rolled-back transaction.
import { config } from 'dotenv';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';

async function check() {
  config({ path: '.env.local', quiet: true });
  const { default: db } = await import('../src/lib/db');
  const rollback = new Error('Rollback synthetic records');
  const id = randomUUID();
  try {
    await db.$transaction(async tx => {
      await tx.administration.create({ data: { id, code: id, name: 'Rollback check' } });
      await tx.user.create({ data: { id, name: 'Rollback check', email: id + '@example.invalid',
        password: 'disabled', isActive: false, administrationId: id, patientProfile: { create: { id } } } });
      await tx.eCGRecord.create({ data: { id, userId: id, patientProfileId: id, primaryDiagnosis: 'TEST',
        diagnosisTitle: 'Test', isAbnormal: false, confidence: 0, riskLevel: 'test' } });
      const bytes = Buffer.from([0, 1, 127, 255]);
      const value = JSON.stringify({ test: true });
      await tx.$executeRaw`INSERT INTO cardio_private.ecg_files(record_id, contents) VALUES (${id}, ${bytes})`;
      await tx.$executeRaw`INSERT INTO cardio_private.inquiries(category, first_name, last_name, email, message)
        VALUES ('test','test','test','test@example.invalid',${id})`;
      await tx.$executeRaw`INSERT INTO cardio_private.preferences(user_id, role, settings)
        VALUES (${id}, 'patient', ${value}::jsonb)`;
      await tx.$executeRaw`INSERT INTO cardio_private.departments(administration_id,id,details)
        VALUES (${id},${id},${value}::jsonb)`;
      const [row] = await tx.$queryRaw<{ contents: Uint8Array; settings: unknown; details: unknown }[]>`
        SELECT f.contents, p.settings, d.details FROM cardio_private.ecg_files f
        JOIN cardio_private.preferences p ON p.user_id=f.record_id
        JOIN cardio_private.departments d ON d.id=f.record_id
        JOIN cardio_private.inquiries i ON i.message=f.record_id WHERE f.record_id=${id}`;
      assert.deepEqual(Buffer.from(row.contents), bytes);
      assert.deepEqual(row.settings, {test: true});
      assert.deepEqual(row.details, {test: true});
      throw rollback;
    }, { timeout: 30000, maxWait: 12000 });
    throw new Error('Expected rollback');
  } catch (err) {
    if (err !== rollback) throw err;
    assert.equal(await db.user.count({ where: { id } }), 0);
    console.log('PASS: private cloud tables, JSON, ECG bytes, rollback');
  } finally { await db.$disconnect(); }
}

check().catch(err => {
  console.error('Cloud check failed', err.code, err.name, err.meta?.modelName, err.meta?.driverAdapterError?.cause?.kind);
  process.exitCode = 1;
});
