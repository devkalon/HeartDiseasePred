import prisma from "@/lib/db";
import { z } from "zod";

const inquiry = z.object({
  category: z.enum(["Patient Support", "Clinical Collaboration", "Institutional Access", "Academic & Research"]),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  affiliation: z.string().trim().max(200),
  message: z.string().trim().min(1).max(5000),
});

export async function POST(req: Request) {
  const parsed = inquiry.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Check your details and keep the message under 5,000 characters." }, { status: 400 });
  const d = parsed.data;
  try {
    await prisma.$executeRaw`INSERT INTO cardio_private.inquiries
      (category, first_name, last_name, email, affiliation, message)
      VALUES (${d.category}, ${d.firstName}, ${d.lastName}, ${d.email}, ${d.affiliation}, ${d.message})`;
    return Response.json({ saved: true }, { status: 201 });
  } catch {
    return Response.json({ error: "Could not save your message. Please retry." }, { status: 503 });
  }
}
