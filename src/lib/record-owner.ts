import type {NextRequest} from "next/server";
import {requireAuth} from "./rbac";
export async function recordOwner(req:NextRequest) {
  return (await requireAuth(req)).user ?? null;
}
