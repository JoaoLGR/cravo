import { CalendarDays, Mail, ShieldCheck, Trophy, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InviteAppButton } from "@/components/domain/invite-app-button";
import { StatCard } from "@/components/domain/stat-card";
import { UserAvatar } from "@/components/ui/user-avatar";
import { getDashboardData } from "@/lib/data/app-data";

export default async function ProfilePage() {
  const data = await getDashboardData();
  const totalPendingPredictions = data.activePools.reduce(
    (total: number, pool: any) => total + (pool.pendingPredictionsCount || 0),
    0,
  );

  return (
    <div className="grid gap-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <UserAvatar
            name={data.profile.name}
            src={data.profile.avatar_url}
            className="h-16 w-16 text-lg"
          />
          <div>
            <h1 className="font-display text-2xl font-bold text-brand-navy">
              Perfil
            </h1>
            <p className="text-sm text-brand-muted">{data.profile.name}</p>
          </div>
        </div>
        <InviteAppButton />
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Bolões ativos" value={data.activePools.length} icon={Users} />
        <StatCard
          label="Palpites pendentes"
          value={totalPendingPredictions}
          icon={CalendarDays}
          tone="yellow"
        />
        <StatCard
          label="Finalizados"
          value={data.finishedPools.length}
          icon={Trophy}
          tone="navy"
        />
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-green" />
            Dados da conta
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm">
          <div className="flex min-w-0 items-center gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-950/50">
            <Mail className="h-4 w-4 shrink-0 text-brand-green" />
            <span className="truncate font-medium text-brand-navy">
              {data.profile.email}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
