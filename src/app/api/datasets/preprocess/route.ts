import { scoped, serial, Problem } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { preprocessInput, preprocess } from "@/lib/preprocess";
import type { NextRequest } from "next/server";

export function POST(req: NextRequest) {
  return scoped(req,["admin"],async user=>{
    const input=preprocessInput.parse(await req.json());
    const rows=preprocess(input);
    if(!rows.length)throw new Problem(422,"No complete rows remain");
    const dataset=await serial(async tx=>{
      const updated=await tx.dataset.update({
        where:{id:input.datasetId,rowCount:input.rows.length,isProcessed:false},
        data:{isProcessed:true,rowCount:rows.length},
      });
      await writeAuditLog({userId:user.id,entityId:updated.id,category:"admin",
        action:"DATASET_PREPROCESS",details:input.steps.join(",")},tx);
      return updated;
    });
    return {dataset,rows};
  });
}
