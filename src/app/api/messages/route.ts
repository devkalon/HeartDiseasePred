import {NextRequest} from "next/server";
import {conversation} from "@/lib/messages";
export function GET(req:NextRequest){return conversation(req,"get")}
export function POST(req:NextRequest){return conversation(req,"post")}
