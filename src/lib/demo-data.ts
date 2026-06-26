import type { FixtureStatus, RankingRow, ResultType } from "@/types/domain";

export const demoUser = {
  id: "demo-user",
  name: "João Lucas",
  email: "joao@example.com",
  avatar_url: null,
};

export const demoCompetition = {
  id: "demo-competition",
  name: "Brasileirão Serie A",
  slug: "brasileirao-serie-a",
  badge_url: null,
  external_league_id: "4351",
};

export const demoSeason = {
  id: "demo-season",
  name: "2026",
  year: 2026,
  external_season: "2026",
};

export const demoPool = {
  id: "demo-pool",
  name: "Bolão Brasileirão da Firma",
  invite_code: "BRFIRMA26",
  status: "active",
  created_at: "2026-06-19T14:30:00.000Z",
  finished_at: null,
  competition: demoCompetition,
  season: demoSeason,
  creator: {
    id: "demo-user",
    name: "João Lucas",
    avatar_url: null,
  },
  participantsCount: 18,
  pendingPredictionsCount: 4,
  myPosition: 3,
  myPoints: 24,
  currentUserRole: "admin",
  currentUserIsAdmin: true,
};

export const demoMembers = [
  { id: "demo-user", name: "João Lucas", avatar_url: null, role: "admin" },
  { id: "ana", name: "Ana Martins", avatar_url: null, role: "participant" },
  { id: "rafa", name: "Rafael Souza", avatar_url: null, role: "participant" },
  { id: "bia", name: "Bia Costa", avatar_url: null, role: "participant" },
];

export const demoFixtures = [
  {
    id: "fixture-1",
    event_name: "Palmeiras x Flamengo",
    round: "18",
    starts_at: "2026-07-22T23:00:00.000Z",
    venue_name: "Allianz Parque",
    status: "scheduled" as FixtureStatus,
    home_score: null,
    away_score: null,
    home_team: {
      id: "palmeiras",
      name: "Palmeiras",
      short_name: "Palmeiras",
      badge_url: null,
    },
    away_team: {
      id: "flamengo",
      name: "Flamengo",
      short_name: "Flamengo",
      badge_url: null,
    },
    my_prediction: {
      home_score_prediction: 2,
      away_score_prediction: 1,
      points: null,
      result_type: null as ResultType | null,
    },
    other_predictions_visible: false,
  },
  {
    id: "fixture-2",
    event_name: "Bragantino x Atlético Mineiro",
    round: "18",
    starts_at: "2026-07-23T00:30:00.000Z",
    venue_name: "Cícero de Souza Marques",
    status: "scheduled" as FixtureStatus,
    home_score: null,
    away_score: null,
    home_team: {
      id: "bragantino",
      name: "Bragantino",
      short_name: "Bragantino",
      badge_url: null,
    },
    away_team: {
      id: "atletico-mg",
      name: "Atlético Mineiro",
      short_name: "Atlético-MG",
      badge_url: null,
    },
    my_prediction: null,
    other_predictions_visible: false,
  },
  {
    id: "fixture-3",
    event_name: "São Paulo x Santos",
    round: "17",
    starts_at: "2026-06-18T23:00:00.000Z",
    venue_name: "Morumbis",
    status: "finished" as FixtureStatus,
    home_score: 2,
    away_score: 0,
    home_team: {
      id: "sao-paulo",
      name: "São Paulo",
      short_name: "São Paulo",
      badge_url: null,
    },
    away_team: {
      id: "santos",
      name: "Santos",
      short_name: "Santos",
      badge_url: null,
    },
    my_prediction: {
      home_score_prediction: 2,
      away_score_prediction: 0,
      points: 6,
      result_type: "exact_score" as ResultType,
    },
    other_predictions_visible: true,
  },
];

export const demoRanking: RankingRow[] = [
  {
    position: 1,
    user_id: "ana",
    user_name: "Ana Martins",
    avatar_url: null,
    total_points: 31,
    predictions_count: 12,
    exact_scores: 3,
    correct_outcomes: 5,
    wrong_predictions: 4,
    missed_predictions: 0,
    percentage: 43.1,
  },
  {
    position: 2,
    user_id: "rafa",
    user_name: "Rafael Souza",
    avatar_url: null,
    total_points: 27,
    predictions_count: 12,
    exact_scores: 2,
    correct_outcomes: 5,
    wrong_predictions: 5,
    missed_predictions: 0,
    percentage: 37.5,
  },
  {
    position: 3,
    user_id: "demo-user",
    user_name: "João Lucas",
    avatar_url: null,
    total_points: 24,
    predictions_count: 11,
    exact_scores: 2,
    correct_outcomes: 4,
    wrong_predictions: 5,
    missed_predictions: 1,
    percentage: 33.3,
  },
  {
    position: 4,
    user_id: "bia",
    user_name: "Bia Costa",
    avatar_url: null,
    total_points: 19,
    predictions_count: 10,
    exact_scores: 1,
    correct_outcomes: 4,
    wrong_predictions: 5,
    missed_predictions: 2,
    percentage: 26.4,
  },
];

export const demoVisiblePredictions = [
  {
    prediction_id: "prediction-1",
    user_id: "demo-user",
    user_name: "João Lucas",
    avatar_url: null,
    home_score_prediction: 2,
    away_score_prediction: 0,
    points: 6,
    result_type: "exact_score" as ResultType,
  },
  {
    prediction_id: "prediction-2",
    user_id: "ana",
    user_name: "Ana Martins",
    avatar_url: null,
    home_score_prediction: 1,
    away_score_prediction: 0,
    points: 3,
    result_type: "correct_outcome" as ResultType,
  },
];

export const demoSyncLog = {
  last_success_at: "2026-06-19T17:30:00.000Z",
  next_allowed_sync_at: "2026-06-20T20:30:00.000Z",
  status: "success",
};
