import { z } from "zod";

export const pageSize = 25;
export function reportPage(url: URL) {
  const page=z.coerce.number().int().min(1).max(100000).parse(url.searchParams.get("page") ?? 1);
  return {
    skip:(page-1)*pageSize,
    take:pageSize+1,
    orderBy:[{createdAt:"desc" as const},{id:"desc" as const}]
  };
}
