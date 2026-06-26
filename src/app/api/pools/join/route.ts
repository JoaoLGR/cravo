import { NextResponse } from "next/server";
import { getRequestUser, jsonError } from "@/lib/api/responses";

export async function POST(request: Request) {
  const { supabase, response } = await getRequestUser();
  if (response) return response;

  const body = (await request.json()) as { inviteCode?: string };
  const inviteCode = body.inviteCode?.trim();

  if (!inviteCode) {
    return jsonError("Informe o código do bolão.");
  }

  const { data, error } = await supabase.rpc("join_pool_by_code", {
    p_invite_code: inviteCode,
  });

  if (error) {
    return jsonError(error.message);
  }

  return NextResponse.json({ poolId: data });
}
