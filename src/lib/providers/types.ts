export interface Odd {
  id?: string;
  matchId: string;
  bookmaker: string;
  market: string;
  outcome: string;
  price: number;
  timestamp: Date;
}

export interface Match {
  id: string;
  sport: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  startTime: Date;
}

export interface OddsProvider {
  name: string;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  fetchMatches(): Promise<Match[]>;
  fetchOdds(matchIds: string[]): Promise<Odd[]>;
}
