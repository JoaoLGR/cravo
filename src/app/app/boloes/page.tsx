import Link from "next/link";
import { PlusCircle, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PoolCard } from "@/components/domain/pool-card";
import { getPoolsIndexData } from "@/lib/data/app-data";

export default async function PoolsIndexPage() {
  const data = await getPoolsIndexData();

  return (
    <div className="grid gap-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-navy md:text-3xl">
            Bolões
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Escolha um bolão para abrir jogos, ranking e regras.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="secondary">
            <Link href="/app/boloes/entrar">
              <UserPlus className="h-4 w-4" />
              Entrar
            </Link>
          </Button>
          <Button asChild>
            <Link href="/app/boloes/novo">
              <PlusCircle className="h-4 w-4" />
              Criar bolão
            </Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="font-display text-xl font-semibold text-brand-navy">
          Ativos
        </h2>
        {data.activePools.length ? (
          <div className="grid items-start gap-3 lg:grid-cols-2">
            {data.activePools.map((pool: any) => (
              <PoolCard key={pool.id} pool={pool} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Nenhum bolão ativo"
            description="Crie um bolão ou entre por código para começar."
            action={{ label: "Entrar por código", href: "/app/boloes/entrar" }}
          />
        )}
      </section>

      {data.finishedPools.length ? (
        <section className="grid gap-3">
          <h2 className="font-display text-xl font-semibold text-brand-navy">
            Finalizados
          </h2>
          <div className="grid items-start gap-3 lg:grid-cols-2">
            {data.finishedPools.map((pool: any) => (
              <PoolCard key={pool.id} pool={pool} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
