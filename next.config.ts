import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use standalone output when building for Docker container, otherwise standard build for local next start
  ...(process.env.DOCKER_BUILD === "1" ? { output: "standalone" } : {}),
  serverExternalPackages: [
    "@prisma/client",
    "@prisma/adapter-pg",
    "pg",
  ],
};

export default nextConfig;
