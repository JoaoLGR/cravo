import Link from "next/link";
import { UserPlus } from "lucide-react";
import { AuthShell } from "@/components/layout/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorMessage } from "@/components/ui/error-message";
import { signUpAction } from "@/lib/auth/actions";

export default function SignUpPage({
  searchParams,
}: {
  searchParams?: {
    error?: string;
  };
}) {
  return (
    <AuthShell title="Criar conta" subtitle="Crie sua conta e entre no bolão.">
      <form action={signUpAction} className="grid gap-4">
        {searchParams?.error ? (
          <ErrorMessage message={decodeURIComponent(searchParams.error)} />
        ) : null}
        <Input label="Nome" name="name" required autoComplete="name" />
        <Input label="E-mail" name="email" type="email" required autoComplete="email" />
        <Input
          label="Senha"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
        <Input
          label="Confirmar senha"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
        <Button type="submit">
          <UserPlus className="h-4 w-4" />
          Criar conta
        </Button>
      </form>
      <p className="mt-4 text-sm text-brand-muted">
        Já tem conta?{" "}
        <Link className="font-semibold text-brand-green" href="/login">
          Entrar
        </Link>
      </p>
    </AuthShell>
  );
}
