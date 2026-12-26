import {NextRequest} from "next/server";
import {conversation} from "@/lib/messages";
export function PATCH(req:NextRequest){return conversation(req,"read")}
