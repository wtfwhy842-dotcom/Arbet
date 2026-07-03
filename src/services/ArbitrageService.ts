import { MockProvider } from '../lib/providers/MockProvider.ts';
import { OddsApiProvider } from '../lib/providers/OddsApiProvider.ts';
import { findArbitrage, ArbitrageOpportunity } from '../lib/engine/arbitrage.ts';
import { Odd, Match, OddsProvider } from '../lib/providers/types.ts';

class ArbitrageService {
  private providers: OddsProvider[] = [];
  
  private latestOpportunities: ArbitrageOpportunity[] = [];
  
  constructor() {
    this.initializeProviders();
  }

  private initializeProviders() {
    const apiKey = process.env.ODDS_API_KEY;
    
    if (apiKey) {
      console.log('ODDS_API_KEY found, using real-world data from The Odds API');
      this.providers = [new OddsApiProvider(apiKey)];
    } else {
      console.log('No ODDS_API_KEY found, using simulated data');
      this.providers = [
        new MockProvider('Bet365'),
        new MockProvider('Pinnacle'),
        new MockProvider('DraftKings'),
        new MockProvider('FanDuel'),
        new MockProvider('Betfair'),
        new MockProvider('William Hill'),
        new MockProvider('Unibet'),
        new MockProvider('888Sport'),
      ];
    }
  }

  async runCycle() {
    try {
      // Connect all providers
      await Promise.all(this.providers.map(p => p.connect()));
      
      // Fetch matches from first provider
      const matches = await this.providers[0].fetchMatches();
      const matchIds = matches.map(m => m.id);
      
      if (matches.length === 0) {
        console.log('No matches found.');
        return;
      }
      
      // Fetch odds from all providers
      const oddsPromises = this.providers.map(p => p.fetchOdds(matchIds));
      const oddsArrays = await Promise.all(oddsPromises);
      const allOdds = oddsArrays.flat();
      
      // Find arbitrage
      const opps = findArbitrage(matches, allOdds);
      this.latestOpportunities = opps;
      
      console.log(`Found ${opps.length} arbitrage opportunities`);
      
    } catch (error) {
      console.error('Error running arbitrage cycle:', error);
    }
  }
  
  getLatestOpportunities() {
    return this.latestOpportunities;
  }
}

export const arbitrageService = new ArbitrageService();
