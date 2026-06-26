export function LoadingState({ label = "Carregando" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-brand-border bg-white p-4 text-sm text-brand-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-border border-t-brand-green" />
      {label}
    </div>
  );
}
