import Link from "next/link";
import { cn } from "@/lib/utils";

export function RoundSelector({
  rounds,
  currentRound,
  baseHref,
}: {
  rounds: string[];
  currentRound?: string;
  baseHref: string;
}) {
  return (
    <div className="flex max-w-full gap-2 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <Link
        href={baseHref}
        className={cn(
          "inline-flex h-10 items-center whitespace-nowrap rounded-lg border px-3 text-sm font-semibold",
          !currentRound
            ? "border-brand-green bg-green-50 text-brand-green"
            : "border-brand-border bg-white/90 text-brand-muted dark:bg-slate-900/80",
        )}
      >
        Todas
      </Link>
      {rounds.map((round) => (
        <Link
          key={round}
          href={`${baseHref}?rodada=${round}`}
          className={cn(
            "inline-flex h-10 items-center whitespace-nowrap rounded-lg border px-3 text-sm font-semibold",
            currentRound === round
              ? "border-brand-green bg-green-50 text-brand-green"
              : "border-brand-border bg-white/90 text-brand-muted dark:bg-slate-900/80",
          )}
        >
          Rodada {round}
        </Link>
      ))}
    </div>
  );
}
