import { NextResponse } from "next/server";
import { getRequestUser, jsonError } from "@/lib/api/responses";

interface RouteContext {
  params: {
    id: string;
  };
}

export async function GET(request: Request, { params }: RouteContext) {
  const { supabase, user, response } = await getRequestUser();
  if (response || !user) return response;

  const { searchParams } = new URL(request.url);
  const round = searchParams.get("round");

  const { data: pool, error: poolError } = await supabase
    .from("pools")
    .select("id, competition_id, season_id")
    .eq("id", params.id)
    .single();

  if (poolError) {
    return jsonError(poolError.message, 404);
  }

  let fixturesQuery = supabase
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
    .order("starts_at", { ascending: true });

  if (round) {
    fixturesQuery = fixturesQuery.eq("round", round);
  }

  const { data: fixtures, error: fixturesError } = await fixturesQuery;

  if (fixturesError) {
    return jsonError(fixturesError.message);
  }

  const fixtureIds = (fixtures || []).map((fixture: any) => fixture.id);

  const { data: myPredictions } = fixtureIds.length
    ? await supabase
        .from("predictions")
        .select("*")
        .eq("pool_id", params.id)
        .eq("user_id", user.id)
        .in("fixture_id", fixtureIds)
    : { data: [] };

  const predictionByFixture = new Map(
    (myPredictions || []).map((prediction: any) => [prediction.fixture_id, prediction]),
  );

  return NextResponse.json({
    fixtures: (fixtures || []).map((fixture: any) => ({
      ...fixture,
      my_prediction: predictionByFixture.get(fixture.id) || null,
      other_predictions_visible: new Date(fixture.starts_at) <= new Date(),
    })),
  });
}
