import { notFound } from "next/navigation";
import { Medal, Trophy } from "lucide-react";
import { PoolHeader } from "@/components/domain/pool-header";
import { RankingTable } from "@/components/domain/ranking-table";
import { ShareRankingImage } from "@/components/domain/share-ranking-image";
import { StatCard } from "@/components/domain/stat-card";
import { getPoolData } from "@/lib/data/app-data";

export default async function PoolRankingPage({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const data = await getPoolData(params.id);
  if (!data) notFound();

  const leader = data.ranking[0];

  return (
    <div className="grid gap-6">
      <PoolHeader pool={data.pool} />
      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Líder" value={leader?.user_name || "--"} icon={Trophy} />
        <StatCard
          label="Pontos do líder"
          value={leader?.total_points || 0}
          icon={Medal}
          tone="yellow"
        />
        <StatCard
          label="Placares exatos"
          value={leader?.exact_scores || 0}
          icon={Trophy}
          tone="navy"
        />
      </section>
      <section className="grid gap-3">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold text-brand-navy">
              Ranking do bolão
            </h1>
            <p className="mt-1 text-sm text-brand-muted">Quem cravou mais, sobe.</p>
          </div>
          <ShareRankingImage poolName={data.pool.name} rows={data.ranking} />
        </div>
        <RankingTable rows={data.ranking} />
      </section>
    </div>
  );
}
