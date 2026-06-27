import { describe, expect, it } from "vitest";
import { calculateScore } from "@/lib/scoring/calculate-score";

const rules = {
  exact_score_points: 6,
  correct_outcome_points: 3,
  wrong_points: 0,
};

describe("calculateScore", () => {
  it("pontua placar exato", () => {
    expect(
      calculateScore({
        actualHomeScore: 2,
        actualAwayScore: 1,
        predictedHomeScore: 2,
        predictedAwayScore: 1,
        rules,
      }),
    ).toEqual({
      points: 6,
      resultType: "exact_score",
    });
  });

  it("pontua resultado correto com vitoria do mandante", () => {
    expect(
      calculateScore({
        actualHomeScore: 3,
        actualAwayScore: 1,
        predictedHomeScore: 1,
        predictedAwayScore: 0,
        rules,
      }),
    ).toEqual({
      points: 3,
      resultType: "correct_outcome",
    });
  });

  it("pontua resultado correto com vitoria do visitante", () => {
    expect(
      calculateScore({
        actualHomeScore: 0,
        actualAwayScore: 2,
        predictedHomeScore: 1,
        predictedAwayScore: 3,
        rules,
      }),
    ).toEqual({
      points: 3,
      resultType: "correct_outcome",
    });
  });

  it("pontua resultado correto com empate", () => {
    expect(
      calculateScore({
        actualHomeScore: 2,
        actualAwayScore: 2,
        predictedHomeScore: 0,
        predictedAwayScore: 0,
        rules,
      }),
    ).toEqual({
      points: 3,
      resultType: "correct_outcome",
    });
  });

  it("pontua erro quando o resultado do palpite nao bate", () => {
    expect(
      calculateScore({
        actualHomeScore: 2,
        actualAwayScore: 0,
        predictedHomeScore: 0,
        predictedAwayScore: 1,
        rules,
      }),
    ).toEqual({
      points: 0,
      resultType: "wrong",
    });
  });

  it("respeita regras customizadas de pontuacao", () => {
    expect(
      calculateScore({
        actualHomeScore: 1,
        actualAwayScore: 0,
        predictedHomeScore: 2,
        predictedAwayScore: 0,
        rules: {
          exact_score_points: 10,
          correct_outcome_points: 4,
          wrong_points: -1,
        },
      }),
    ).toEqual({
      points: 4,
      resultType: "correct_outcome",
    });
  });

  it("permite pontuacao negativa para erro quando configurada", () => {
    expect(
      calculateScore({
        actualHomeScore: 1,
        actualAwayScore: 0,
        predictedHomeScore: 0,
        predictedAwayScore: 2,
        rules: {
          exact_score_points: 10,
          correct_outcome_points: 4,
          wrong_points: -1,
        },
      }),
    ).toEqual({
      points: -1,
      resultType: "wrong",
    });
  });
});
