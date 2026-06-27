"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { LoadingIcon } from "@/components/ui/loading-state";
import { StatusBadge } from "@/components/ui/status-badge";

export function PredictionForm({
  poolId,
  fixtureId,
  initialHomeScore,
  initialAwayScore,
  disabled,
  demoMode,
}: {
  poolId: string;
  fixtureId: string;
  initialHomeScore?: number | null;
  initialAwayScore?: number | null;
  disabled?: boolean;
  demoMode?: boolean;
}) {
  const router = useRouter();
  const [homeScore, setHomeScore] = useState(initialHomeScore ?? 0);
  const [awayScore, setAwayScore] = useState(initialAwayScore ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function submitPrediction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (demoMode) {
      setSaved(true);
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(
        `/api/pools/${poolId}/fixtures/${fixtureId}/predictions`,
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

      setSaved(true);
      router.refresh();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={submitPrediction} className="grid gap-4">
      {error ? <ErrorMessage message={error} /> : null}
      {saved ? (
        <StatusBadge variant="success">
          <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
          Palpite salvo
        </StatusBadge>
      ) : null}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-3">
        <label className="grid min-w-0 gap-2 text-sm font-semibold text-brand-navy">
          Mandante
          <input
            type="number"
            min={0}
            value={homeScore}
            onChange={(event) => setHomeScore(Number(event.target.value))}
            disabled={disabled || isSaving}
            className="h-12 w-full min-w-0 rounded-lg border border-brand-border bg-white px-3 text-center font-display text-xl font-bold text-brand-navy outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 dark:bg-slate-950/70 dark:focus:ring-green-900/40"
          />
        </label>
        <span className="pb-3 font-display text-lg font-bold text-brand-muted">x</span>
        <label className="grid min-w-0 gap-2 text-sm font-semibold text-brand-navy">
          Visitante
          <input
            type="number"
            min={0}
            value={awayScore}
            onChange={(event) => setAwayScore(Number(event.target.value))}
            disabled={disabled || isSaving}
            className="h-12 w-full min-w-0 rounded-lg border border-brand-border bg-white px-3 text-center font-display text-xl font-bold text-brand-navy outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 dark:bg-slate-950/70 dark:focus:ring-green-900/40"
          />
        </label>
      </div>
      <Button
        disabled={disabled || isSaving}
        type="submit"
        className="w-full"
        aria-busy={isSaving}
      >
        {isSaving ? (
          <LoadingIcon className="h-4 w-4" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        {isSaving ? "Salvando" : "Salvar palpite"}
      </Button>
    </form>
  );
}
