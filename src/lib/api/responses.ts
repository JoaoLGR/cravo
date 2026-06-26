import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function getRequestUser() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
      response: jsonError("Autenticacao obrigatoria.", 401),
    };
  }

  return {
    supabase,
    user,
    response: null,
  };
}

export async function assertPoolAdmin(
  supabase: any,
  poolId: string,
  userId: string,
) {
  const { data, error } = await supabase
    .from("pool_members")
    .select("id")
    .eq("pool_id", poolId)
    .eq("user_id", userId)
    .eq("role", "admin")
    .eq("status", "active")
    .maybeSingle();

  if (error) {
    throw error;
  }

  return Boolean(data);
}
