import { NextRequest } from "next/server";
import { z } from "zod";
import { serial, scoped, Problem } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { publish } from "@/lib/events";

export async function conversation(req: NextRequest, mode: "get" | "post" | "read") {
  return scoped(req, ["patient", "doctor"], async user => {
    const id = z.string().uuid();
    const input = mode === "get" ? { peerId: id.nullable().parse(req.nextUrl.searchParams.get("peerId")) } :
      (mode === "post" ? z.strictObject({ peerId: id, content: z.string().trim().min(1).max(2000) }) : z.strictObject({ peerId: id, messageIds: z.array(id).min(1).max(100) })).parse(await req.json());
    const before = id.nullable().parse(req.nextUrl.searchParams.get("before"));
    const peer = input.peerId, org = user.administrationId, doctor = user.role === "doctor";
    if (!org && !peer) return { peers: [], messages: [] };
    if (!org || peer === user.id) throw new Problem(403);
    return serial(async tx => {
      await tx.user.findFirstOrThrow({ where: { id: user.id, isActive: true, role: user.role, tokenVersion: user.tokenVersion, administrationId: org }, select: { id: true } });
      const profiles = await tx.patientProfile.findMany({
        where: {
          administrationId: org, administration: { status: "active" },
          user: { role: "patient", isActive: true, administrationId: org, id: doctor ? undefined : user.id },
          assignedDoctor: { administrationId: org, user: { role: "doctor", isActive: true, administrationId: org, id: doctor ? user.id : undefined } }
        }, select: { id: true, user: { select: { id: true, name: true } }, assignedDoctor: { select: { user: { select: { id: true, name: true } } } } }
      });
      const list = profiles.map(p => ({ ...doctor ? p.user : p.assignedDoctor!.user, profile: p.id, patient: p.user.id }));
      const pair = list.find(p => p.id === peer);
      if (peer && !pair) throw new Problem(403);
      if (mode === "post" && pair && "content" in input) {
        await tx.$executeRaw`INSERT INTO cardio_private.messages(sender_id,receiver_id,patient_profile_id,administration_id,content)
          VALUES(${user.id},${peer},${pair.profile},${org},${input.content})`;
        await writeAuditLog({ userId: user.id, action: "SEND_MESSAGE", category: "system" }, tx);
        await publish(tx, pair.patient, "message", peer);
        return { sent: true };
      }
      if (mode === "read" && pair && "messageIds" in input) {
        const count = await tx.$executeRaw`UPDATE cardio_private.messages SET read_at=now()
          WHERE sender_id=${peer} AND receiver_id=${user.id} AND patient_profile_id=${pair.profile}
            AND administration_id=${org} AND read_at IS NULL AND id=ANY(${input.messageIds}::uuid[])`;
        if (count) await publish(tx, pair.patient, "read", peer);
        return { count };
      }
      const counts = await tx.$queryRaw<{ sender_id: string, n: number }[]>`SELECT sender_id,count(*)::int n FROM cardio_private.messages
        WHERE receiver_id=${user.id} AND administration_id=${org} AND read_at IS NULL GROUP BY sender_id`;
      const messages = pair ? await tx.$queryRaw<{id:string}[]>`
        SELECT id,content,sender_id AS "senderId",read_at AS "readAt",created_at AS "createdAt"
        FROM cardio_private.messages WHERE administration_id=${org} AND patient_profile_id=${pair.profile} AND
        ((receiver_id=${user.id} AND sender_id=${peer}) OR (receiver_id=${peer} AND sender_id=${user.id}))
        AND (${before}::uuid IS NULL OR (created_at,id)<(
          SELECT created_at,id FROM cardio_private.messages
          WHERE id=${before}::uuid AND patient_profile_id=${pair.profile} AND administration_id=${org}
            AND (sender_id=${peer} OR receiver_id=${peer})))
        ORDER BY created_at DESC,id DESC LIMIT 51`: [];
      return { more:messages.length>50, messages: messages.slice(0,50).reverse(), peers: list.map(({ id, name }) => ({ id, name, unread: counts.find(c => c.sender_id === id)?.n || 0 })) };
    });
  }, mode === "post" ? 201 : 200);
}
