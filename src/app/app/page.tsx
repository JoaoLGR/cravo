import Link from "next/link";
import { CalendarClock, Target, Trophy, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { MatchCard } from "@/components/domain/match-card";
import { PoolCard } from "@/components/domain/pool-card";
import { RankingTable } from "@/components/domain/ranking-table";
import { StatCard } from "@/components/domain/stat-card";
import { getDashboardData } from "@/lib/data/app-data";

export default async function AppDashboardPage() {
  const data = await getDashboardData();
  const firstPoolId = data.activePools[0]?.id || "demo-pool";
  const totalPendingPredictions = data.activePools.reduce(
    (total: number, pool: any) => total + (pool.pendingPredictionsCount || 0),
    0,
  );
  const bestPositionPool = data.activePools
    .filter((pool: any) => pool.myPosition)
    .sort((first: any, second: any) => first.myPosition - second.myPosition)[0];

  return (
    <div className="grid gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-brand-green">Cravô</p>
          <h1 className="font-display text-2xl font-bold text-brand-navy md:text-3xl">
            Seus bolões
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Quem crava mais, sobe no ranking.
          </p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/app/boloes/entrar">
            <Users className="h-4 w-4" />
            Entrar
          </Link>
        </Button>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Bolões ativos"
          value={data.activePools.length}
          icon={Users}
          tone="green"
        />
        <StatCard
          label="Palpites pendentes"
          value={totalPendingPredictions}
          icon={Target}
          tone="yellow"
        />
        <StatCard
          label="Melhor posição"
          value={bestPositionPool ? `${bestPositionPool.myPosition}º` : "--"}
          helperText={bestPositionPool?.name}
          icon={Trophy}
          tone="navy"
        />
      </section>

      <section className="grid items-start gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="grid gap-3">
          {data.activePools.length ? (
            data.activePools.map((pool: any) => <PoolCard key={pool.id} pool={pool} />)
          ) : (
            <EmptyState
              title="Você ainda não entrou em nenhum bolão"
              description="Crie um bolão ou entre usando um código de convite."
              action={{ label: "Criar bolão", href: "/app/boloes/novo" }}
            />
          )}
        </div>
        <div className="grid gap-3 self-start">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-brand-green" />
            <h2 className="font-display text-lg font-semibold text-brand-navy">
              Jogos em destaque
            </h2>
          </div>
          {data.nextFixtures.length ? (
            data.nextFixtures.map((fixture: any) => (
              <MatchCard
                key={`${fixture.pool_id || firstPoolId}-${fixture.id}`}
                fixture={fixture}
                poolId={fixture.pool_id || firstPoolId}
              />
            ))
          ) : (
            <p className="rounded-lg border border-brand-border bg-white/90 p-4 text-sm text-brand-muted shadow-soft dark:bg-slate-900/80">
              Nenhum jogo sincronizado ainda.
            </p>
          )}
        </div>
      </section>

      {data.rankingPreview.length ? (
        <section className="grid gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-brand-navy">
              Ranking resumido
            </h2>
            <p className="text-sm text-brand-muted">A disputa está pegando fogo.</p>
          </div>
          <RankingTable rows={data.rankingPreview} />
        </section>
      ) : null}
    </div>
  );
}
