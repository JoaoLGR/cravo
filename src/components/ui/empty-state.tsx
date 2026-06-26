import Link from "next/link";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
  };
}) {
  return (
    <div className="rounded-lg border border-dashed border-brand-border bg-white/90 p-6 text-center shadow-soft dark:bg-slate-900/80">
      <h2 className="font-display text-lg font-semibold text-brand-navy">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-brand-muted">{description}</p>
      {action ? (
        <Button asChild className="mt-4">
          <Link href={action.href}>{action.label}</Link>
        </Button>
      ) : null}
    </div>
  );
}
