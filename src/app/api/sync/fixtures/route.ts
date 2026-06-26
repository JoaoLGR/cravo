import { NextResponse } from "next/server";
import { assertPoolAdmin, getRequestUser, jsonError } from "@/lib/api/responses";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { syncFixturesFromTheSportsDB } from "@/services/fixtures/sync-fixtures";

export async function POST(request: Request) {
  const { supabase, user, response } = await getRequestUser();
  if (response || !user) return response;

  const body = (await request.json()) as {
    poolId?: string;
    round?: string;
    force?: boolean;
  };

  if (!body.poolId || !body.round) {
    return jsonError("Informe poolId e round.");
  }

  const isAdmin = await assertPoolAdmin(supabase, body.poolId, user.id);
  if (!isAdmin) {
    return jsonError("Apenas admins podem sincronizar jogos.", 403);
  }

  const { data: pool, error: poolError } = await supabase
    .from("pools")
    .select(
      `
        id,
        sport_id,
        competition_id,
        season_id,
        competition:competitions(external_league_id),
        season:seasons(external_season)
      `,
    )
    .eq("id", body.poolId)
    .single();

  if (poolError) {
    return jsonError(poolError.message, 404);
  }

  const poolData = pool as any;
  const competition = Array.isArray(poolData.competition)
    ? poolData.competition[0]
    : poolData.competition;
  const seasonRow = Array.isArray(poolData.season)
    ? poolData.season[0]
    : poolData.season;
  const externalLeagueId = competition?.external_league_id;
  const season = seasonRow?.external_season;

  if (!externalLeagueId || !season) {
    return jsonError("Competicao ou temporada sem configuracao da TheSportsDB.");
  }

  const admin = createSupabaseAdminClient();
  const summary = await syncFixturesFromTheSportsDB({
    supabase: admin,
    sportId: poolData.sport_id,
    competitionId: poolData.competition_id,
    seasonId: poolData.season_id,
    externalLeagueId,
    season,
    round: body.round,
    force: body.force,
  });

  return NextResponse.json(summary);
}
