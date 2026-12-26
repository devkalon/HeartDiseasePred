import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { serial, Problem, failure } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { sendEmail } from "@/lib/notifications";
import { registration } from "@/lib/auth-flow";
import { limitIdentity } from "@/lib/rate-limit";

const digest = (token: string) => createHash("sha256").update(token).digest("hex");
export async function POST(req: NextRequest) {
  try {
    const { email } = z.strictObject({ email: registration.shape.email }).parse(await req.json());
    const limit = await limitIdentity(req, "recovery", email, 10);
    if (limit) return limit;
    if(!process.env.APP_URL?.startsWith("https://") || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM){
      console.info("[recovery] Email delivery disabled");
      return NextResponse.json({error:"Email recovery is unavailable. Contact support."},{status:503});
    }
    const token = randomBytes(32).toString("hex");
    const recipient = await serial(async tx => {
      const user = await tx.user.findFirst({ where: { email: { equals: email, mode: "insensitive" }, isActive: true } });
      if (!user) return;
      await tx.$executeRaw`INSERT INTO cardio_private.reset_tokens(digest,user_id,version,expires_at)
        VALUES(${digest(token)},${user.id},${user.tokenVersion},now()+interval '15 minutes')
        ON CONFLICT(user_id) DO UPDATE SET digest=excluded.digest,version=excluded.version,expires_at=excluded.expires_at`;
      await writeAuditLog({ userId: user.id, category: "auth", action: "REQUEST_RESET" }, tx);
      return user.email;
    });
    if (recipient && process.env.APP_URL?.startsWith("https://")) {
      const url = new URL("/forgot-password", process.env.APP_URL);
      url.hash = token;
      await sendEmail(recipient, "Reset your password within 15 minutes. If you did not request this, ignore this email. " + url.href, digest(token));
    } else if (!process.env.APP_URL) console.info("[recovery] Set APP_URL to enable reset links");
    return NextResponse.json({ ok: true });
  } catch (e) { return failure(e) }
}

export async function PATCH(req: NextRequest) {
  try {
    const { token, password } = z.strictObject({ token: z.string().regex(/^[a-f0-9]{64}$/), password: registration.shape.password }).parse(await req.json());
    const limit = await limitIdentity(req, "reset", token, 10);
    if (limit) return limit;
    const hash = await bcrypt.hash(password, 12);
    await serial(async tx => {
      const [entry] = await tx.$queryRaw<{ user_id: string, version: number }[]>`DELETE FROM cardio_private.reset_tokens
        WHERE digest=${digest(token)} AND expires_at>now() RETURNING user_id,version`;
      if (!entry) throw new Problem(400, "Invalid or expired reset link");
      await tx.user.update({ where: { id: entry.user_id, isActive: true, tokenVersion: entry.version }, data: { password: hash, tokenVersion: { increment: 1 } } });
      await writeAuditLog({ userId: entry.user_id, category: "auth", action: "RESET_PASSWORD" }, tx);
    });
    return NextResponse.json({ ok: true });
  } catch (e) { return failure(e) }
}
