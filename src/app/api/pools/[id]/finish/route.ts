import { NextResponse } from "next/server";
import { getRequestUser, jsonError } from "@/lib/api/responses";

interface RouteContext {
  params: {
    id: string;
  };
}

export async function POST(_request: Request, { params }: RouteContext) {
  const { supabase, response } = await getRequestUser();
  if (response) return response;

  const { error } = await supabase.rpc("finalize_pool", {
    p_pool_id: params.id,
  });

  if (error) {
    return jsonError(error.message, 403);
  }

  return NextResponse.json({ ok: true });
}
