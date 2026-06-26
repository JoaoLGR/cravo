import { notFound } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { MatchCard } from "@/components/domain/match-card";
import { PoolHeader } from "@/components/domain/pool-header";
import { RoundSelector } from "@/components/domain/round-selector";
import { StatusBadge } from "@/components/ui/status-badge";
import { getPoolFixturesData } from "@/lib/data/app-data";

export default async function PoolFixturesPage({
  params,
  searchParams,
}: {
  params: {
    id: string;
  };
  searchParams?: {
    rodada?: string;
  };
}) {
  const data = await getPoolFixturesData(params.id, searchParams?.rodada);
  if (!data) notFound();

  return (
    <div className="grid min-w-0 max-w-full gap-6 overflow-x-hidden">
      <PoolHeader pool={data.pool} />

      <section className="grid min-w-0 max-w-full gap-3 overflow-x-hidden">
        <div className="flex min-w-0 flex-col justify-between gap-3 md:flex-row md:items-end">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-brand-navy">
              Jogos da rodada
            </h1>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-brand-muted">
              Os palpites dos outros participantes serão liberados após o início da partida.
            </p>
          </div>
          <StatusBadge variant="pending" className="self-start">
            <AlertCircle className="mr-1 h-3.5 w-3.5" />
            Palpites pendentes
          </StatusBadge>
        </div>

        <RoundSelector
          rounds={data.rounds}
          currentRound={searchParams?.rodada}
          baseHref={`/app/boloes/${params.id}/jogos`}
        />

        <div className="grid min-w-0 max-w-full gap-3 xl:grid-cols-2">
          {data.fixtures.map((fixture: any) => (
            <MatchCard key={fixture.id} fixture={fixture} poolId={params.id} />
          ))}
        </div>
      </section>
    </div>
  );
}
