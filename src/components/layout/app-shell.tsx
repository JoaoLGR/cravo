import Image from "next/image";
import Link from "next/link";
import { PlusCircle, UserPlus } from "lucide-react";
import { signOutAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { DesktopNavLink, MobileNavLink } from "@/components/layout/nav-link";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserAvatar } from "@/components/ui/user-avatar";

export function AppShell({
  profile,
  children,
}: {
  profile: {
    name: string;
    avatar_url?: string | null;
  };
  children: React.ReactNode;
}) {
  const navItems = [
    { href: "/app", label: "Início", icon: "home" as const },
    { href: "/app/boloes", label: "Bolões", icon: "users" as const },
    { href: "/app/ranking", label: "Ranking", icon: "trophy" as const },
    { href: "/app/perfil", label: "Perfil", icon: "user" as const },
  ];

  return (
    <div className="min-h-screen max-w-full overflow-x-hidden text-brand-text">
      <header className="sticky top-0 z-30 max-w-full overflow-x-hidden border-b border-slate-800 bg-brand-navy text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6">
          <Link href="/app" className="flex min-w-0 items-center gap-3">
            <Image
              src="/brand/logo-icon-cravo.png"
              alt="Cravô"
              width={42}
              height={42}
              className="h-10 w-10 shrink-0 rounded-lg bg-white"
              priority
            />
            <span className="truncate font-display text-xl font-bold">Cravô</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              asChild
              variant="secondary"
              size="sm"
              className="hidden sm:inline-flex lg:hidden"
            >
              <Link href="/app/boloes/novo">
                <PlusCircle className="h-4 w-4" />
                Bolão
              </Link>
            </Button>
            <ThemeToggle />
            <Link href="/app/perfil" title="Perfil">
              <UserAvatar
                name={profile.name}
                src={profile.avatar_url}
                className="h-9 w-9"
              />
            </Link>
            <form action={signOutAction}>
              <ConfirmSubmitButton
                buttonLabel="Sair"
                title="Sair da conta?"
                description="Você será desconectado deste dispositivo e precisará entrar novamente para acessar seus bolões."
                confirmLabel="Sair"
                pendingLabel="Saindo"
                icon="logout"
                variant="ghost"
                confirmVariant="destructive"
                size="icon"
                className="text-white hover:bg-slate-800"
                titleOnly
              />
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto grid min-h-[calc(100dvh-4rem+1px)] w-full max-w-7xl grid-cols-1 gap-6 overflow-x-hidden px-3 pb-24 pt-5 sm:px-6 lg:grid-cols-[240px_1fr] lg:pb-8">
        <aside className="hidden lg:block">
          <nav data-testid="desktop-nav" className="sticky top-20 grid gap-2">
            <Button asChild variant="primary" className="justify-start">
              <Link href="/app/boloes/novo">
                <PlusCircle className="h-4 w-4" />
                Criar bolão
              </Link>
            </Button>
            <Button asChild variant="secondary" className="justify-start">
              <Link href="/app/boloes/entrar">
                <UserPlus className="h-4 w-4" />
                Entrar por código
              </Link>
            </Button>
            <div className="mt-2 grid gap-1">
              <DesktopNavLink href="/app" label="Início" icon="home" />
              <DesktopNavLink href="/app/boloes" label="Bolões" icon="users" />
              <DesktopNavLink href="/app/ranking" label="Ranking" icon="trophy" />
              <DesktopNavLink href="/app/perfil" label="Perfil" icon="user" />
            </div>
          </nav>
        </aside>

        <main className="min-w-0 max-w-full overflow-x-hidden transition-opacity duration-200 ease-out">
          {children}
        </main>
      </div>

      <nav
        data-testid="mobile-nav"
        className="fixed inset-x-0 bottom-0 z-40 translate-y-0 transform-gpu border-t border-brand-border bg-white/95 px-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_24px_-20px_rgba(15,23,42,0.5)] backdrop-blur [backface-visibility:hidden] lg:hidden dark:bg-slate-950/90"
      >
        <div className="grid grid-cols-4 gap-1">
          {navItems.map((item) => (
            <MobileNavLink
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
            />
          ))}
        </div>
      </nav>
    </div>
  );
}
