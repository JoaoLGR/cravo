import Image from "next/image";
import { CalendarDays, ShieldCheck, Users } from "lucide-react";
import { InvitePoolButton } from "@/components/domain/invite-pool-button";
import { PoolTabs } from "@/components/domain/pool-tabs";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCompetitionName } from "@/lib/display-names";

export function PoolHeader({ pool }: { pool: any }) {
  const competitionName = formatCompetitionName(pool.competition?.name);

  return (
    <section className="min-w-0 max-w-full overflow-hidden rounded-lg bg-brand-navy text-white shadow-soft">
      <div className="grid min-w-0 gap-4 p-4 sm:p-5 md:grid-cols-[1fr_auto] md:items-center">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <StatusBadge variant={pool.status === "finished" ? "finished" : "success"}>
              {pool.status === "finished" ? "Finalizado" : "Ativo"}
            </StatusBadge>
            <InvitePoolButton poolName={pool.name} inviteCode={pool.invite_code} />
          </div>
          <h1 className="truncate font-display text-2xl font-bold md:text-3xl">
            {pool.name}
          </h1>
          <div className="mt-3 grid min-w-0 gap-2 text-sm text-slate-200 sm:flex sm:flex-wrap sm:gap-3">
            <span className="inline-flex min-w-0 items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-yellow" />
              <span className="truncate">{competitionName}</span>
            </span>
            <span className="inline-flex min-w-0 items-center gap-2">
              <CalendarDays className="h-4 w-4 shrink-0 text-brand-yellow" />
              <span className="truncate">{pool.season?.name}</span>
            </span>
            <span className="inline-flex min-w-0 items-center gap-2">
              <Users className="h-4 w-4 shrink-0 text-brand-yellow" />
              <span className="truncate">{pool.participantsCount ?? 0} participantes</span>
            </span>
          </div>
        </div>
        <div className="flex min-w-0 items-center">
          {pool.competition?.badge_url ? (
            <Image
              src={pool.competition.badge_url}
              alt={`Logo da ${competitionName}`}
              width={72}
              height={72}
              className="h-14 w-14 object-contain sm:h-16 sm:w-16"
            />
          ) : (
            <Image
              src="/brand/logo-icon-cravo.png"
              alt="Cravô"
              width={72}
              height={72}
              className="h-14 w-14 rounded-lg bg-white sm:h-16 sm:w-16"
            />
          )}
        </div>
      </div>
      <PoolTabs
        poolId={pool.id}
        currentUserIsAdmin={Boolean(pool.currentUserIsAdmin)}
      />
    </section>
  );
}
