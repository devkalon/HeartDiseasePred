import { z } from "zod";

// Only apply explicitly requested operations. Never infer diagnoses or impute clinical values.
export const preprocessInput = z.strictObject({
  datasetId: z.string().trim().min(1).max(100),
  steps: z.array(z.enum(["drop_incomplete","deduplicate"])).min(1).max(2),
  rows: z.array(z.array(z.number().finite().nullable()).length(13)).min(1).max(5000),
});

export function preprocess({steps,rows}: z.infer<typeof preprocessInput>) {
  let output = rows;
  for (const step of steps) {
    if (step === "drop_incomplete") output = output.filter(row=>!row.includes(null));
    if (step === "deduplicate") {
      const seen = new Set<string>();
      output = output.filter(row=>{
        const key=JSON.stringify(row);
        if(seen.has(key))return false;
        seen.add(key);
        return true;
      });
    }
  }
  return output;
}
