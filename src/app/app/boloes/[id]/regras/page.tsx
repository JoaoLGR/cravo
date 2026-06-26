import { notFound } from "next/navigation";
import { CheckCircle2, EyeOff, Lock, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PoolHeader } from "@/components/domain/pool-header";
import { getPoolData } from "@/lib/data/app-data";

const rules = [
  {
    icon: Trophy,
    title: "Pontuação",
    items: ["Placar exato: 6 pontos", "Resultado correto: 3 pontos", "Erro ou sem palpite: 0 ponto"],
  },
  {
    icon: Lock,
    title: "Bloqueio",
    items: ["Palpites fecham no horário de início do jogo", "Bolão finalizado não aceita novos palpites"],
  },
  {
    icon: EyeOff,
    title: "Visibilidade",
    items: ["Antes do jogo, cada participante vê apenas o próprio palpite", "Após o início, os palpites da partida são liberados"],
  },
  {
    icon: CheckCircle2,
    title: "Desempate",
    items: ["Mais pontos", "Mais placares exatos", "Mais resultados corretos", "Mais palpites feitos"],
  },
];

export default async function PoolRulesPage({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const data = await getPoolData(params.id);
  if (!data) notFound();

  return (
    <div className="grid gap-6">
      <PoolHeader pool={data.pool} />
      <section>
        <h1 className="font-display text-2xl font-bold text-brand-navy">
          Regras do bolão
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Regras simples, ranking claro e palpite protegido.
        </p>
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        {rules.map((rule) => (
          <Card key={rule.title}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <rule.icon className="h-5 w-5 text-brand-green" />
                {rule.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 text-sm text-brand-text">
                {rule.items.map((item) => (
                  <li key={item} className="rounded-lg bg-slate-50 px-3 py-2">
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
