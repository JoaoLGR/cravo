import { NextResponse } from "next/server";
import { assertPoolAdmin, getRequestUser, jsonError } from "@/lib/api/responses";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { recalculatePoolScores } from "@/services/fixtures/recalculate-scores";

interface RouteContext {
  params: {
    id: string;
  };
}

export async function POST(request: Request, { params }: RouteContext) {
  const { supabase, user, response } = await getRequestUser();
  if (response || !user) return response;

  const isAdmin = await assertPoolAdmin(supabase, params.id, user.id);
  if (!isAdmin) {
    return jsonError("Apenas admins podem recalcular pontuacoes.", 403);
  }

  const body = (await request.json().catch(() => ({}))) as {
    fixtureIds?: string[];
  };

  const admin = createSupabaseAdminClient();
  const result = await recalculatePoolScores({
    supabase: admin,
    poolId: params.id,
    fixtureIds: body.fixtureIds,
  });

  return NextResponse.json(result);
}
