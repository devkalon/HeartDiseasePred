import { createHmac, randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { scoped, Problem } from "@/lib/atomic";
import { checkRateLimit } from "@/lib/rate-limit";

export function POST(req: NextRequest) {
  return scoped(req, ["patient", "doctor"], async user => {
    if (await checkRateLimit("ticket:" + user.id, 12, 60000)) throw new Problem(429, "Too many connections");
    const secret = process.env.ML_API_KEY;
    if (!secret) throw new Problem(503, "Monitor unavailable");
    const payload = "ecg." + Math.floor(Date.now() / 1000 + 60) + "." + randomUUID();
    return { ticket: payload + "." + createHmac("sha256", secret).update(payload).digest("hex") };
  });
}
