import Image from "next/image";
import Link from "next/link";
import { CircleDot, Medal, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ShareRankingImage } from "@/components/domain/share-ranking-image";
import { UserAvatar } from "@/components/ui/user-avatar";
import { getRankingsIndexData } from "@/lib/data/app-data";
import { formatCompetitionSeasonLabel } from "@/lib/display-names";

function MiniRankMarker({ position }: { position: number }) {
  if (position === 1) {
    return <Trophy className="h-4 w-4 text-yellow-600" />;
  }

  if (position === 2) {
    return <Medal className="h-4 w-4 text-slate-500" />;
  }

  if (position === 3) {
    return <Medal className="h-4 w-4 text-amber-700" />;
  }

  return <CircleDot className="h-4 w-4 text-brand-green" />;
}

export default async function RankingsIndexPage() {
  const data = await getRankingsIndexData();

  return (
    <div className="grid gap-6">
      <section>
        <h1 className="font-display text-2xl font-bold text-brand-navy md:text-3xl">
          Rankings
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Escolha um bolão para ver a disputa completa.
        </p>
      </section>

      {data.pools.length ? (
        <section className="grid items-start gap-4 lg:grid-cols-2">
          {data.pools.map(({ pool, ranking }: any) => (
            <Card key={pool.id}>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <Image
                    src={pool.competition?.badge_url || "/brand/logo-icon-cravo.png"}
                    alt={formatCompetitionSeasonLabel(pool.competition, pool.season)}
                    width={48}
                    height={48}
                    className="h-12 w-12 shrink-0 object-contain"
                  />
                  <div className="min-w-0">
                    <CardTitle className="truncate">{pool.name}</CardTitle>
                    <p className="mt-1 truncate text-sm text-brand-muted">
                      {formatCompetitionSeasonLabel(pool.competition, pool.season)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <ShareRankingImage poolName={pool.name} rows={ranking} />
                  <Button asChild size="sm">
                    <Link href={`/app/boloes/${pool.id}/ranking`}>
                      <Trophy className="h-4 w-4" />
                      Abrir
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3">
                {ranking.slice(0, 3).map((row: any) => (
                  <div
                    key={row.user_id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 p-3 dark:bg-slate-950/50"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex w-10 items-center gap-1 text-sm font-bold text-brand-navy">
                        <MiniRankMarker position={row.position} />
                        {row.position}º
                      </span>
                      <UserAvatar name={row.user_name} src={row.avatar_url} />
                      <span className="truncate font-semibold text-brand-navy">
                        {row.user_name}
                      </span>
                    </div>
                    <span className="font-display text-xl font-bold text-brand-green">
                      {row.total_points}
                    </span>
                  </div>
                ))}
                {!ranking.length ? (
                  <p className="text-sm text-brand-muted">
                    O ranking aparece quando houver participantes no bolão.
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </section>
      ) : (
        <EmptyState
          title="Nenhum ranking disponível"
          description="Entre em um bolão para acompanhar a classificação."
          action={{ label: "Entrar por código", href: "/app/boloes/entrar" }}
        />
      )}
    </div>
  );
}
