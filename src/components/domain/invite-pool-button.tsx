"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Link2, Share2, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-state";
import { copyToClipboard } from "@/lib/browser/copy-to-clipboard";

type BusyAction = "code" | "link" | "share";

export function InvitePoolButton({
  poolName,
  inviteCode,
}: {
  poolName: string;
  inviteCode: string;
}) {
  const [open, setOpen] = useState(false);
  const [inviteUrl, setInviteUrl] = useState("");
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [busyAction, setBusyAction] = useState<BusyAction | null>(null);

  useEffect(() => {
    setInviteUrl(
      `${window.location.origin}/app/boloes/entrar?auto=1&codigo=${encodeURIComponent(
        inviteCode,
      )}`,
    );
  }, [inviteCode]);

  function markCopied(kind: "code" | "link") {
    setCopied(kind);
    window.setTimeout(() => setCopied(null), 1600);
  }

  async function copyText(value: string, kind: "code" | "link") {
    setBusyAction(kind);

    try {
      const copiedToClipboard = await copyToClipboard(value);

      if (copiedToClipboard) {
        markCopied(kind);
      }
    } finally {
      setBusyAction(null);
    }
  }

  async function shareInvite() {
    if (!inviteUrl && !inviteCode) return;

    setBusyAction("share");

    try {
      if (navigator.share && inviteUrl) {
        try {
          await navigator.share({
            title: `Convite para ${poolName}`,
            text: `Entre no bolão ${poolName} no Cravô.`,
            url: inviteUrl,
          });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
        }
      }

      const kind = inviteUrl ? "link" : "code";
      const copiedToClipboard = await copyToClipboard(inviteUrl || inviteCode);

      if (copiedToClipboard) {
        markCopied(kind);
      }
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <>
      <Button type="button" size="sm" variant="secondary" onClick={() => setOpen(true)}>
        <UserPlus className="h-4 w-4" />
        Convidar
      </Button>

      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border border-brand-border bg-white p-4 shadow-soft dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-brand-navy">
                  Convidar para o bolão
                </h2>
                <p className="mt-1 text-sm text-brand-muted">
                  Envie o código ou compartilhe o link direto.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                title="Fechar"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-4 grid gap-3">
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950/60">
                <p className="text-xs font-semibold uppercase text-brand-muted">
                  Código do bolão
                </p>
                <p className="mt-1 font-display text-xl font-bold tracking-wide text-brand-navy">
                  {inviteCode}
                </p>
              </div>

              <div className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-950/60">
                <p className="text-xs font-semibold uppercase text-brand-muted">
                  Link de convite
                </p>
                <p className="mt-1 truncate text-sm font-medium text-brand-navy">
                  {inviteUrl}
                </p>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => copyText(inviteCode, "code")}
                  disabled={busyAction !== null}
                  aria-busy={busyAction === "code"}
                >
                  {busyAction === "code" ? (
                    <LoadingIcon className="h-4 w-4" />
                  ) : copied === "code" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {busyAction === "code" ? "Copiando" : "Código"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => copyText(inviteUrl, "link")}
                  disabled={!inviteUrl || busyAction !== null}
                  aria-busy={busyAction === "link"}
                >
                  {busyAction === "link" ? (
                    <LoadingIcon className="h-4 w-4" />
                  ) : copied === "link" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Link2 className="h-4 w-4" />
                  )}
                  {busyAction === "link" ? "Copiando" : "Link"}
                </Button>
                <Button
                  type="button"
                  onClick={shareInvite}
                  disabled={!inviteUrl || busyAction !== null}
                  aria-busy={busyAction === "share"}
                >
                  {busyAction === "share" ? (
                    <LoadingIcon className="h-4 w-4" />
                  ) : (
                    <Share2 className="h-4 w-4" />
                  )}
                  {busyAction === "share" ? "Compartilhando" : "Compartilhar"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
