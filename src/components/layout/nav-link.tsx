"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, Trophy, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const icons = {
  chart: BarChart3,
  home: Home,
  trophy: Trophy,
  user: User,
  users: Users,
};

export type NavIconName = keyof typeof icons;

function isNavActive(pathname: string, href: string) {
  if (href === "/app") {
    return pathname === "/app";
  }

  if (href === "/app/ranking") {
    return pathname === "/app/ranking" || pathname.includes("/ranking");
  }

  if (href === "/app/boloes") {
    return pathname.startsWith("/app/boloes") && !pathname.includes("/ranking");
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNavLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: NavIconName;
}) {
  const pathname = usePathname();
  const active = isNavActive(pathname, href);
  const Icon = icons[icon];

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-lg border px-3 text-sm font-semibold transition duration-150",
        active
          ? "border-brand-green bg-green-50 text-brand-green"
          : "border-transparent text-brand-navy hover:border-brand-border hover:bg-white/80 dark:hover:bg-slate-900/70",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  );
}

export function MobileNavLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: NavIconName;
}) {
  const pathname = usePathname();
  const active = isNavActive(pathname, href);
  const Icon = icons[icon];

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-14 flex-col items-center justify-center gap-1 rounded-lg border text-xs font-semibold transition duration-150",
        active
          ? "border-green-200 bg-green-50 text-brand-green"
          : "border-transparent text-brand-muted hover:bg-green-50 hover:text-brand-green",
      )}
    >
      <Icon className="h-5 w-5" />
      {label}
    </Link>
  );
}
