"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Link2, Share2, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/browser/copy-to-clipboard";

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

  useEffect(() => {
    setInviteUrl(
      `${window.location.origin}/app/boloes/entrar?auto=1&codigo=${encodeURIComponent(
        inviteCode,
      )}`,
    );
  }, [inviteCode]);

  async function copyText(value: string, kind: "code" | "link") {
    const copiedToClipboard = await copyToClipboard(value);

    if (copiedToClipboard) {
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1600);
    }
  }

  async function shareInvite() {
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

    await copyText(inviteUrl || inviteCode, inviteUrl ? "link" : "code");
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
                >
                  {copied === "code" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  Código
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => copyText(inviteUrl, "link")}
                  disabled={!inviteUrl}
                >
                  {copied === "link" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Link2 className="h-4 w-4" />
                  )}
                  Link
                </Button>
                <Button type="button" onClick={shareInvite} disabled={!inviteUrl}>
                  <Share2 className="h-4 w-4" />
                  Compartilhar
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
