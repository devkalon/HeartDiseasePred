import { z } from "zod";

export const credentials = z.object({
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(200),
});

export const registration = credentials.extend({
  name: z.string().trim().min(2, "Enter at least two characters.").max(100),
  password: z.string().min(8, "Use at least 8 characters.").refine(
    value => new TextEncoder().encode(value).length <= 72,
    "Use a shorter password (maximum 72 bytes).",
  ),
});

const access: Record<string, string[]> = {
  patient: ["patient"], doctor: ["doctor"],
  management: ["management"], admin: ["admin"],
};

export function destination(role: string, needsOnboarding: boolean, next: string | null) {
  if (!Object.hasOwn(access, role)) return "/403";
  if (role === "patient" && needsOnboarding) return "/patient/onboarding";
  if (next && /^\/[a-z]+(?:\/[a-zA-Z0-9_-]+)*\/?$/.test(next)
      && access[role].includes(next.split("/")[1])) return next;
  return "/" + role + "/dashboard";
}
