import Link from "next/link";
import { Mail } from "lucide-react";
import { AuthShell } from "@/components/layout/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorMessage } from "@/components/ui/error-message";
import { resetPasswordAction } from "@/lib/auth/actions";

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams?: {
    error?: string;
  };
}) {
  return (
    <AuthShell title="Recuperar senha" subtitle="Receba um link para voltar ao jogo.">
      <form action={resetPasswordAction} className="grid gap-4">
        {searchParams?.error ? (
          <ErrorMessage message={decodeURIComponent(searchParams.error)} />
        ) : null}
        <Input label="E-mail" name="email" type="email" required autoComplete="email" />
        <Button type="submit">
          <Mail className="h-4 w-4" />
          Enviar link
        </Button>
      </form>
      <p className="mt-4 text-sm text-brand-muted">
        Lembrou?{" "}
        <Link className="font-semibold text-brand-green" href="/login">
          Entrar
        </Link>
      </p>
    </AuthShell>
  );
}
