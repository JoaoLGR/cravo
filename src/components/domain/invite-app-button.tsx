"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-state";
import { copyToClipboard } from "@/lib/browser/copy-to-clipboard";

export function InviteAppButton() {
  const [copied, setCopied] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  async function invite() {
    if (isSharing) return;

    setIsSharing(true);
    const url = `${window.location.origin}/cadastro`;

    try {
      if (navigator.share) {
        try {
          await navigator.share({
            title: "Cravô",
            text: "Crie sua conta no Cravô para participar dos bolões.",
            url,
          });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
        }
      }

      const copiedToClipboard = await copyToClipboard(url);

      if (copiedToClipboard) {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <Button
      type="button"
      onClick={invite}
      variant="secondary"
      disabled={isSharing}
      aria-busy={isSharing}
    >
      {isSharing ? (
        <LoadingIcon className="h-4 w-4" />
      ) : copied ? (
        <Check className="h-4 w-4" />
      ) : (
        <Share2 className="h-4 w-4" />
      )}
      {isSharing ? "Preparando convite" : copied ? "Link copiado" : "Convidar pessoas"}
    </Button>
  );
}
