import { OddsProvider, Match, Odd } from './types.ts';

export class MockProvider implements OddsProvider {
  name: string;
  
  constructor(name: string) {
    this.name = name;
  }
  
  async connect() { 
    console.log(`Connected to ${this.name}`); 
  }
  
  async disconnect() { 
    console.log(`Disconnected from ${this.name}`); 
  }
  
  async fetchMatches(): Promise<Match[]> {
    return [
      { id: 'm1', sport: 'Tennis', league: 'ATP', homeTeam: 'Alcaraz', awayTeam: 'Sinner', startTime: new Date() },
      { id: 'm2', sport: 'Basketball', league: 'NBA', homeTeam: 'Lakers', awayTeam: 'Warriors', startTime: new Date() },
      { id: 'm3', sport: 'Football', league: 'Premier League', homeTeam: 'Arsenal', awayTeam: 'Chelsea', startTime: new Date() },
    ];
  }
  
  async fetchOdds(matchIds: string[]): Promise<Odd[]> {
    const odds: Odd[] = [];
    for (const matchId of matchIds) {
      // --- Moneyline ---
      const baseProb1 = 0.5 + (Math.random() * 0.2 - 0.1);
      const baseProb2 = 1 - baseProb1;
      
      const vig = 0.04;
      const isArb = Math.random() > 0.7; // 30% chance of arb
      
      let price1 = 1 / (baseProb1 + vig/2);
      let price2 = 1 / (baseProb2 + vig/2);
      
      if (isArb && (this.name === 'Pinnacle' || this.name === 'DraftKings')) {
         price1 = 1 / (baseProb1 - 0.05); // Boost odds to create arb
      } else if (isArb && (this.name === 'Bet365' || this.name === 'FanDuel')) {
         price2 = 1 / (baseProb2 - 0.05);
      }
      
      odds.push({
        matchId,
        bookmaker: this.name,
        market: 'Moneyline',
        outcome: 'Home',
        price: Number(price1.toFixed(2)),
        timestamp: new Date()
      });
      odds.push({
        matchId,
        bookmaker: this.name,
        market: 'Moneyline',
        outcome: 'Away',
        price: Number(price2.toFixed(2)),
        timestamp: new Date()
      });
      
      // --- 1X2 (3-way) ---
      const pHome = 0.4 + (Math.random() * 0.2 - 0.1);
      const pDraw = 0.3 + (Math.random() * 0.1 - 0.05);
      const pAway = 1 - pHome - pDraw;
      
      let oHome = 1 / (pHome + vig/3);
      let oDraw = 1 / (pDraw + vig/3);
      let oAway = 1 / (pAway + vig/3);
      
      if (isArb && this.name === 'Betfair') {
        oHome = 1 / (pHome - 0.04);
      } else if (isArb && this.name === 'William Hill') {
        oDraw = 1 / (pDraw - 0.04);
      } else if (isArb && this.name === 'Unibet') {
        oAway = 1 / (pAway - 0.04);
      }
      
      odds.push(
        { matchId, bookmaker: this.name, market: '1X2', outcome: 'Home', price: Number(oHome.toFixed(2)), timestamp: new Date() },
        { matchId, bookmaker: this.name, market: '1X2', outcome: 'Draw', price: Number(oDraw.toFixed(2)), timestamp: new Date() },
        { matchId, bookmaker: this.name, market: '1X2', outcome: 'Away', price: Number(oAway.toFixed(2)), timestamp: new Date() }
      );
      
      // --- Over/Under 2.5 ---
      const pOver = 0.5 + (Math.random() * 0.1 - 0.05);
      const pUnder = 1 - pOver;
      
      let oOver = 1 / (pOver + vig/2);
      let oUnder = 1 / (pUnder + vig/2);
      
      if (isArb && this.name === '888Sport') oOver = 1 / (pOver - 0.05);
      else if (isArb && this.name === 'Pinnacle') oUnder = 1 / (pUnder - 0.05);
      
      odds.push(
        { matchId, bookmaker: this.name, market: 'Over/Under', outcome: 'Over 2.5', price: Number(oOver.toFixed(2)), timestamp: new Date() },
        { matchId, bookmaker: this.name, market: 'Over/Under', outcome: 'Under 2.5', price: Number(oUnder.toFixed(2)), timestamp: new Date() }
      );
    }
    return odds;
  }
}
