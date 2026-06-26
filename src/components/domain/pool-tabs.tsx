"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ScrollText, Shield, Trophy, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export function PoolTabs({
  poolId,
  currentUserIsAdmin,
}: {
  poolId: string;
  currentUserIsAdmin?: boolean;
}) {
  const pathname = usePathname();
  const baseHref = `/app/boloes/${poolId}`;
  const tabs = [
    { href: `${baseHref}/jogos`, label: "Jogos", icon: CalendarDays },
    { href: `${baseHref}/ranking`, label: "Ranking", icon: Trophy },
    { href: `${baseHref}/participantes`, label: "Participantes", icon: Users },
    { href: `${baseHref}/regras`, label: "Regras", icon: ScrollText },
    ...(currentUserIsAdmin
      ? [{ href: `${baseHref}/admin`, label: "Admin", icon: Shield }]
      : []),
  ];

  return (
    <div className="flex max-w-full gap-2 overflow-x-auto overscroll-x-contain border-t border-slate-700 bg-slate-900/50 p-2 sm:p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active =
          pathname === tab.href ||
          pathname.startsWith(`${tab.href}/`) ||
          (pathname === baseHref && tab.href.endsWith("/jogos"));

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition duration-150 sm:px-3",
              active
                ? "border-brand-green bg-green-50 text-brand-green"
                : "border-transparent bg-white text-brand-navy hover:bg-slate-50",
            )}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
