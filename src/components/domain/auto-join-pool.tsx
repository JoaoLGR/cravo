"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ErrorMessage } from "@/components/ui/error-message";
import { LoadingIcon } from "@/components/ui/loading-state";

export function AutoJoinPool({
  inviteCode,
  enabled,
}: {
  inviteCode?: string;
  enabled?: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !inviteCode) return;

    let cancelled = false;

    async function joinPool() {
      const response = await fetch("/api/pools/join", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ inviteCode }),
      });
      const payload = await response.json();

      if (cancelled) return;

      if (!response.ok) {
        setError(payload.error || "Não foi possível entrar no bolão.");
        return;
      }

      router.replace(`/app/boloes/${payload.poolId}/jogos`);
      router.refresh();
    }

    joinPool();

    return () => {
      cancelled = true;
    };
  }, [enabled, inviteCode, router]);

  if (!enabled || !inviteCode) return null;

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-brand-border bg-white/90 p-4 text-sm font-semibold text-brand-navy shadow-soft dark:bg-slate-900/80">
      <LoadingIcon className="h-4 w-4 text-brand-green" />
      Entrando no bolão...
    </div>
  );
}
