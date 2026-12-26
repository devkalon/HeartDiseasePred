import prisma from "../src/lib/db";
import { notify } from "../src/lib/notifications";

// Run periodically as a private scheduled task. Each send rechecks current authorization.
async function main(){
  if(process.env.RESEND_API_KEY && process.env.EMAIL_FROM && process.env.RETRY_NOTIFICATIONS==="true"){
    const pending=await prisma.$queryRaw<{id:bigint}[]>`
      SELECT id FROM cardio_private.events
      WHERE delivered_at IS NULL AND created_at BETWEEN now()-interval '12 hours' AND now()-interval '2 minutes'
        AND (kind='appointment' OR (kind IN ('risk','abnormal') AND doctor_id IS NOT NULL))
      ORDER BY created_at DESC LIMIT 100`;
    for(const {id} of pending)await notify(id);
  }
  const counts=await prisma.$transaction(async tx=>{
    const tokens=await tx.$executeRaw`DELETE FROM cardio_private.reset_tokens WHERE expires_at<now()`;
    const windows=await tx.$executeRaw`DELETE FROM cardio_private.rate_windows WHERE expires_at<now()`;
    const events=await tx.$executeRaw`DELETE FROM cardio_private.events WHERE created_at<now()-interval '30 days'
      AND (delivered_at IS NOT NULL OR kind NOT IN ('appointment','risk','abnormal'))`;
    return {tokens,windows,events};
  });
  console.info("Expired metadata removed",counts);
}
main().catch(()=>{console.error("Maintenance failed");process.exitCode=1}).finally(()=>prisma.$disconnect());
