import { notFound } from "next/navigation";
import { EyeOff, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MatchCard } from "@/components/domain/match-card";
import { PredictionForm } from "@/components/domain/prediction-form";
import { PredictionResultBadge, StatusBadge } from "@/components/ui/status-badge";
import { UserAvatar } from "@/components/ui/user-avatar";
import { getCurrentProfile, getFixtureDetailData } from "@/lib/data/app-data";
import { hasSupabaseEnv } from "@/lib/env";

export default async function FixtureDetailPage({
  params,
}: {
  params: {
    id: string;
    fixtureId: string;
  };
}) {
  const [data, profile] = await Promise.all([
    getFixtureDetailData(params.id, params.fixtureId),
    getCurrentProfile(),
  ]);
  if (!data) notFound();

  const myPrediction = data.visiblePredictions.find(
    (prediction: any) => prediction.user_id === profile.id,
  );
  const fixture = {
    ...data.fixture,
    my_prediction: myPrediction
      ? {
          home_score_prediction: myPrediction.home_score_prediction,
          away_score_prediction: myPrediction.away_score_prediction,
          points: myPrediction.points,
          result_type: myPrediction.result_type,
        }
      : null,
  };
  const locked = new Date(data.fixture.starts_at) <= new Date();
  const demoMode = !hasSupabaseEnv();

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-brand-navy">
          Detalhes do jogo
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Está cravado quando o palpite é salvo antes do início.
        </p>
      </div>

      <MatchCard fixture={fixture} poolId={params.id} />

      <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(320px,420px)_minmax(0,1fr)]">
        <Card className="min-w-0 self-start">
          <CardHeader>
            <CardTitle>Meu palpite</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {locked ? (
              <StatusBadge variant="locked">
                <Lock className="mr-1 h-3.5 w-3.5" />
                Palpite bloqueado
              </StatusBadge>
            ) : null}
            <PredictionForm
              poolId={params.id}
              fixtureId={params.fixtureId}
              initialHomeScore={myPrediction?.home_score_prediction}
              initialAwayScore={myPrediction?.away_score_prediction}
              disabled={locked}
              demoMode={demoMode}
            />
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Palpites liberados</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {!fixture.other_predictions_visible && !locked ? (
              <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-4 text-sm text-brand-muted dark:bg-slate-950/50">
                <EyeOff className="h-5 w-5 text-brand-green" />
                Os palpites dos outros participantes ficarão disponíveis somente após o início da partida.
              </div>
            ) : null}

            {data.visiblePredictions.map((prediction: any) => (
              <div
                key={prediction.prediction_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand-border p-3"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={prediction.user_name}
                    src={prediction.avatar_url}
                  />
                  <div>
                    <p className="font-semibold text-brand-navy">
                      {prediction.user_name}
                    </p>
                    <p className="text-sm text-brand-muted">
                      {prediction.home_score_prediction} x {prediction.away_score_prediction}
                    </p>
                  </div>
                </div>
                <PredictionResultBadge resultType={prediction.result_type} />
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
