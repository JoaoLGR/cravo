import type { FixtureStatus } from "@/types/domain";

export type SportsProvider = "thesportsdb";

export interface ProviderTeam {
  externalProvider: SportsProvider;
  externalTeamId: string | null;
  name: string;
  shortName: string | null;
  badgeUrl: string | null;
  country: string | null;
}

export interface ProviderFixture {
  externalProvider: SportsProvider;
  externalEventId: string;
  externalApiFootballId: string | null;
  eventName: string | null;
  sportName: string | null;
  externalLeagueId: string | null;
  competitionName: string | null;
  competitionBadgeUrl: string | null;
  season: string | null;
  round: string | null;
  stage: string | null;
  startsAt: string;
  startsAtLocal: string | null;
  timezoneSource: string | null;
  venueName: string | null;
  country: string | null;
  city: string | null;
  status: FixtureStatus;
  isPostponed: boolean;
  providerLocked: boolean;
  homeScore: number | null;
  awayScore: number | null;
  thumbUrl: string | null;
  homeTeam: ProviderTeam;
  awayTeam: ProviderTeam;
}

export interface FetchFixturesByRoundInput {
  leagueId: string;
  round: string | number;
  season: string;
}

export interface FetchFixturesByRoundResult {
  provider: SportsProvider;
  requestUrl: string;
  httpStatus: number;
  fixtures: ProviderFixture[];
}
