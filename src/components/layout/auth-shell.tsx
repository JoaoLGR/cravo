import Image from "next/image";
import Link from "next/link";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <section className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link href="/app" className="inline-flex items-center gap-3">
            <Image
              src="/brand/logo-icon-cravo.png"
              alt="Cravô"
              width={56}
              height={56}
              className="h-14 w-14 rounded-lg bg-white"
              priority
            />
            <span className="font-display text-3xl font-bold text-brand-navy">Cravô</span>
          </Link>
        </div>
        <div className="rounded-lg border border-brand-border bg-white/95 p-5 shadow-soft backdrop-blur dark:bg-slate-900/90">
          <div className="mb-5">
            <h1 className="font-display text-2xl font-semibold text-brand-navy">
              {title}
            </h1>
            <p className="mt-1 text-sm text-brand-muted">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
