import { normalizeFixtureStatus } from "@/lib/sports/normalize-fixture-status";
import type { ProviderFixture } from "@/services/sports-providers/types";
import type { TheSportsDBEvent } from "@/services/sports-providers/thesportsdb/types";

function parseNullableScore(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeDate(event: TheSportsDBEvent) {
  if (event.strTimestamp) {
    const date = new Date(event.strTimestamp);
    if (!Number.isNaN(date.getTime())) {
      return {
        startsAt: date.toISOString(),
        timezoneSource: "strTimestamp",
      };
    }
  }

  const date = event.dateEvent;
  const time = event.strTime || "00:00:00";

  if (date) {
    const normalized = new Date(`${date}T${time.replace("Z", "")}Z`);
    if (!Number.isNaN(normalized.getTime())) {
      return {
        startsAt: normalized.toISOString(),
        timezoneSource: "dateEvent+strTime",
      };
    }
  }

  return {
    startsAt: new Date().toISOString(),
    timezoneSource: "fallback-now",
  };
}

function makeShortName(name: string | null | undefined) {
  if (!name) return null;
  const cleanName = name.trim();
  return cleanName.length > 18 ? cleanName.slice(0, 18) : cleanName;
}

export function normalizeTheSportsDBEvent(
  event: TheSportsDBEvent,
): ProviderFixture | null {
  if (!event.idEvent || !event.strHomeTeam || !event.strAwayTeam) {
    return null;
  }

  const homeScore = parseNullableScore(event.intHomeScore);
  const awayScore = parseNullableScore(event.intAwayScore);
  const { startsAt, timezoneSource } = normalizeDate(event);

  return {
    externalProvider: "thesportsdb",
    externalEventId: event.idEvent,
    externalApiFootballId: event.idAPIfootball || null,
    eventName: event.strEvent || `${event.strHomeTeam} x ${event.strAwayTeam}`,
    sportName: event.strSport || null,
    externalLeagueId: event.idLeague || null,
    competitionName: event.strLeague || null,
    competitionBadgeUrl: event.strLeagueBadge || null,
    season: event.strSeason || null,
    round: event.intRound || null,
    stage: null,
    startsAt,
    startsAtLocal:
      event.dateEventLocal && event.strTimeLocal
        ? `${event.dateEventLocal} ${event.strTimeLocal}`
        : event.dateEventLocal || null,
    timezoneSource,
    venueName: event.strVenue || null,
    country: event.strCountry || null,
    city: event.strCity || null,
    status: normalizeFixtureStatus({
      strStatus: event.strStatus,
      strPostponed: event.strPostponed,
      intHomeScore: event.intHomeScore,
      intAwayScore: event.intAwayScore,
    }),
    isPostponed: event.strPostponed?.toLowerCase() === "yes",
    providerLocked: event.strLocked?.toLowerCase() === "locked",
    homeScore,
    awayScore,
    thumbUrl: event.strThumb || null,
    homeTeam: {
      externalProvider: "thesportsdb",
      externalTeamId: event.idHomeTeam || null,
      name: event.strHomeTeam,
      shortName: makeShortName(event.strHomeTeam),
      badgeUrl: event.strHomeTeamBadge || null,
      country: event.strCountry || null,
    },
    awayTeam: {
      externalProvider: "thesportsdb",
      externalTeamId: event.idAwayTeam || null,
      name: event.strAwayTeam,
      shortName: makeShortName(event.strAwayTeam),
      badgeUrl: event.strAwayTeamBadge || null,
      country: event.strCountry || null,
    },
  };
}
