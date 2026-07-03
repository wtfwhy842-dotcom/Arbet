import { Match, Odd, OddsProvider } from './types.ts';

export class OddsApiProvider implements OddsProvider {
  name = 'The Odds API';
  private apiKey: string;
  private cachedData: any = null;
  private lastFetch: number = 0;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async connect(): Promise<void> {
    // API key check is sufficient for "connecting"
  }

  async disconnect(): Promise<void> {
    this.cachedData = null;
  }

  // We fetch both matches and odds in one go from The Odds API
  private async fetchFromApi() {
    // Cache for 60 seconds to avoid hitting rate limits on the free tier
    if (this.cachedData && Date.now() - this.lastFetch < 60000) {
      return this.cachedData;
    }

    try {
      const response = await fetch(`https://api.the-odds-api.com/v4/sports/upcoming/odds/?regions=us,uk,eu&markets=h2h&apiKey=${this.apiKey}`);
      if (!response.ok) {
        throw new Error(`The Odds API error: ${response.statusText}`);
      }
      const data = await response.json();
      this.cachedData = data;
      this.lastFetch = Date.now();
      return data;
    } catch (error) {
      console.error("Error fetching from The Odds API:", error);
      return [];
    }
  }

  async fetchMatches(): Promise<Match[]> {
    const data = await this.fetchFromApi();
    return data.map((event: any) => ({
      id: event.id,
      sport: event.sport_title,
      league: event.sport_key, // using sport_key for league to keep it simple
      homeTeam: event.home_team,
      awayTeam: event.away_team,
      startTime: new Date(event.commence_time)
    }));
  }

  async fetchOdds(matchIds: string[]): Promise<Odd[]> {
    const data = await this.fetchFromApi();
    const odds: Odd[] = [];

    for (const event of data) {
      if (!matchIds.includes(event.id)) continue;

      for (const bookmaker of event.bookmakers || []) {
        for (const market of bookmaker.markets || []) {
          if (market.key !== 'h2h') continue;

          for (const outcome of market.outcomes || []) {
            odds.push({
              id: `${event.id}-${bookmaker.key}-${outcome.name}`,
              matchId: event.id,
              bookmaker: bookmaker.title,
              market: 'Moneyline', // Map h2h to Moneyline
              outcome: outcome.name,
              price: outcome.price,
              timestamp: new Date(bookmaker.last_update)
            });
          }
        }
      }
    }

    return odds;
  }
}
