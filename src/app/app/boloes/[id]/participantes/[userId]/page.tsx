import { notFound } from "next/navigation";
import { CalendarDays, Target } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PredictionResultBadge, StatusBadge } from "@/components/ui/status-badge";
import { TeamBadge } from "@/components/domain/team-badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import { formatDateTime } from "@/lib/utils";
import { getParticipantHistoryData } from "@/lib/data/app-data";

export default async function ParticipantHistoryPage({
  params,
}: {
  params: {
    id: string;
    userId: string;
  };
}) {
  const data = await getParticipantHistoryData(params.id, params.userId);
  if (!data?.pool || !data.member) notFound();

  return (
    <div className="grid gap-6">
      <section className="flex flex-wrap items-center gap-4">
        <UserAvatar
          name={data.member.name}
          src={data.member.avatar_url}
          className="h-14 w-14"
        />
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-navy">
            Histórico de palpites
          </h1>
          <p className="text-sm text-brand-muted">{data.member.name}</p>
        </div>
      </section>

      <section className="grid gap-3">
        {data.fixtures.map((fixture: any) => (
          <Card key={fixture.id}>
            <CardContent>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <TeamBadge name={fixture.home_team?.name || "Casa"} src={fixture.home_team?.badge_url} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-brand-navy">
                      {fixture.event_name}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-brand-muted">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDateTime(fixture.starts_at)}
                    </p>
                  </div>
                </div>
                <TeamBadge name={fixture.away_team?.name || "Fora"} src={fixture.away_team?.badge_url} />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {fixture.my_prediction ? (
                  <>
                    <StatusBadge variant="success">
                      <Target className="mr-1 h-3.5 w-3.5" />
                      {fixture.my_prediction.home_score_prediction} x{" "}
                      {fixture.my_prediction.away_score_prediction}
                    </StatusBadge>
                    <PredictionResultBadge resultType={fixture.my_prediction.result_type} />
                  </>
                ) : (
                  <StatusBadge variant="locked">Palpite oculto até o início</StatusBadge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
