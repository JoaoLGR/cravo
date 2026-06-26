import Link from "next/link";
import { LogIn } from "lucide-react";
import { AuthShell } from "@/components/layout/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorMessage } from "@/components/ui/error-message";
import { signInAction } from "@/lib/auth/actions";

export default function LoginPage({
  searchParams,
}: {
  searchParams?: {
    error?: string;
    next?: string;
  };
}) {
  return (
    <AuthShell title="Entrar" subtitle="Entre para cravar seus palpites.">
      <form action={signInAction} className="grid gap-4">
        {searchParams?.error ? (
          <ErrorMessage message={decodeURIComponent(searchParams.error)} />
        ) : null}
        <input type="hidden" name="next" value={searchParams?.next || "/app"} />
        <Input label="E-mail" name="email" type="email" required autoComplete="email" />
        <Input
          label="Senha"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
        <Button type="submit">
          <LogIn className="h-4 w-4" />
          Entrar
        </Button>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link className="font-semibold text-brand-green" href="/cadastro">
          Criar conta
        </Link>
        <Link className="font-semibold text-brand-muted" href="/recuperar-senha">
          Recuperar senha
        </Link>
      </div>
    </AuthShell>
  );
}
