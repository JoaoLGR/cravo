import { NextResponse } from "next/server";
import { getRequestUser, jsonError } from "@/lib/api/responses";

interface RouteContext {
  params: {
    id: string;
    fixtureId: string;
  };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { supabase, response } = await getRequestUser();
  if (response) return response;

  const { data, error } = await supabase.rpc("get_visible_fixture_predictions", {
    p_pool_id: params.id,
    p_fixture_id: params.fixtureId,
  });

  if (error) {
    return jsonError(error.message);
  }

  return NextResponse.json({ predictions: data || [] });
}

export async function POST(request: Request, { params }: RouteContext) {
  const { supabase, user, response } = await getRequestUser();
  if (response || !user) return response;

  const body = (await request.json()) as {
    homeScore?: number;
    awayScore?: number;
  };

  const homeScore = body.homeScore;
  const awayScore = body.awayScore;

  if (
    !Number.isInteger(homeScore) ||
    !Number.isInteger(awayScore) ||
    homeScore === undefined ||
    awayScore === undefined ||
    homeScore < 0 ||
    awayScore < 0
  ) {
    return jsonError("Informe placares validos.");
  }

  const { data, error } = await supabase
    .from("predictions")
    .upsert(
      {
        pool_id: params.id,
        fixture_id: params.fixtureId,
        user_id: user.id,
        home_score_prediction: homeScore,
        away_score_prediction: awayScore,
      },
      {
        onConflict: "pool_id,fixture_id,user_id",
      },
    )
    .select("*")
    .single();

  if (error) {
    return jsonError(error.message);
  }

  return NextResponse.json({ prediction: data });
}
