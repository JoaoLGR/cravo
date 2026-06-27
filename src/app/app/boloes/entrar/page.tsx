import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AutoJoinPool } from "@/components/domain/auto-join-pool";
import { ErrorMessage } from "@/components/ui/error-message";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { joinPoolAction } from "@/lib/pools/actions";

export default function JoinPoolPage({
  searchParams,
}: {
  searchParams?: {
    auto?: string;
    codigo?: string;
    error?: string;
  };
}) {
  return (
    <div className="mx-auto grid max-w-xl gap-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-brand-navy">
          Entrar em bolão
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          O bolão da firma, dos amigos e da rodada.
        </p>
      </div>

      <AutoJoinPool
        inviteCode={searchParams?.codigo}
        enabled={searchParams?.auto === "1"}
      />

      <Card>
        <CardHeader>
          <CardTitle>Código de convite</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={joinPoolAction} className="grid gap-4">
            {searchParams?.error ? (
              <ErrorMessage message={decodeURIComponent(searchParams.error)} />
            ) : null}
            <Input
              label="Código"
              name="inviteCode"
              required
              placeholder="BRFIRMA26"
              defaultValue={searchParams?.codigo || ""}
              className="uppercase"
            />
            <SubmitButton icon="userPlus" pendingLabel="Entrando no bolão">
              Entrar no bolão
            </SubmitButton>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
