import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const createPrismaClient = () => {
  let url = process.env.DATABASE_URL;

  // Check if user still has the old SQLite file url in .env.local
  if (!url || url.startsWith("file:")) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      // Dummy pool only during static build phase
      url = "postgresql://dummy:dummy@localhost:5432/dummy";
    } else {
      console.warn(
        "\n⚠️ [CardioAI Database Warning] DATABASE_URL is not configured for Supabase PostgreSQL.\n" +
        "Your .env.local currently has '" + (url || "undefined") + "'.\n" +
        "Please update .env.local with your Supabase PostgreSQL connection string:\n" +
        "DATABASE_URL=\"postgresql://postgres.[YOUR-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true\"\n"
      );
    }
  }

  const connectionString = url || "postgresql://dummy:dummy@localhost:5432/dummy";
  const isLocal = connectionString.includes("localhost") || connectionString.includes("127.0.0.1");

  const pool = new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: process.env.NODE_ENV === "production" ? 15 : 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
};

declare global {
  var prismaGlobal: undefined | ReturnType<typeof createPrismaClient>;
}

const prisma = globalThis.prismaGlobal ?? createPrismaClient();

export default prisma;

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = prisma;