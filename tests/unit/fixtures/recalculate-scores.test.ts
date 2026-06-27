import { describe, expect, it } from "vitest";
import { recalculatePoolScores } from "@/services/fixtures/recalculate-scores";

type Fixture = {
  id: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
};

type Prediction = {
  id: string;
  fixture_id: string;
  home_score_prediction: number;
  away_score_prediction: number;
  points: number | null;
  result_type: string | null;
};

function createSupabaseMock({
  rules = {
    exact_score_points: 6,
    correct_outcome_points: 3,
    wrong_points: 0,
  },
  fixtures,
  predictions,
}: {
  rules?: {
    exact_score_points: number;
    correct_outcome_points: number;
    wrong_points: number;
  };
  fixtures: Fixture[];
  predictions: Prediction[];
}) {
  const updates: Array<{ id: string; values: Record<string, unknown> }> = [];

  function createQuery(table: string) {
    const state: {
      filters: Record<string, unknown>;
      inFilters: Record<string, unknown[]>;
      updateValues?: Record<string, unknown>;
    } = {
      filters: {},
      inFilters: {},
    };

    const query = {
      select() {
        return query;
      },
      eq(column: string, value: unknown) {
        state.filters[column] = value;

        if (state.updateValues && table === "predictions" && column === "id") {
          updates.push({
            id: String(value),
            values: state.updateValues,
          });

          const prediction = predictions.find((item) => item.id === value);
          if (prediction) {
            Object.assign(prediction, state.updateValues);
          }
        }

        return query;
      },
      not() {
        return query;
      },
      in(column: string, values: unknown[]) {
        state.inFilters[column] = values;
        return query;
      },
      update(values: Record<string, unknown>) {
        state.updateValues = values;
        return query;
      },
      async single() {
        if (table === "scoring_rules") {
          return { data: rules, error: null };
        }

        return { data: null, error: null };
      },
      then(resolve: (value: { data: unknown[]; error: null }) => void) {
        if (table === "fixtures") {
          const ids = state.inFilters.id;
          const data = fixtures.filter((fixture) => {
            if (state.filters.status && fixture.status !== state.filters.status) {
              return false;
            }

            if (ids && !ids.includes(fixture.id)) {
              return false;
            }

            return fixture.home_score !== null && fixture.away_score !== null;
          });

          return Promise.resolve({ data, error: null }).then(resolve);
        }

        if (table === "predictions") {
          const fixtureIds = state.inFilters.fixture_id;
          const data = predictions.filter((prediction) => {
            if (fixtureIds && !fixtureIds.includes(prediction.fixture_id)) {
              return false;
            }

            return true;
          });

          return Promise.resolve({ data, error: null }).then(resolve);
        }

        return Promise.resolve({ data: [], error: null }).then(resolve);
      },
    };

    return query;
  }

  return {
    supabase: {
      from: createQuery,
    },
    updates,
  };
}

describe("recalculatePoolScores", () => {
  it("pontua placar exato, resultado correto e erro nos palpites", async () => {
    const predictions: Prediction[] = [
      {
        id: "exact",
        fixture_id: "fixture-1",
        home_score_prediction: 2,
        away_score_prediction: 1,
        points: null,
        result_type: null,
      },
      {
        id: "outcome",
        fixture_id: "fixture-1",
        home_score_prediction: 3,
        away_score_prediction: 0,
        points: null,
        result_type: null,
      },
      {
        id: "wrong",
        fixture_id: "fixture-1",
        home_score_prediction: 0,
        away_score_prediction: 1,
        points: null,
        result_type: null,
      },
    ];
    const { supabase, updates } = createSupabaseMock({
      fixtures: [
        {
          id: "fixture-1",
          home_score: 2,
          away_score: 1,
          status: "finished",
        },
      ],
      predictions,
    });

    await expect(
      recalculatePoolScores({ supabase, poolId: "pool-1" }),
    ).resolves.toEqual({ updated: 3 });

    expect(updates).toMatchObject([
      {
        id: "exact",
        values: {
          points: 6,
          result_type: "exact_score",
        },
      },
      {
        id: "outcome",
        values: {
          points: 3,
          result_type: "correct_outcome",
        },
      },
      {
        id: "wrong",
        values: {
          points: 0,
          result_type: "wrong",
        },
      },
    ]);
  });

  it("pontua empate correto sem placar exato", async () => {
    const predictions: Prediction[] = [
      {
        id: "draw",
        fixture_id: "fixture-1",
        home_score_prediction: 0,
        away_score_prediction: 0,
        points: null,
        result_type: null,
      },
    ];
    const { supabase, updates } = createSupabaseMock({
      fixtures: [
        {
          id: "fixture-1",
          home_score: 1,
          away_score: 1,
          status: "finished",
        },
      ],
      predictions,
    });

    await expect(
      recalculatePoolScores({ supabase, poolId: "pool-1" }),
    ).resolves.toEqual({ updated: 1 });

    expect(updates[0]).toMatchObject({
      id: "draw",
      values: {
        points: 3,
        result_type: "correct_outcome",
      },
    });
  });

  it("nao recalcula jogo sem placar finalizado", async () => {
    const { supabase, updates } = createSupabaseMock({
      fixtures: [
        {
          id: "fixture-1",
          home_score: null,
          away_score: null,
          status: "scheduled",
        },
      ],
      predictions: [
        {
          id: "prediction-1",
          fixture_id: "fixture-1",
          home_score_prediction: 1,
          away_score_prediction: 0,
          points: null,
          result_type: null,
        },
      ],
    });

    await expect(
      recalculatePoolScores({ supabase, poolId: "pool-1" }),
    ).resolves.toEqual({ updated: 0 });

    expect(updates).toHaveLength(0);
  });

  it("ignora palpite que ja esta com pontuacao correta", async () => {
    const { supabase, updates } = createSupabaseMock({
      fixtures: [
        {
          id: "fixture-1",
          home_score: 2,
          away_score: 0,
          status: "finished",
        },
      ],
      predictions: [
        {
          id: "prediction-1",
          fixture_id: "fixture-1",
          home_score_prediction: 2,
          away_score_prediction: 0,
          points: 6,
          result_type: "exact_score",
        },
      ],
    });

    await expect(
      recalculatePoolScores({ supabase, poolId: "pool-1" }),
    ).resolves.toEqual({ updated: 0 });

    expect(updates).toHaveLength(0);
  });

  it("recalcula somente fixtures informadas", async () => {
    const predictions: Prediction[] = [
      {
        id: "prediction-1",
        fixture_id: "fixture-1",
        home_score_prediction: 2,
        away_score_prediction: 0,
        points: null,
        result_type: null,
      },
      {
        id: "prediction-2",
        fixture_id: "fixture-2",
        home_score_prediction: 1,
        away_score_prediction: 0,
        points: null,
        result_type: null,
      },
    ];
    const { supabase, updates } = createSupabaseMock({
      fixtures: [
        {
          id: "fixture-1",
          home_score: 2,
          away_score: 0,
          status: "finished",
        },
        {
          id: "fixture-2",
          home_score: 1,
          away_score: 0,
          status: "finished",
        },
      ],
      predictions,
    });

    await expect(
      recalculatePoolScores({
        supabase,
        poolId: "pool-1",
        fixtureIds: ["fixture-2"],
      }),
    ).resolves.toEqual({ updated: 1 });

    expect(updates).toHaveLength(1);
    expect(updates[0]).toMatchObject({
      id: "prediction-2",
      values: {
        points: 6,
        result_type: "exact_score",
      },
    });
  });
});
