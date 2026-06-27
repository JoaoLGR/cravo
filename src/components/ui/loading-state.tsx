import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingIcon({ className }: { className?: string }) {
  return (
    <Loader2
      aria-hidden="true"
      className={cn("h-4 w-4 animate-spin text-current", className)}
    />
  );
}

export function LoadingState({ label = "Carregando" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-lg border border-brand-border bg-white/90 p-4 text-sm font-semibold text-brand-navy shadow-soft dark:bg-slate-900/85"
    >
      <span className="grid h-9 w-9 place-items-center rounded-full bg-green-50 text-brand-green dark:bg-green-950/40">
        <LoadingIcon className="h-5 w-5" />
      </span>
      <span>{label}</span>
    </div>
  );
}
