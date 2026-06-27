"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Clock, Edit3, Eye, Landmark, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingIcon } from "@/components/ui/loading-state";
import {
  FixtureStatusBadge,
  PredictionResultBadge,
  StatusBadge,
} from "@/components/ui/status-badge";
import { TeamBadge } from "@/components/domain/team-badge";
import { cn, formatDateTime } from "@/lib/utils";

function PredictionStatus({
  fixture,
  prediction,
}: {
  fixture: any;
  prediction: any;
}) {
  if (prediction) {
    return (
      <StatusBadge variant="success">
        Palpite {prediction.home_score_prediction} x{" "}
        {prediction.away_score_prediction}
      </StatusBadge>
    );
  }

  if (new Date(fixture.starts_at) <= new Date()) {
    return <StatusBadge variant="locked">Bloqueado</StatusBadge>;
  }

  return <StatusBadge variant="pending">Pendente</StatusBadge>;
}

export function MatchCard({
  fixture,
  poolId,
}: {
  fixture: any;
  poolId: string;
}) {
  const router = useRouter();
  const homeTeam = fixture.home_team;
  const awayTeam = fixture.away_team;
  const locked = new Date(fixture.starts_at) <= new Date();
  const canPredict = fixture.status === "scheduled" && !locked;
  const [prediction, setPrediction] = useState(fixture.my_prediction || null);
  const [homeScore, setHomeScore] = useState(
    fixture.my_prediction?.home_score_prediction ?? 0,
  );
  const [awayScore, setAwayScore] = useState(
    fixture.my_prediction?.away_score_prediction ?? 0,
  );
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setPrediction(fixture.my_prediction || null);
    setHomeScore(fixture.my_prediction?.home_score_prediction ?? 0);
    setAwayScore(fixture.my_prediction?.away_score_prediction ?? 0);
  }, [
    fixture.id,
    fixture.my_prediction,
    fixture.my_prediction?.home_score_prediction,
    fixture.my_prediction?.away_score_prediction,
  ]);

  const hasFinalScore =
    fixture.home_score !== null && fixture.away_score !== null;
  const scoreText = hasFinalScore
    ? `${fixture.home_score} x ${fixture.away_score}`
    : prediction
      ? `${prediction.home_score_prediction} x ${prediction.away_score_prediction}`
      : "x";

  async function savePrediction() {
    setError(null);

    if (poolId === "demo-pool") {
      setPrediction({
        home_score_prediction: homeScore,
        away_score_prediction: awayScore,
        result_type: null,
      });
      setIsEditing(false);
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(
        `/api/pools/${poolId}/fixtures/${fixture.id}/predictions`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            homeScore,
            awayScore,
          }),
        },
      );
      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error || "Não foi possível salvar o palpite.");
        return;
      }

      setPrediction(payload.prediction);
      setIsEditing(false);
      router.refresh();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card
      className={cn(
        "min-w-0 max-w-full overflow-hidden transition duration-150",
        isEditing ? "border-brand-green ring-2 ring-green-100 dark:ring-green-900/40" : null,
      )}
    >
      <CardContent>
        <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <FixtureStatusBadge status={fixture.status} />
            <PredictionStatus fixture={fixture} prediction={prediction} />
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand-muted">
            <Clock className="h-4 w-4" />
            {formatDateTime(fixture.starts_at)}
          </span>
        </div>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3">
          <div className="min-w-0 text-center">
            <TeamBadge
              name={homeTeam?.name || "Mandante"}
              src={homeTeam?.badge_url}
              className="mx-auto h-11 w-11"
            />
            <p className="mt-2 truncate text-sm font-semibold text-brand-navy">
              {homeTeam?.short_name || homeTeam?.name || "Mandante"}
            </p>
          </div>
          {isEditing ? (
            <div className="grid grid-cols-[44px_auto_44px] items-center gap-1.5 rounded-lg bg-slate-50 px-1.5 py-2 text-center dark:bg-slate-950/60 sm:grid-cols-[52px_auto_52px] sm:gap-2 sm:px-2">
              <input
                aria-label={`Palpite do ${homeTeam?.short_name || homeTeam?.name || "mandante"}`}
                type="number"
                inputMode="numeric"
                min={0}
                value={homeScore}
                onChange={(event) => setHomeScore(Number(event.target.value))}
                disabled={isSaving}
                className="h-11 w-full rounded-lg border border-brand-green bg-white text-center font-display text-xl font-bold text-brand-navy outline-none focus:ring-2 focus:ring-green-100 dark:bg-slate-900 dark:focus:ring-green-900/40 sm:h-12 sm:text-2xl"
              />
              <span className="font-display text-lg font-bold text-brand-navy">x</span>
              <input
                aria-label={`Palpite do ${awayTeam?.short_name || awayTeam?.name || "visitante"}`}
                type="number"
                inputMode="numeric"
                min={0}
                value={awayScore}
                onChange={(event) => setAwayScore(Number(event.target.value))}
                disabled={isSaving}
                className="h-11 w-full rounded-lg border border-brand-border bg-white text-center font-display text-xl font-bold text-brand-navy outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 dark:bg-slate-900 dark:focus:ring-green-900/40 sm:h-12 sm:text-2xl"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => (canPredict ? setIsEditing(true) : undefined)}
              disabled={!canPredict}
              className={cn(
                "min-w-14 rounded-lg bg-slate-50 px-3 py-3 text-center font-display text-xl font-bold text-brand-navy transition dark:bg-slate-950/60 sm:px-4 sm:text-2xl",
                canPredict ? "hover:bg-green-50 hover:text-brand-green" : null,
              )}
            >
              {scoreText}
            </button>
          )}
          <div className="min-w-0 text-center">
            <TeamBadge
              name={awayTeam?.name || "Visitante"}
              src={awayTeam?.badge_url}
              className="mx-auto h-11 w-11"
            />
            <p className="mt-2 truncate text-sm font-semibold text-brand-navy">
              {awayTeam?.short_name || awayTeam?.name || "Visitante"}
            </p>
          </div>
        </div>

        <div className="mt-4 border-t border-brand-border pt-4">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <div className="min-w-0 flex-1 text-sm text-brand-muted">
              <p className="flex min-w-0 items-center gap-1.5">
                <Landmark className="h-4 w-4 shrink-0 text-brand-green" />
                <span className="truncate">
                  {fixture.venue_name || "Local a confirmar"}
                </span>
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              {prediction?.result_type ? (
                <PredictionResultBadge resultType={prediction.result_type} />
              ) : null}
              {canPredict ? (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => (isEditing ? savePrediction() : setIsEditing(true))}
                  disabled={isSaving}
                  aria-busy={isSaving}
                >
                  {isSaving ? (
                    <LoadingIcon className="h-4 w-4" />
                  ) : isEditing ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Edit3 className="h-4 w-4" />
                  )}
                  {isSaving ? "Salvando" : isEditing ? "Confirmar" : prediction ? "Editar" : "Palpitar"}
                </Button>
              ) : (
                <Button asChild variant="secondary" size="sm">
                  <Link href={`/app/boloes/${poolId}/jogos/${fixture.id}`}>
                    {fixture.other_predictions_visible ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    Detalhes
                  </Link>
                </Button>
              )}
            </div>
          </div>
          {error ? (
            <p className="mt-2 text-xs font-semibold text-red-600">{error}</p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
