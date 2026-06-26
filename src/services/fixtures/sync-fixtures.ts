import { fetchTheSportsDBFixturesByRound } from "@/services/sports-providers/thesportsdb";
import type { ProviderFixture, ProviderTeam } from "@/services/sports-providers/types";
import { recalculatePoolScores } from "@/services/fixtures/recalculate-scores";

interface SyncFixturesInput {
  supabase: any;
  sportId: string;
  competitionId: string;
  seasonId: string;
  externalLeagueId: string;
  season: string;
  round: string;
  force?: boolean;
}

interface SyncSummary {
  status: "success" | "skipped";
  eventsFound: number;
  fixturesInserted: number;
  fixturesUpdated: number;
  nextAllowedSyncAt: string | null;
  message?: string;
}

function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function computeNextAllowedSyncAt(fixtures: ProviderFixture[]) {
  const hasLiveFixture = fixtures.some((fixture) => fixture.status === "live");
  const hasTodayFixture = fixtures.some((fixture) => {
    const startsAt = new Date(fixture.startsAt);
    const now = new Date();
    return startsAt.toDateString() === now.toDateString();
  });
  const allFinished =
    fixtures.length > 0 && fixtures.every((fixture) => fixture.status === "finished");

  if (hasLiveFixture || hasTodayFixture) return addMinutes(new Date(), 15);
  if (allFinished) return addMinutes(new Date(), 24 * 60);
  return addMinutes(new Date(), 6 * 60);
}

async function upsertTeam({
  supabase,
  sportId,
  team,
}: {
  supabase: any;
  sportId: string;
  team: ProviderTeam;
}) {
  if (!team.externalTeamId) {
    return null;
  }

  const { data, error } = await supabase
    .from("teams")
    .upsert(
      {
        sport_id: sportId,
        external_provider: team.externalProvider,
        external_team_id: team.externalTeamId,
        name: team.name,
        short_name: team.shortName,
        badge_url: team.badgeUrl,
        country: team.country,
      },
      {
        onConflict: "external_provider,external_team_id",
      },
    )
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return data?.id ?? null;
}

async function markSyncState(input: {
  supabase: any;
  provider: string;
  competitionId: string;
  seasonId: string;
  round: string;
  status: "running" | "success" | "error" | "skipped";
  nextAllowedSyncAt?: string | null;
  errorMessage?: string | null;
}) {
  const now = new Date().toISOString();

  await input.supabase.from("provider_sync_state").upsert(
    {
      provider: input.provider,
      competition_id: input.competitionId,
      season_id: input.seasonId,
      round: input.round,
      status: input.status,
      last_attempt_at: now,
      last_success_at: input.status === "success" ? now : undefined,
      next_allowed_sync_at: input.nextAllowedSyncAt,
      last_error_message: input.errorMessage || null,
      error_count: input.status === "error" ? 1 : 0,
    },
    {
      onConflict: "provider,competition_id,season_id,round",
    },
  );
}

export async function syncFixturesFromTheSportsDB({
  supabase,
  sportId,
  competitionId,
  seasonId,
  externalLeagueId,
  season,
  round,
  force = false,
}: SyncFixturesInput): Promise<SyncSummary> {
  const provider = "thesportsdb";
  const startedAt = new Date().toISOString();

  const { data: state } = await supabase
    .from("provider_sync_state")
    .select("next_allowed_sync_at")
    .eq("provider", provider)
    .eq("competition_id", competitionId)
    .eq("season_id", seasonId)
    .eq("round", round)
    .maybeSingle();

  if (
    !force &&
    state?.next_allowed_sync_at &&
    new Date(state.next_allowed_sync_at) > new Date()
  ) {
    await supabase.from("provider_sync_logs").insert({
      provider,
      competition_id: competitionId,
      season_id: seasonId,
      round,
      status: "skipped",
      events_found: 0,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
    });

    return {
      status: "skipped",
      eventsFound: 0,
      fixturesInserted: 0,
      fixturesUpdated: 0,
      nextAllowedSyncAt: state.next_allowed_sync_at,
      message: "A rodada foi sincronizada recentemente. Tente novamente mais tarde.",
    };
  }

  await markSyncState({
    supabase,
    provider,
    competitionId,
    seasonId,
    round,
    status: "running",
  });

  try {
    const result = await fetchTheSportsDBFixturesByRound({
      leagueId: externalLeagueId,
      round,
      season,
    });

    const externalEventIds = result.fixtures.map((fixture) => fixture.externalEventId);
    const { data: existingFixtures } = externalEventIds.length
      ? await supabase
          .from("fixtures")
          .select("id, external_event_id")
          .eq("external_provider", provider)
          .in("external_event_id", externalEventIds)
      : { data: [] };

    const existingEventIds = new Set(
      (existingFixtures || []).map((fixture: any) => fixture.external_event_id),
    );

    let fixturesInserted = 0;
    let fixturesUpdated = 0;
    const changedFinishedFixtureIds: string[] = [];

    for (const fixture of result.fixtures) {
      const homeTeamId = await upsertTeam({
        supabase,
        sportId,
        team: fixture.homeTeam,
      });
      const awayTeamId = await upsertTeam({
        supabase,
        sportId,
        team: fixture.awayTeam,
      });

      const { data: upsertedFixture, error } = await supabase
        .from("fixtures")
        .upsert(
          {
            sport_id: sportId,
            competition_id: competitionId,
            season_id: seasonId,
            external_provider: fixture.externalProvider,
            external_event_id: fixture.externalEventId,
            external_api_football_id: fixture.externalApiFootballId,
            event_name: fixture.eventName,
            round: fixture.round || round,
            stage: fixture.stage,
            home_team_id: homeTeamId,
            away_team_id: awayTeamId,
            starts_at: fixture.startsAt,
            starts_at_local: fixture.startsAtLocal,
            timezone_source: fixture.timezoneSource,
            venue_name: fixture.venueName,
            country: fixture.country,
            city: fixture.city,
            status: fixture.status,
            is_postponed: fixture.isPostponed,
            provider_locked: fixture.providerLocked,
            home_score: fixture.homeScore,
            away_score: fixture.awayScore,
            thumb_url: fixture.thumbUrl,
            last_synced_at: new Date().toISOString(),
          },
          {
            onConflict: "external_provider,external_event_id",
          },
        )
        .select("id, status")
        .single();

      if (error) {
        throw error;
      }

      if (existingEventIds.has(fixture.externalEventId)) {
        fixturesUpdated += 1;
      } else {
        fixturesInserted += 1;
      }

      if (upsertedFixture?.status === "finished") {
        changedFinishedFixtureIds.push(upsertedFixture.id);
      }
    }

    const firstFixture = result.fixtures[0];
    if (firstFixture?.competitionBadgeUrl || firstFixture?.competitionName) {
      await supabase
        .from("competitions")
        .update({
          name: firstFixture.competitionName || undefined,
          badge_url: firstFixture.competitionBadgeUrl || undefined,
        })
        .eq("id", competitionId);
    }

    if (changedFinishedFixtureIds.length) {
      const { data: pools } = await supabase
        .from("pools")
        .select("id")
        .eq("competition_id", competitionId)
        .eq("season_id", seasonId)
        .eq("status", "active");

      for (const pool of pools || []) {
        await recalculatePoolScores({
          supabase,
          poolId: pool.id,
          fixtureIds: changedFinishedFixtureIds,
        });
      }
    }

    const nextAllowedSyncAt = computeNextAllowedSyncAt(result.fixtures).toISOString();

    await markSyncState({
      supabase,
      provider,
      competitionId,
      seasonId,
      round,
      status: "success",
      nextAllowedSyncAt,
    });

    await supabase.from("provider_sync_logs").insert({
      provider,
      competition_id: competitionId,
      season_id: seasonId,
      round,
      status: "success",
      request_url: result.requestUrl,
      http_status: result.httpStatus,
      events_found: result.fixtures.length,
      fixtures_inserted: fixturesInserted,
      fixtures_updated: fixturesUpdated,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
    });

    return {
      status: "success",
      eventsFound: result.fixtures.length,
      fixturesInserted,
      fixturesUpdated,
      nextAllowedSyncAt,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Erro desconhecido na sincronizacao.";
    const nextAllowedSyncAt = addMinutes(new Date(), 15).toISOString();

    await markSyncState({
      supabase,
      provider,
      competitionId,
      seasonId,
      round,
      status: "error",
      nextAllowedSyncAt,
      errorMessage,
    });

    await supabase.from("provider_sync_logs").insert({
      provider,
      competition_id: competitionId,
      season_id: seasonId,
      round,
      status: "error",
      events_found: 0,
      error_message: errorMessage,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
    });

    throw error;
  }
}
