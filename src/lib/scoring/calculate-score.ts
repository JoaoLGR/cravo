import type { ResultType, ScoringRules } from "@/types/domain";

export interface ScoreInput {
  actualHomeScore: number;
  actualAwayScore: number;
  predictedHomeScore: number;
  predictedAwayScore: number;
  rules: Pick<
    ScoringRules,
    "exact_score_points" | "correct_outcome_points" | "wrong_points"
  >;
}

export interface ScoreCalculation {
  points: number;
  resultType: ResultType;
}

function outcome(homeScore: number, awayScore: number) {
  if (homeScore > awayScore) return "home";
  if (awayScore > homeScore) return "away";
  return "draw";
}

export function calculateScore(input: ScoreInput): ScoreCalculation {
  const {
    actualHomeScore,
    actualAwayScore,
    predictedHomeScore,
    predictedAwayScore,
    rules,
  } = input;

  const exactScore =
    actualHomeScore === predictedHomeScore &&
    actualAwayScore === predictedAwayScore;

  if (exactScore) {
    return {
      points: rules.exact_score_points,
      resultType: "exact_score",
    };
  }

  const correctOutcome =
    outcome(actualHomeScore, actualAwayScore) ===
    outcome(predictedHomeScore, predictedAwayScore);

  if (correctOutcome) {
    return {
      points: rules.correct_outcome_points,
      resultType: "correct_outcome",
    };
  }

  return {
    points: rules.wrong_points,
    resultType: "wrong",
  };
}
