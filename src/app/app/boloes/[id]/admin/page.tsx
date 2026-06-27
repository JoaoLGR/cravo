import Link from "next/link";
import { notFound } from "next/navigation";
import { RefreshCw, Trophy, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  finalizePoolAction,
  removePoolMemberAction,
  syncRoundAction,
} from "@/lib/pools/actions";
import { formatDateTime } from "@/lib/utils";
import { getPoolData } from "@/lib/data/app-data";

export default async function PoolAdminPage({
  params,
  searchParams,
}: {
  params: {
    id: string;
  };
  searchParams?: {
    error?: string;
    message?: string;
  };
}) {
  const data = await getPoolData(params.id);
  if (!data) notFound();

  if (!data.pool.currentUserIsAdmin) {
    return (
      <div className="grid gap-4">
        <section>
          <h1 className="font-display text-2xl font-bold text-brand-navy">
            Acesso restrito
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Apenas o admin do bolão pode sincronizar jogos, finalizar a disputa ou remover participantes.
          </p>
        </section>
        <Card>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-brand-muted">
              Você pode continuar vendo jogos, ranking e regras do bolão.
            </p>
            <Button asChild variant="secondary">
              <Link href={`/app/boloes/${params.id}`}>Voltar ao bolão</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <section>
        <h1 className="font-display text-2xl font-bold text-brand-navy">
          Admin do bolão
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Sincronize rodadas, acompanhe status e finalize quando a disputa acabar.
        </p>
      </section>

      {searchParams?.error ? (
        <ErrorMessage message={decodeURIComponent(searchParams.error)} />
      ) : null}

      {searchParams?.message === "synced" ? (
        <StatusBadge variant="success">Rodada sincronizada</StatusBadge>
      ) : null}
      {searchParams?.message === "demo" ? (
        <StatusBadge variant="locked">Configure o Supabase para sincronizar</StatusBadge>
      ) : null}
      {searchParams?.message === "member-removed" ? (
        <StatusBadge variant="success">Participante removido</StatusBadge>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-brand-green" />
              Sincronizar rodada
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form action={syncRoundAction} className="grid gap-4">
              <input type="hidden" name="poolId" value={params.id} />
              <Input label="Rodada" name="round" defaultValue="18" required />
              <label className="flex items-center gap-2 text-sm font-semibold text-brand-navy">
                <input
                  type="checkbox"
                  name="force"
                  className="h-4 w-4 rounded border-brand-border text-brand-green"
                />
                Forçar sincronização
              </label>
              <SubmitButton icon="refreshCw" pendingLabel="Sincronizando">
                Sincronizar
              </SubmitButton>
            </form>
            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-brand-muted">
              Última atualização:{" "}
              {data.syncLog?.last_success_at
                ? formatDateTime(data.syncLog.last_success_at)
                : "sem registro"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-brand-yellow" />
              Finalização
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="rounded-lg bg-slate-50 p-3 text-sm text-brand-muted">
              Ao finalizar, novos palpites e entradas no bolão são bloqueados.
            </div>
            <form action={finalizePoolAction}>
              <input type="hidden" name="poolId" value={params.id} />
              <ConfirmSubmitButton
                buttonLabel="Finalizar bolão"
                title="Finalizar este bolão?"
                description="Novos palpites e novas entradas serão bloqueados. Essa ação deve ser feita apenas quando a disputa realmente acabou."
                confirmLabel="Sim, finalizar"
                pendingLabel="Finalizando"
                icon="shieldAlert"
                variant="destructive"
              />
            </form>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserMinus className="h-5 w-5 text-brand-green" />
            Participantes
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {data.members.map((member: any) => (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-brand-border p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar name={member.name} src={member.avatar_url} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-brand-navy">{member.name}</p>
                  <p className="text-xs text-brand-muted">
                    {member.role === "admin" ? "Admin" : "Participante"}
                  </p>
                </div>
              </div>
              {member.role === "admin" ? (
                <Button variant="secondary" size="sm" disabled>
                  Remover
                </Button>
              ) : (
                <form action={removePoolMemberAction}>
                  <input type="hidden" name="poolId" value={params.id} />
                  <input type="hidden" name="userId" value={member.id} />
                  <ConfirmSubmitButton
                    buttonLabel="Remover"
                    title="Remover participante?"
                    description={`Você vai remover ${member.name} deste bolão. A pessoa não poderá mais palpitar enquanto estiver removida.`}
                    confirmLabel="Sim, remover"
                    pendingLabel="Removendo"
                    icon="userMinus"
                    variant="secondary"
                    confirmVariant="destructive"
                    size="sm"
                  />
                </form>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
