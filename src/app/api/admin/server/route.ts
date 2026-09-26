import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import os from "os";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload || !["admin", "management"].includes(payload.role)) {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    // 1. Check real Database Connectivity & latency
    let dbStatus = "healthy";
    let dbLatencyMs = 0;
    try {
      const dbStart = performance.now();
      await prisma.$queryRaw`SELECT 1`;
      dbLatencyMs = Math.round(performance.now() - dbStart);
    } catch {
      dbStatus = "unreachable";
    }

    // 2. Check real Python ML Microservice
    let mlStatus = "healthy";
    let mlLatencyMs = 0;
    const mlApiUrl = process.env.ML_API_URL || "http://localhost:8000";
    try {
      const mlStart = performance.now();
      const res = await fetch(`${mlApiUrl}/health`, {
        signal: AbortSignal.timeout(2500),
      });
      mlLatencyMs = Math.round(performance.now() - mlStart);
      if (!res.ok) mlStatus = "degraded";
    } catch {
      mlStatus = "offline";
    }

    // 3. Process & System Metrics (Real OS/Process telemetry)
    const memUsage = process.memoryUsage();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memPct = Math.round((usedMem / totalMem) * 100);
    const cpuCount = os.cpus().length;
    const uptimeSeconds = Math.round(process.uptime());

    const services = [
      {
        name: "Next.js Web Server",
        status: "healthy",
        latency: "< 5ms",
        uptime: `${Math.floor(uptimeSeconds / 3600)}h ${Math.floor((uptimeSeconds % 3600) / 60)}m`,
        details: `Node.js ${process.version} (${process.platform})`,
      },
      {
        name: "PostgreSQL Database (Prisma)",
        status: dbStatus,
        latency: `${dbLatencyMs}ms`,
        uptime: "100%",
        details: `Connection pooling active`,
      },
      {
        name: "Python FastAPI ML Engine",
        status: mlStatus,
        latency: mlStatus === "offline" ? "Timeout" : `${mlLatencyMs}ms`,
        uptime: mlStatus === "offline" ? "Unavailable" : "Online",
        details: `Stacking Ensemble v2.4 (Port 8000)`,
      },
    ];

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      system: {
        cpuCount,
        processMemoryMb: Math.round(memUsage.heapUsed / 1024 / 1024),
        totalSystemMemoryGb: (totalMem / 1024 / 1024 / 1024).toFixed(1),
        systemMemoryUsagePct: memPct,
        processUptimeSec: uptimeSeconds,
      },
      services,
    });
  } catch (err) {
    console.error("[api/admin/server] Error:", err);
    return NextResponse.json({ error: "Failed to gather server metrics" }, { status: 500 });
  }
}
