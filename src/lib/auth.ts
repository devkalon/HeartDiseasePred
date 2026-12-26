import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";

const claimsSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  tokenVersion: z.number().int().nonnegative().default(0),
  role: z.enum(["patient", "doctor", "management", "admin"]),
});

export type JwtClaims = z.infer<typeof claimsSchema>;

/**
 * Returns the JWT secret key as a Uint8Array.
 * Throws if JWT_SECRET is missing or shorter than 32 characters (S3).
 */
const getJwtSecretKey = (): Uint8Array => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET environment variable must be set to at least 32 characters. " +
        "Generate one with: node -e \"console.log(require('crypto').randomBytes(48).toString('base64url'))\""
    );
  }
  return new TextEncoder().encode(secret);
};

export async function signToken(payload: z.input<typeof claimsSchema>): Promise<string> {
  return new SignJWT(claimsSchema.parse(payload))
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("cardioai")       // S8 — bound issuer
    .setAudience("cardioai-web") // S8 — bound audience
    .setExpirationTime("24h")
    .sign(getJwtSecretKey());
}

export async function verifyToken(token: string): Promise<JwtClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      issuer: "cardioai",        // S8 — reject tokens not from us
      audience: "cardioai-web",  // S8 — reject tokens for other audiences
    });
    // Validate shape with Zod — no unsafe type assertion (S8)
    const parsed = claimsSchema.safeParse(payload);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
