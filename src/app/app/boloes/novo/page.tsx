import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorMessage } from "@/components/ui/error-message";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createPoolAction } from "@/lib/pools/actions";
import { getReferenceOptions } from "@/lib/data/app-data";
import { formatCompetitionName } from "@/lib/display-names";

export default async function NewPoolPage({
  searchParams,
}: {
  searchParams?: {
    error?: string;
  };
}) {
  const { sports, competitions } = await getReferenceOptions();
  const defaultSportId = sports[0]?.id || "";
  const seasons = competitions.flatMap((competition: any) =>
    (competition.seasons || []).map((season: any) => ({
      ...season,
      competitionName: formatCompetitionName(competition.name),
    })),
  );

  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-brand-navy">
          Criar bolão
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Seu bolão, sua rodada, seu palpite.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dados do bolão</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createPoolAction} className="grid gap-4">
            {searchParams?.error ? (
              <ErrorMessage message={decodeURIComponent(searchParams.error)} />
            ) : null}
            <input type="hidden" name="sportId" value={defaultSportId} />
            <Input
              label="Nome"
              name="name"
              required
              placeholder="Bolão Brasileirão da Firma"
            />
            <Select label="Competição" name="competitionId" required>
              {competitions.map((competition: any) => (
                <option key={competition.id} value={competition.id}>
                  {formatCompetitionName(competition.name)}
                </option>
              ))}
            </Select>
            <Select label="Temporada" name="seasonId" required>
              {seasons.map((season: any) => (
                <option key={season.id} value={season.id}>
                  {season.competitionName} {season.name}
                </option>
              ))}
            </Select>
            <Button type="submit">
              <PlusCircle className="h-4 w-4" />
              Criar bolão
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
