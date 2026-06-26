import { NextResponse } from "next/server";
import { getRequestUser, jsonError } from "@/lib/api/responses";

interface RouteContext {
  params: {
    id: string;
  };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { supabase, user, response } = await getRequestUser();
  if (response || !user) return response;

  const { data: pool, error: poolError } = await supabase
    .from("pools")
    .select(
      `
        *,
        competition:competitions(*),
        season:seasons(*),
        creator:profiles!pools_created_by_fkey(id, name, avatar_url)
      `,
    )
    .eq("id", params.id)
    .single();

  if (poolError) {
    return jsonError(poolError.message, 404);
  }

  const { count: participantsCount } = await supabase
    .from("pool_members")
    .select("id", { count: "exact", head: true })
    .eq("pool_id", params.id)
    .eq("status", "active");

  const { data: nextFixture } = await supabase
    .from("fixtures")
    .select(
      `
        *,
        home_team:teams!fixtures_home_team_id_fkey(id, name, short_name, badge_url),
        away_team:teams!fixtures_away_team_id_fkey(id, name, short_name, badge_url)
      `,
    )
    .eq("competition_id", pool.competition_id)
    .eq("season_id", pool.season_id)
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const { data: futureFixtures } = await supabase
    .from("fixtures")
    .select("id")
    .eq("competition_id", pool.competition_id)
    .eq("season_id", pool.season_id)
    .gte("starts_at", new Date().toISOString());

  const futureFixtureIds = (futureFixtures || []).map((fixture: any) => fixture.id);

  const { data: userPredictions } = futureFixtureIds.length
    ? await supabase
        .from("predictions")
        .select("fixture_id")
        .eq("pool_id", params.id)
        .eq("user_id", user.id)
        .in("fixture_id", futureFixtureIds)
    : { data: [] };

  const predictedFixtureIds = new Set(
    (userPredictions || []).map((prediction: any) => prediction.fixture_id),
  );

  const { data: ranking } = await supabase.rpc("get_pool_ranking", {
    p_pool_id: params.id,
  });

  return NextResponse.json({
    pool,
    participantsCount: participantsCount || 0,
    nextFixture,
    pendingPredictionsCount: futureFixtureIds.filter(
      (fixtureId: string) => !predictedFixtureIds.has(fixtureId),
    ).length,
    topRanking: (ranking || []).slice(0, 3),
  });
}
