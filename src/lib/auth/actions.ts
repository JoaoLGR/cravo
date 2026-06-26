"use server";

import { redirect } from "next/navigation";
import { absoluteUrl } from "@/lib/utils";
import { hasSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function authError(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/app");

  if (!hasSupabaseEnv()) {
    redirect("/app");
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    authError("/login", error.message);
  }

  redirect(next.startsWith("/") ? next : "/app");
}

export async function signUpAction(formData: FormData) {
  const name = String(formData.get("name") || "");
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (password !== confirmPassword) {
    authError("/cadastro", "As senhas não conferem.");
  }

  if (!hasSupabaseEnv()) {
    redirect("/app");
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
      },
      emailRedirectTo: absoluteUrl("/app"),
    },
  });

  if (error) {
    authError("/cadastro", error.message);
  }

  redirect("/app");
}

export async function resetPasswordAction(formData: FormData) {
  const email = String(formData.get("email") || "");

  if (!hasSupabaseEnv()) {
    redirect("/login?message=demo");
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: absoluteUrl("/login"),
  });

  if (error) {
    authError("/recuperar-senha", error.message);
  }

  redirect("/login?message=reset");
}

export async function signOutAction() {
  if (hasSupabaseEnv()) {
    const supabase = createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  redirect("/login");
}
