import { NextResponse } from "next/server";
import { getRequestUser, jsonError } from "@/lib/api/responses";

interface RouteContext {
  params: {
    id: string;
  };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { supabase, response } = await getRequestUser();
  if (response) return response;

  const { data, error } = await supabase.rpc("get_pool_ranking", {
    p_pool_id: params.id,
  });

  if (error) {
    return jsonError(error.message);
  }

  return NextResponse.json({ ranking: data || [] });
}
