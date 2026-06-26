import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "green",
  helperText,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "green" | "yellow" | "navy";
  helperText?: string;
}) {
  const tones = {
    green: "bg-green-100 text-green-700",
    yellow: "bg-yellow-100 text-yellow-700",
    navy: "bg-slate-100 text-brand-navy",
  };

  return (
    <div className="rounded-lg border border-brand-border bg-white/95 p-4 shadow-soft backdrop-blur dark:bg-slate-900/90">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase text-brand-muted">{label}</p>
          <p className="mt-1 font-display text-2xl font-semibold text-brand-navy">
            {value}
          </p>
          {helperText ? (
            <p className="mt-1 max-w-40 truncate text-xs font-medium text-brand-muted">
              {helperText}
            </p>
          ) : null}
        </div>
        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}
