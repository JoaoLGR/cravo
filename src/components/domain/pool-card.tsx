import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ChevronRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCompetitionSeasonLabel } from "@/lib/display-names";

export function PoolCard({ pool }: { pool: any }) {
  const competitionLabel = formatCompetitionSeasonLabel(
    pool.competition,
    pool.season,
  );

  return (
    <Card className="self-start overflow-hidden">
      <CardContent className="p-0">
        <div className="grid grid-cols-[84px_1fr] sm:grid-cols-[96px_1fr]">
          <div className="flex items-center justify-center bg-slate-50 p-3 dark:bg-slate-950/50">
            <Image
              src={pool.competition?.badge_url || "/brand/logo-icon-cravo.png"}
              alt={competitionLabel || "Competição"}
              width={56}
              height={56}
              className="h-14 w-14 object-contain sm:h-16 sm:w-16"
            />
          </div>
          <div className="min-w-0 p-3 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-display text-lg font-semibold text-brand-navy">
                    {pool.name}
                  </h2>
                  <StatusBadge
                    variant={pool.status === "finished" ? "finished" : "success"}
                  >
                    {pool.status === "finished" ? "Finalizado" : "Ativo"}
                  </StatusBadge>
                </div>
                <p className="mt-1 text-sm text-brand-muted">{competitionLabel}</p>
              </div>
              <Button asChild variant="ghost" size="icon">
                <Link href={`/app/boloes/${pool.id}/jogos`} title="Abrir bolão">
                  <ChevronRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <div className="flex min-w-0 items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-brand-muted dark:bg-slate-950/50">
                <Users className="h-4 w-4 text-brand-green" />
                {pool.participantsCount ?? "--"} participantes
              </div>
              <div className="flex min-w-0 items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-brand-muted dark:bg-slate-950/50">
                <CalendarDays className="h-4 w-4 text-brand-green" />
                {pool.pendingPredictionsCount ?? "--"} palpites pendentes
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
