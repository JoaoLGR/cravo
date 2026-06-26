export type FixtureStatus =
  | "scheduled"
  | "live"
  | "finished"
  | "postponed"
  | "cancelled";

export type PoolStatus = "active" | "finished" | "cancelled";
export type PoolRole = "admin" | "participant";
export type MemberStatus = "active" | "removed";
export type ResultType = "exact_score" | "correct_outcome" | "wrong";

export interface Profile {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
}

export interface Sport {
  id: string;
  name: string;
  slug: string;
}

export interface Competition {
  id: string;
  sport_id: string;
  name: string;
  slug: string;
  country: string | null;
  type: string | null;
  external_provider: string | null;
  external_league_id: string | null;
  badge_url: string | null;
}

export interface Season {
  id: string;
  competition_id: string;
  name: string;
  year: number | null;
  external_season: string | null;
}

export interface Team {
  id: string;
  sport_id: string;
  external_provider: string | null;
  external_team_id: string | null;
  name: string;
  short_name: string | null;
  badge_url: string | null;
  country: string | null;
}

export interface Fixture {
  id: string;
  sport_id: string;
  competition_id: string;
  season_id: string;
  external_provider: string;
  external_event_id: string;
  event_name: string | null;
  round: string | null;
  stage: string | null;
  home_team_id: string | null;
  away_team_id: string | null;
  starts_at: string;
  starts_at_local: string | null;
  venue_name: string | null;
  country: string | null;
  city: string | null;
  status: FixtureStatus;
  is_postponed: boolean;
  provider_locked: boolean;
  home_score: number | null;
  away_score: number | null;
  thumb_url: string | null;
  last_synced_at: string | null;
}

export interface Pool {
  id: string;
  name: string;
  sport_id: string;
  competition_id: string;
  season_id: string;
  created_by: string;
  invite_code: string;
  status: PoolStatus;
  visibility: "private" | "public";
  finished_at: string | null;
  created_at: string;
}

export interface ScoringRules {
  pool_id: string;
  exact_score_points: number;
  correct_outcome_points: number;
  wrong_points: number;
  no_prediction_points: number;
  config?: Record<string, unknown>;
}

export interface Prediction {
  id: string;
  pool_id: string;
  fixture_id: string;
  user_id: string;
  home_score_prediction: number;
  away_score_prediction: number;
  points: number | null;
  result_type: ResultType | null;
  created_at: string;
  updated_at: string;
}

export interface RankingRow {
  position: number;
  user_id: string;
  user_name: string;
  avatar_url: string | null;
  total_points: number;
  predictions_count: number;
  exact_scores: number;
  correct_outcomes: number;
  wrong_predictions: number;
  missed_predictions: number;
  percentage: number;
}
