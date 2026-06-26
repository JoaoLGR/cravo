export interface TheSportsDBEvent {
  idEvent?: string | null;
  idAPIfootball?: string | null;
  strTimestamp?: string | null;
  strEvent?: string | null;
  strSport?: string | null;
  idLeague?: string | null;
  strLeague?: string | null;
  strLeagueBadge?: string | null;
  strSeason?: string | null;
  strHomeTeam?: string | null;
  strAwayTeam?: string | null;
  intHomeScore?: string | null;
  intAwayScore?: string | null;
  intRound?: string | null;
  dateEvent?: string | null;
  dateEventLocal?: string | null;
  strTime?: string | null;
  strTimeLocal?: string | null;
  idHomeTeam?: string | null;
  strHomeTeamBadge?: string | null;
  idAwayTeam?: string | null;
  strAwayTeamBadge?: string | null;
  idVenue?: string | null;
  strVenue?: string | null;
  strCountry?: string | null;
  strCity?: string | null;
  strThumb?: string | null;
  strStatus?: string | null;
  strPostponed?: string | null;
  strLocked?: string | null;
}

export interface TheSportsDBRoundResponse {
  events?: TheSportsDBEvent[] | null;
}
