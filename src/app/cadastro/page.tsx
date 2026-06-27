import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { Input } from "@/components/ui/input";
import { ErrorMessage } from "@/components/ui/error-message";
import { SubmitButton } from "@/components/ui/submit-button";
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
        <SubmitButton icon="userPlus" pendingLabel="Criando conta">
          Criar conta
        </SubmitButton>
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
