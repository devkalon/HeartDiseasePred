import { NextResponse } from "next/server";
import {isIP} from "node:net";
import prisma from "./db";
import { createHash } from "node:crypto";

// Only enable behind a proxy which replaces the incoming client IP header.
export function getClientIp(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim();
  return process.env.TRUST_PROXY === "true" && ip && isIP(ip) ? ip : undefined;
}

export async function limitIdentity(req:Request, action:string, identity:string, max:number) {
  const ip = getClientIp(req);
  const window = 15*60*1000;
  // Keep a separate ceiling for attempts that rotate addresses or accounts.
  const source = await checkRateLimit(action+":source:"+(ip || "shared"), ip ? max*4 : max*100, window);
  return source || checkRateLimit(action+":identity:"+identity, max, window);
}

export async function checkRateLimit(key: string, max: number, windowMs: number) {
  const digest = createHash("sha256").update(key).digest("hex");
  const now = BigInt(Date.now()), cutoff = now - BigInt(windowMs);
  const rows = await prisma.$queryRaw<{ key: string }[]>`
    INSERT INTO cardio_private.rate_windows AS w(key,hits,expires_at)
    VALUES (${digest}, ARRAY[${now}]::bigint[], to_timestamp(${(Number(now) + windowMs) / 1000}::double precision))
    ON CONFLICT(key) DO UPDATE SET
      hits = array_append(ARRAY(SELECT t FROM unnest(w.hits) t WHERE t > ${cutoff}), ${now}),
      expires_at = excluded.expires_at
    WHERE (SELECT count(*) FROM unnest(w.hits) t WHERE t > ${cutoff}) < ${max}
    RETURNING key`;
  if (!rows.length) return NextResponse.json({ error: "Too many requests. Please wait and try again." },
    { status: 429, headers: { "Retry-After": String(Math.ceil(windowMs / 1000)) } });
  return null;
}
