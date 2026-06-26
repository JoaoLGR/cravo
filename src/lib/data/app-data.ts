import { cache } from "react";
import { hasSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  demoCompetition,
  demoFixtures,
  demoMembers,
  demoPool,
  demoRanking,
  demoSeason,
  demoSyncLog,
  demoUser,
  demoVisiblePredictions,
} from "@/lib/demo-data";

async function getPoolMetrics({
  supabase,
  pool,
  userId,
}: {
  supabase: any;
  pool: any;
  userId: string;
}) {
  const [{ count: participantsCount }, { data: futureFixtures }] = await Promise.all([
    supabase
      .from("pool_members")
      .select("id", { count: "exact", head: true })
      .eq("pool_id", pool.id)
      .eq("status", "active"),
    supabase
      .from("fixtures")
      .select("id")
      .eq("competition_id", pool.competition_id)
      .eq("season_id", pool.season_id)
      .gt("starts_at", new Date().toISOString()),
  ]);

  const futureFixtureIds = (futureFixtures || []).map((fixture: any) => fixture.id);
  const { data: userPredictions } = futureFixtureIds.length
    ? await supabase
        .from("predictions")
        .select("fixture_id")
        .eq("pool_id", pool.id)
        .eq("user_id", userId)
        .in("fixture_id", futureFixtureIds)
    : { data: [] };

  const predictedFixtureIds = new Set(
    (userPredictions || []).map((prediction: any) => prediction.fixture_id),
  );

  return {
    participantsCount: participantsCount || 0,
    pendingPredictionsCount: futureFixtureIds.filter(
      (fixtureId: string) => !predictedFixtureIds.has(fixtureId),
    ).length,
  };
}

async function getNextFixtureForPool({
  supabase,
  pool,
  userId,
}: {
  supabase: any;
  pool: any;
  userId: string;
}) {
  const baseSelect = `
    *,
    home_team:teams!fixtures_home_team_id_fkey(id, name, short_name, badge_url),
    away_team:teams!fixtures_away_team_id_fkey(id, name, short_name, badge_url)
  `;

  const { data: futureFixture } = await supabase
    .from("fixtures")
    .select(baseSelect)
    .eq("competition_id", pool.competition_id)
    .eq("season_id", pool.season_id)
    .gt("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const { data: recentFixture } = futureFixture
    ? { data: null }
    : await supabase
        .from("fixtures")
        .select(baseSelect)
        .eq("competition_id", pool.competition_id)
        .eq("season_id", pool.season_id)
        .order("starts_at", { ascending: false })
        .limit(1)
        .maybeSingle();

  const fixture = futureFixture || recentFixture;

  if (!fixture) {
    return null;
  }

  const { data: myPrediction } = await supabase
    .from("predictions")
    .select("*")
    .eq("pool_id", pool.id)
    .eq("user_id", userId)
    .eq("fixture_id", fixture.id)
    .maybeSingle();

  return {
    ...fixture,
    pool_id: pool.id,
    pool_name: pool.name,
    is_fallback_recent: !futureFixture,
    my_prediction: myPrediction || null,
    other_predictions_visible: new Date(fixture.starts_at) <= new Date(),
  };
}

export const getCurrentProfile = cache(async () => {
  if (!hasSupabaseEnv()) {
    return demoUser;
  }

  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return demoUser;
  }

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return data || {
    id: user.id,
    name: user.email?.split("@")[0] || "Participante",
    email: user.email || "",
    avatar_url: null,
  };
});

export const getReferenceOptions = cache(async () => {
  if (!hasSupabaseEnv()) {
    return {
      sports: [{ id: "demo-sport", name: "Futebol", slug: "futebol" }],
      competitions: [
        {
          ...demoCompetition,
          sport_id: "demo-sport",
          country: "Brazil",
          type: "league",
          seasons: [demoSeason],
        },
      ],
    };
  }

  const supabase = createSupabaseServerClient();

  const [{ data: sports }, { data: competitions }] = await Promise.all([
    supabase.from("sports").select("*").order("name"),
    supabase
      .from("competitions")
      .select("*, seasons(*)")
      .order("name"),
  ]);

  return {
    sports: sports || [],
    competitions: competitions || [],
  };
});

export const getDashboardData = cache(async () => {
  if (!hasSupabaseEnv()) {
    return {
      profile: demoUser,
      activePools: [demoPool],
      finishedPools: [],
      nextFixtures: demoFixtures.slice(0, 2),
      rankingPreview: demoRanking.slice(0, 3),
    };
  }

  const supabase = createSupabaseServerClient();
  const profile = await getCurrentProfile();

  const { data: memberships } = await supabase
    .from("pool_members")
    .select(
      `
        role,
        pool:pools(
          *,
          competition:competitions(*),
          season:seasons(*)
        )
      `,
    )
    .eq("user_id", profile.id)
    .eq("status", "active");

  const pools = await Promise.all(
    (memberships || []).map(async (membership: any) => {
      const pool = membership.pool;
      const metrics = await getPoolMetrics({
        supabase,
        pool,
        userId: profile.id,
      });
      const { data: ranking } = await supabase.rpc("get_pool_ranking", {
        p_pool_id: pool.id,
      });
      const myRanking = (ranking || []).find((row: any) => row.user_id === profile.id);

      return {
        ...pool,
        role: membership.role,
        currentUserRole: membership.role,
        currentUserIsAdmin: membership.role === "admin",
        myPosition: myRanking?.position || null,
        myPoints: myRanking?.total_points || 0,
        ...metrics,
      };
    }),
  );

  const activePools = pools.filter((pool: any) => pool.status === "active");
  const nextFixtures = (
    await Promise.all(
      activePools.map((pool: any) =>
        getNextFixtureForPool({
          supabase,
          pool,
          userId: profile.id,
        }),
      ),
    )
  )
    .filter(Boolean)
    .sort(
      (first: any, second: any) =>
        new Date(first.starts_at).getTime() - new Date(second.starts_at).getTime(),
    )
    .slice(0, 3);

  return {
    profile,
    activePools,
    finishedPools: pools.filter((pool: any) => pool.status === "finished"),
    nextFixtures,
    rankingPreview: [],
  };
});

export const getPoolsIndexData = cache(async () => {
  const dashboard = await getDashboardData();

  return {
    profile: dashboard.profile,
    activePools: dashboard.activePools,
    finishedPools: dashboard.finishedPools,
  };
});

export const getRankingsIndexData = cache(async () => {
  if (!hasSupabaseEnv()) {
    return {
      profile: demoUser,
      pools: [
        {
          pool: demoPool,
          ranking: demoRanking,
        },
      ],
    };
  }

  const supabase = createSupabaseServerClient();
  const dashboard = await getDashboardData();
  const pools = await Promise.all(
    [...dashboard.activePools, ...dashboard.finishedPools].map(async (pool: any) => {
      const { data: ranking } = await supabase.rpc("get_pool_ranking", {
        p_pool_id: pool.id,
      });

      return {
        pool,
        ranking: ranking || [],
      };
    }),
  );

  return {
    profile: dashboard.profile,
    pools,
  };
});

export const getPoolData = cache(async (poolId: string) => {
  if (!hasSupabaseEnv() || poolId === "demo-pool") {
    return {
      pool: demoPool,
      members: demoMembers,
      nextFixture: demoFixtures[0],
      ranking: demoRanking,
      syncLog: demoSyncLog,
    };
  }

  const supabase = createSupabaseServerClient();
  const profile = await getCurrentProfile();

  const { data: pool } = await supabase
    .from("pools")
    .select(
      `
        *,
        competition:competitions(*),
        season:seasons(*),
        creator:profiles!pools_created_by_fkey(id, name, avatar_url)
      `,
    )
    .eq("id", poolId)
    .single();

  if (!pool) {
    return null;
  }

  const [{ data: members }, nextFixture, { data: ranking }, { data: syncLog }] =
    await Promise.all([
      supabase
        .from("pool_members")
        .select("role, status, profile:profiles(id, name, avatar_url)")
        .eq("pool_id", poolId)
        .eq("status", "active"),
      getNextFixtureForPool({
        supabase,
        pool,
        userId: profile.id,
      }),
      supabase.rpc("get_pool_ranking", { p_pool_id: poolId }),
      supabase
        .from("provider_sync_state")
        .select("*")
        .eq("competition_id", pool.competition_id)
        .eq("season_id", pool.season_id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  return {
    pool: {
      ...pool,
      participantsCount: members?.length || 0,
      pendingPredictionsCount: (
        await getPoolMetrics({
          supabase,
          pool,
          userId: profile.id,
        })
      ).pendingPredictionsCount,
      currentUserRole:
        members?.find((member: any) => member.profile?.id === profile.id)?.role || null,
      currentUserIsAdmin:
        members?.find((member: any) => member.profile?.id === profile.id)?.role ===
        "admin",
    },
    members:
      members?.map((member: any) => ({
        ...member.profile,
        role: member.role,
      })) || [],
    nextFixture,
    ranking: ranking || [],
    syncLog,
  };
});

export const getPoolFixturesData = cache(async (poolId: string, round?: string) => {
  if (!hasSupabaseEnv() || poolId === "demo-pool") {
    return {
      pool: demoPool,
      fixtures: round
        ? demoFixtures.filter((fixture) => fixture.round === round)
        : demoFixtures,
      rounds: Array.from(new Set(demoFixtures.map((fixture) => fixture.round))),
    };
  }

  const supabase = createSupabaseServerClient();
  const profile = await getCurrentProfile();
  const { data: pool } = await supabase
    .from("pools")
    .select("*, competition:competitions(*), season:seasons(*)")
    .eq("id", poolId)
    .single();

  if (!pool) {
    return null;
  }

  let fixturesQuery = supabase
    .from("fixtures")
    .select(
      `
        *,
        home_team:teams!fixtures_home_team_id_fkey(id, name, short_name, badge_url),
        away_team:teams!fixtures_away_team_id_fkey(id, name, short_name, badge_url)
      `,
    )
    .eq("competition_id", pool.competition_id)
    .eq("season_id", pool.season_id)
    .order("starts_at", { ascending: true });

  if (round) {
    fixturesQuery = fixturesQuery.eq("round", round);
  }

  const [{ data: fixtures }, { data: allRounds }] = await Promise.all([
    fixturesQuery,
    supabase
      .from("fixtures")
      .select("round")
      .eq("competition_id", pool.competition_id)
      .eq("season_id", pool.season_id)
      .order("round", { ascending: true }),
  ]);

  const fixtureIds = (fixtures || []).map((fixture: any) => fixture.id);

  const { data: myPredictions } = fixtureIds.length
    ? await supabase
        .from("predictions")
        .select("*")
        .eq("pool_id", poolId)
        .eq("user_id", profile.id)
        .in("fixture_id", fixtureIds)
    : { data: [] };

  const predictionByFixture = new Map(
    (myPredictions || []).map((prediction: any) => [prediction.fixture_id, prediction]),
  );
  const { data: currentMembership } = await supabase
    .from("pool_members")
    .select("role")
    .eq("pool_id", poolId)
    .eq("user_id", profile.id)
    .eq("status", "active")
    .maybeSingle();

  return {
    pool: {
      ...pool,
      ...(await getPoolMetrics({
        supabase,
        pool,
        userId: profile.id,
      })),
      currentUserRole: currentMembership?.role,
      currentUserIsAdmin: currentMembership?.role === "admin",
    },
    fixtures: (fixtures || []).map((fixture: any) => ({
      ...fixture,
      my_prediction: predictionByFixture.get(fixture.id) || null,
      other_predictions_visible: new Date(fixture.starts_at) <= new Date(),
    })),
    rounds: Array.from(new Set((allRounds || []).map((item: any) => item.round))),
  };
});

export const getFixtureDetailData = cache(
  async (poolId: string, fixtureId: string) => {
    if (!hasSupabaseEnv() || poolId === "demo-pool") {
      const fixture =
        demoFixtures.find((item) => item.id === fixtureId) || demoFixtures[0];

      return {
        pool: demoPool,
        fixture,
        visiblePredictions: fixture.other_predictions_visible
          ? demoVisiblePredictions
          : demoVisiblePredictions.slice(0, 1),
      };
    }

    const supabase = createSupabaseServerClient();
    const { data: pool } = await supabase
      .from("pools")
      .select("*, competition:competitions(*), season:seasons(*)")
      .eq("id", poolId)
      .single();

    const [{ data: fixture }, { data: visiblePredictions }] = await Promise.all([
      supabase
        .from("fixtures")
        .select(
          `
            *,
            home_team:teams!fixtures_home_team_id_fkey(id, name, short_name, badge_url),
            away_team:teams!fixtures_away_team_id_fkey(id, name, short_name, badge_url)
          `,
        )
        .eq("id", fixtureId)
        .single(),
      supabase.rpc("get_visible_fixture_predictions", {
        p_pool_id: poolId,
        p_fixture_id: fixtureId,
      }),
    ]);

    if (!pool || !fixture) {
      return null;
    }

    return {
      pool,
      fixture,
      visiblePredictions: visiblePredictions || [],
    };
  },
);

export const getParticipantHistoryData = cache(
  async (poolId: string, userId: string) => {
    const poolData = await getPoolData(poolId);

    if (!hasSupabaseEnv() || poolId === "demo-pool") {
      return {
        pool: demoPool,
        member:
          demoMembers.find((member) => member.id === userId) || demoMembers[0],
        fixtures: demoFixtures,
      };
    }

    return {
      pool: poolData?.pool,
      member: poolData?.members.find((member: any) => member.id === userId),
      fixtures: [],
    };
  },
);
