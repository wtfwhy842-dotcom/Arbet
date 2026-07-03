import { Odd, Match } from '../providers/types.ts';

export interface Leg {
  bookmaker: string;
  outcome: string;
  price: number;
  stakePercentage: number;
}

export interface ArbitrageOpportunity {
  id: string;
  match: Match;
  market: string;
  profitPercentage: number;
  legs: Leg[];
  createdAt: Date;
}

export function findArbitrage(matches: Match[], allOdds: Odd[]): ArbitrageOpportunity[] {
  const opportunities: ArbitrageOpportunity[] = [];
  
  // Group by matchId and market
  const grouped: Record<string, Record<string, Odd[]>> = {};
  
  for (const odd of allOdds) {
    if (!grouped[odd.matchId]) grouped[odd.matchId] = {};
    if (!grouped[odd.matchId][odd.market]) grouped[odd.matchId][odd.market] = [];
    grouped[odd.matchId][odd.market].push(odd);
  }
  
  for (const match of matches) {
    const markets = grouped[match.id];
    if (!markets) continue;
    
    for (const [marketName, marketOdds] of Object.entries(markets)) {
      
      // Handle 2-way markets (Moneyline, Over/Under, Handicap)
      if (['Moneyline', 'Over/Under', 'Handicap'].includes(marketName)) {
        // Group by outcome (e.g., Home/Away, Over 2.5/Under 2.5)
        const outcomes = [...new Set(marketOdds.map(o => o.outcome))];
        
        if (outcomes.length === 2) {
          const outcome1Odds = marketOdds.filter(o => o.outcome === outcomes[0]).sort((a, b) => b.price - a.price);
          const outcome2Odds = marketOdds.filter(o => o.outcome === outcomes[1]).sort((a, b) => b.price - a.price);
          
          if (outcome1Odds.length > 0 && outcome2Odds.length > 0) {
            const best1 = outcome1Odds[0];
            const best2 = outcome2Odds[0];
            
            const impliedProb = (1 / best1.price) + (1 / best2.price);
            
            if (impliedProb < 1) {
              const arbPercent = (1 - impliedProb) * 100;
              const totalInv = 100;
              const stake1 = (totalInv * (1 / impliedProb)) / best1.price;
              const stake2 = (totalInv * (1 / impliedProb)) / best2.price;
              
              opportunities.push({
                id: `${match.id}-${marketName}-${Date.now()}`,
                match,
                market: marketName,
                profitPercentage: arbPercent,
                createdAt: new Date(),
                legs: [
                  { bookmaker: best1.bookmaker, outcome: best1.outcome, price: best1.price, stakePercentage: stake1 },
                  { bookmaker: best2.bookmaker, outcome: best2.outcome, price: best2.price, stakePercentage: stake2 }
                ]
              });
            }
          }
        }
      }
      
      // Handle 3-way markets (1X2)
      if (marketName === '1X2') {
        const homeOdds = marketOdds.filter(o => o.outcome === 'Home').sort((a, b) => b.price - a.price);
        const drawOdds = marketOdds.filter(o => o.outcome === 'Draw').sort((a, b) => b.price - a.price);
        const awayOdds = marketOdds.filter(o => o.outcome === 'Away').sort((a, b) => b.price - a.price);
        
        if (homeOdds.length > 0 && drawOdds.length > 0 && awayOdds.length > 0) {
          const bestHome = homeOdds[0];
          const bestDraw = drawOdds[0];
          const bestAway = awayOdds[0];
          
          const impliedProb = (1 / bestHome.price) + (1 / bestDraw.price) + (1 / bestAway.price);
          
          if (impliedProb < 1) {
            const arbPercent = (1 - impliedProb) * 100;
            const totalInv = 100;
            const stakeHome = (totalInv * (1 / impliedProb)) / bestHome.price;
            const stakeDraw = (totalInv * (1 / impliedProb)) / bestDraw.price;
            const stakeAway = (totalInv * (1 / impliedProb)) / bestAway.price;
            
            opportunities.push({
              id: `${match.id}-${marketName}-${Date.now()}`,
              match,
              market: marketName,
              profitPercentage: arbPercent,
              createdAt: new Date(),
              legs: [
                { bookmaker: bestHome.bookmaker, outcome: bestHome.outcome, price: bestHome.price, stakePercentage: stakeHome },
                { bookmaker: bestDraw.bookmaker, outcome: bestDraw.outcome, price: bestDraw.price, stakePercentage: stakeDraw },
                { bookmaker: bestAway.bookmaker, outcome: bestAway.outcome, price: bestAway.price, stakePercentage: stakeAway }
              ]
            });
          }
        }
      }
      
    }
  }
  
  return opportunities.sort((a, b) => b.profitPercentage - a.profitPercentage);
}
