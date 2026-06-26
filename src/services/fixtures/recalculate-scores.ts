import { calculateScore } from "@/lib/scoring/calculate-score";

interface RecalculateScoresInput {
  supabase: any;
  poolId: string;
  fixtureIds?: string[];
}

export async function recalculatePoolScores({
  supabase,
  poolId,
  fixtureIds,
}: RecalculateScoresInput) {
  const { data: rules, error: rulesError } = await supabase
    .from("scoring_rules")
    .select("exact_score_points, correct_outcome_points, wrong_points")
    .eq("pool_id", poolId)
    .single();

  if (rulesError) {
    throw rulesError;
  }

  let fixturesQuery = supabase
    .from("fixtures")
    .select("id, home_score, away_score, status")
    .eq("status", "finished")
    .not("home_score", "is", null)
    .not("away_score", "is", null);

  if (fixtureIds?.length) {
    fixturesQuery = fixturesQuery.in("id", fixtureIds);
  }

  const { data: fixtures, error: fixturesError } = await fixturesQuery;

  if (fixturesError) {
    throw fixturesError;
  }

  if (!fixtures?.length) {
    return { updated: 0 };
  }

  const fixtureById = new Map<string, any>(
    (fixtures as any[]).map((fixture: any) => [fixture.id, fixture]),
  );

  const { data: predictions, error: predictionsError } = await supabase
    .from("predictions")
    .select(
      "id, fixture_id, home_score_prediction, away_score_prediction, points, result_type",
    )
    .eq("pool_id", poolId)
    .in("fixture_id", fixtures.map((fixture: any) => fixture.id));

  if (predictionsError) {
    throw predictionsError;
  }

  let updated = 0;

  for (const prediction of predictions || []) {
    const fixture = fixtureById.get(prediction.fixture_id);

    if (!fixture) continue;

    const score = calculateScore({
      actualHomeScore: fixture.home_score,
      actualAwayScore: fixture.away_score,
      predictedHomeScore: prediction.home_score_prediction,
      predictedAwayScore: prediction.away_score_prediction,
      rules,
    });

    if (
      prediction.points === score.points &&
      prediction.result_type === score.resultType
    ) {
      continue;
    }

    const { error: updateError } = await supabase
      .from("predictions")
      .update({
        points: score.points,
        result_type: score.resultType,
        calculated_at: new Date().toISOString(),
      })
      .eq("id", prediction.id);

    if (updateError) {
      throw updateError;
    }

    updated += 1;
  }

  return { updated };
}
