import { CircleDot, Medal, Trophy } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import type { RankingRow } from "@/types/domain";

function RankMarker({ position }: { position: number }) {
  if (position === 1) {
    return (
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-yellow-100 text-yellow-700">
        <Trophy className="h-4 w-4" />
      </span>
    );
  }

  if (position === 2) {
    return (
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-slate-700">
        <Medal className="h-4 w-4" />
      </span>
    );
  }

  if (position === 3) {
    return (
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <Medal className="h-4 w-4" />
      </span>
    );
  }

  return (
    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-green-50 text-brand-green">
      <CircleDot className="h-4 w-4" />
    </span>
  );
}

export function RankingTable({ rows }: { rows: RankingRow[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-brand-border bg-white/95 shadow-soft backdrop-blur dark:bg-slate-900/90">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-brand-muted dark:bg-slate-950/60">
            <tr>
              <th className="px-4 py-3">Posição</th>
              <th className="px-4 py-3">Participante</th>
              <th className="px-4 py-3">Pontos</th>
              <th className="px-4 py-3">Exatos</th>
              <th className="px-4 py-3">Resultados</th>
              <th className="px-4 py-3">Palpites</th>
              <th className="px-4 py-3">Aproveitamento</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {rows.map((row) => (
              <tr key={row.user_id} className="text-brand-text">
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-2 font-bold text-brand-navy">
                    <RankMarker position={row.position} />
                    {row.position}º
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={row.user_name} src={row.avatar_url} />
                    <span className="font-semibold text-brand-navy">{row.user_name}</span>
                    {row.position === 1 ? (
                      <StatusBadge variant="champion">Líder</StatusBadge>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3 font-display text-lg font-bold text-brand-green">
                  {row.total_points}
                </td>
                <td className="px-4 py-3">{row.exact_scores}</td>
                <td className="px-4 py-3">{row.correct_outcomes}</td>
                <td className="px-4 py-3">{row.predictions_count}</td>
                <td className="px-4 py-3">{row.percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-brand-border md:hidden">
        {rows.map((row) => (
          <div key={row.user_id} className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <RankMarker position={row.position} />
                <UserAvatar name={row.user_name} src={row.avatar_url} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-brand-navy">{row.user_name}</p>
                  <p className="text-xs text-brand-muted">{row.position}º lugar</p>
                </div>
              </div>
              <p className="font-display text-2xl font-bold text-brand-green">
                {row.total_points}
              </p>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs text-brand-muted">
              <span className="rounded-lg bg-slate-50 p-2 dark:bg-slate-950/50">
                <strong className="block text-brand-navy">{row.exact_scores}</strong>
                Exatos
              </span>
              <span className="rounded-lg bg-slate-50 p-2 dark:bg-slate-950/50">
                <strong className="block text-brand-navy">{row.correct_outcomes}</strong>
                Result.
              </span>
              <span className="rounded-lg bg-slate-50 p-2 dark:bg-slate-950/50">
                <strong className="block text-brand-navy">{row.percentage}%</strong>
                Aproveit.
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
