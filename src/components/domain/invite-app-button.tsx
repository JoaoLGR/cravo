"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/browser/copy-to-clipboard";

export function InviteAppButton() {
  const [copied, setCopied] = useState(false);

  async function invite() {
    const url = `${window.location.origin}/cadastro`;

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
  }

  return (
    <Button type="button" onClick={invite} variant="secondary">
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {copied ? "Link copiado" : "Convidar pessoas"}
    </Button>
  );
}
