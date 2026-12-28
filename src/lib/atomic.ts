import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import prisma from "./db";
import { requireAuth, type AppRole, type AuthenticatedUser } from "./rbac";
import { writeAuditLog } from "./audit";

export type Tx = Prisma.TransactionClient;
export class Problem extends Error {
  constructor(public status: number, message = "Forbidden") { super(message); }
}

export async function serial<T>(work: (tx: Tx) => Promise<T>) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(async tx => work(tx), {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        maxWait: 15000,
        timeout: 20000,
      });
    } catch (error) {
      const e = error as Prisma.PrismaClientKnownRequestError;
      if (e.code !== "P2034" && !["40001", "40P01"].includes(String(e.meta?.code))) throw error;
      if (attempt >= 2) throw new Problem(409, "Concurrent change. Please retry.");
      await new Promise(resolve => setTimeout(resolve, 20 + Math.random() * 80));
    }
  }
}

export function failure(e: unknown) {
  const code = (e as { code?: string })?.code;
  const status = e instanceof Problem ? e.status :
    e instanceof ZodError || e instanceof SyntaxError ? 400 :
      ["P2034", "P2002", "P2025", "P2003"].includes(code || "") ? 409 : 500;
  if (status === 500) console.error("Request failed", code ?? "INTERNAL_ERROR");
  return NextResponse.json({
    error: e instanceof Problem ? e.message :
      status === 409 ? "Record changed or slot already taken" :
        status === 400 ? "Invalid request" : "Request failed"
  }, { status });
}

export async function scoped(req: NextRequest, roles: AppRole[], work: (user: AuthenticatedUser) => Promise<unknown>, status = 200) {
  const auth = await requireAuth(req, roles);
  if (auth.error) return auth.error;
  try {
    return NextResponse.json(await work(auth.user), { status, headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    if (e instanceof Problem && e.status === 403)
      await writeAuditLog({ userId: auth.user.id, action: "FORBIDDEN", category: "access" });
    return failure(e);
  }
}
