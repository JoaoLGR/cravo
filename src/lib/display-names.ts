const competitionNameMap: Record<string, string> = {
  "Brazilian Serie A": "Brasileirão Serie A",
  "Brazilian Série A": "Brasileirão Serie A",
  "Brasileirao Serie A": "Brasileirão Serie A",
};

export function formatCompetitionName(name?: string | null) {
  if (!name) return "";
  return competitionNameMap[name] || name;
}

export function formatCompetitionSeasonLabel(
  competition?: { name?: string | null } | null,
  season?: { name?: string | null } | null,
) {
  return [formatCompetitionName(competition?.name), season?.name]
    .filter(Boolean)
    .join(" ");
}
