import type { FixtureStatus, ResultType } from "@/types/domain";
import { cn } from "@/lib/utils";

const fixtureLabels: Record<FixtureStatus, string> = {
  scheduled: "Aberto",
  live: "Ao vivo",
  finished: "Encerrado",
  postponed: "Adiado",
  cancelled: "Cancelado",
};

const resultLabels: Record<ResultType, string> = {
  exact_score: "Placar exato",
  correct_outcome: "Resultado correto",
  wrong: "Não foi dessa vez",
};

const variants = {
  pending: "bg-yellow-100 text-yellow-800",
  success: "bg-green-100 text-green-800",
  locked: "bg-slate-200 text-slate-700",
  finished: "bg-blue-100 text-blue-800",
  error: "bg-red-100 text-red-800",
  champion: "bg-brand-yellow text-brand-navy",
};

export function StatusBadge({
  children,
  variant = "locked",
  className,
}: {
  children: React.ReactNode;
  variant?: keyof typeof variants;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function FixtureStatusBadge({ status }: { status: FixtureStatus }) {
  const variant =
    status === "scheduled"
      ? "pending"
      : status === "finished"
        ? "finished"
        : status === "live"
          ? "success"
          : "locked";

  return <StatusBadge variant={variant}>{fixtureLabels[status]}</StatusBadge>;
}

export function PredictionResultBadge({
  resultType,
}: {
  resultType: ResultType | null;
}) {
  if (!resultType) return <StatusBadge>Sem pontuação</StatusBadge>;

  const variant = resultType === "wrong" ? "error" : "success";

  return <StatusBadge variant={variant}>{resultLabels[resultType]}</StatusBadge>;
}
