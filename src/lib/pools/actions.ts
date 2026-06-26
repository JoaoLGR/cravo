"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { hasSupabaseAdminEnv, hasSupabaseEnv } from "@/lib/env";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import { generateInviteCode } from "@/lib/utils";
import { syncFixturesFromTheSportsDB } from "@/services/fixtures/sync-fixtures";

function actionError(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function createPoolAction(formData: FormData) {
  const name = String(formData.get("name") || "");
  const sportId = String(formData.get("sportId") || "");
  const competitionId = String(formData.get("competitionId") || "");
  const seasonId = String(formData.get("seasonId") || "");

  if (!hasSupabaseEnv()) {
    redirect("/app/boloes/demo-pool");
  }

  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase.rpc("create_pool", {
    p_name: name,
    p_sport_id: sportId,
    p_competition_id: competitionId,
    p_season_id: seasonId,
    p_invite_code: generateInviteCode(name),
  });

  if (error || !data) {
    actionError("/app/boloes/novo", error?.message || "Não foi possível criar o bolão.");
  }

  revalidatePath("/app");
  redirect(`/app/boloes/${data}/jogos`);
}

export async function joinPoolAction(formData: FormData) {
  const inviteCode = String(formData.get("inviteCode") || "");

  if (!hasSupabaseEnv()) {
    redirect("/app/boloes/demo-pool");
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.rpc("join_pool_by_code", {
    p_invite_code: inviteCode,
  });

  if (error || !data) {
    actionError("/app/boloes/entrar", error?.message || "Código não encontrado.");
  }

  revalidatePath("/app");
  redirect(`/app/boloes/${data}/jogos`);
}

export async function finalizePoolAction(formData: FormData) {
  const poolId = String(formData.get("poolId") || "");

  if (!hasSupabaseEnv()) {
    redirect(`/app/boloes/${poolId || "demo-pool"}`);
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.rpc("finalize_pool", {
    p_pool_id: poolId,
  });

  if (error) {
    actionError(`/app/boloes/${poolId}/admin`, error.message);
  }

  revalidatePath(`/app/boloes/${poolId}`);
  redirect(`/app/boloes/${poolId}`);
}

export async function removePoolMemberAction(formData: FormData) {
  const poolId = String(formData.get("poolId") || "");
  const userId = String(formData.get("userId") || "");

  if (!hasSupabaseEnv()) {
    redirect(`/app/boloes/${poolId || "demo-pool"}/admin?message=member-removed`);
  }

  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: adminMembership } = await supabase
    .from("pool_members")
    .select("id")
    .eq("pool_id", poolId)
    .eq("user_id", user.id)
    .eq("role", "admin")
    .eq("status", "active")
    .maybeSingle();

  if (!adminMembership) {
    actionError(`/app/boloes/${poolId}/admin`, "Apenas admins podem remover participantes.");
  }

  const { data: targetMembership, error: targetError } = await supabase
    .from("pool_members")
    .select("id, role")
    .eq("pool_id", poolId)
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (targetError || !targetMembership) {
    actionError(
      `/app/boloes/${poolId}/admin`,
      targetError?.message || "Participante não encontrado.",
    );
  }

  if (targetMembership.role === "admin") {
    actionError(`/app/boloes/${poolId}/admin`, "Admins não podem ser removidos por aqui.");
  }

  const { error } = await supabase
    .from("pool_members")
    .update({ status: "removed" })
    .eq("id", targetMembership.id);

  if (error) {
    actionError(`/app/boloes/${poolId}/admin`, error.message);
  }

  revalidatePath(`/app/boloes/${poolId}`);
  redirect(`/app/boloes/${poolId}/admin?message=member-removed`);
}

export async function syncRoundAction(formData: FormData) {
  const poolId = String(formData.get("poolId") || "");
  const round = String(formData.get("round") || "");
  const force = formData.get("force") === "on";

  if (!hasSupabaseEnv() || !hasSupabaseAdminEnv()) {
    redirect(`/app/boloes/${poolId || "demo-pool"}/admin?message=demo`);
  }

  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: membership } = await supabase
    .from("pool_members")
    .select("id")
    .eq("pool_id", poolId)
    .eq("user_id", user.id)
    .eq("role", "admin")
    .eq("status", "active")
    .maybeSingle();

  if (!membership) {
    actionError(`/app/boloes/${poolId}/admin`, "Apenas admins podem sincronizar.");
  }

  const { data: pool, error: poolError } = await supabase
    .from("pools")
    .select(
      `
        sport_id,
        competition_id,
        season_id,
        competition:competitions(external_league_id),
        season:seasons(external_season)
      `,
    )
    .eq("id", poolId)
    .single();

  if (poolError || !pool) {
    actionError(`/app/boloes/${poolId}/admin`, poolError?.message || "Bolão não encontrado.");
  }

  const poolData = pool as any;
  const competition = Array.isArray(poolData.competition)
    ? poolData.competition[0]
    : poolData.competition;
  const seasonRow = Array.isArray(poolData.season)
    ? poolData.season[0]
    : poolData.season;
  const externalLeagueId = competition?.external_league_id;
  const season = seasonRow?.external_season;

  if (!externalLeagueId || !season) {
    actionError(`/app/boloes/${poolId}/admin`, "Configure o ID externo da competição.");
  }

  const admin = createSupabaseAdminClient();
  await syncFixturesFromTheSportsDB({
    supabase: admin,
    sportId: poolData.sport_id,
    competitionId: poolData.competition_id,
    seasonId: poolData.season_id,
    externalLeagueId,
    season,
    round,
    force,
  });

  revalidatePath(`/app/boloes/${poolId}`);
  redirect(`/app/boloes/${poolId}/admin?message=synced`);
}
