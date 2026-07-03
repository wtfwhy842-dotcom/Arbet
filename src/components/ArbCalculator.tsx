import { useState } from 'react';

export default function ArbCalculator() {
  const [odds1, setOdds1] = useState<string>('2.1');
  const [odds2, setOdds2] = useState<string>('2.1');
  const [totalInvestment, setTotalInvestment] = useState<string>('100');

  const o1 = parseFloat(odds1) || 0;
  const o2 = parseFloat(odds2) || 0;
  const inv = parseFloat(totalInvestment) || 0;

  const arbPercent = (1 / o1 + 1 / o2) * 100;
  const isArb = arbPercent < 100 && o1 > 0 && o2 > 0;
  const profitPercent = isArb ? 100 - arbPercent : 0;
  
  // Calculate stakes
  const stake1 = isArb ? (inv * (100 / arbPercent)) / o1 : 0;
  const stake2 = isArb ? (inv * (100 / arbPercent)) / o2 : 0;
  
  const payout = isArb ? stake1 * o1 : 0;
  const profit = isArb ? payout - inv : 0;

  return (
    <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">
      <div className="mb-8">
        <label className="block text-sm font-medium text-slate-400 mb-2">Total Investment ($)</label>
        <input 
          type="number" 
          value={totalInvestment}
          onChange={(e) => setTotalInvestment(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-slate-950 rounded-xl p-5 border border-slate-800">
          <label className="block text-sm font-medium text-slate-400 mb-2">Odds 1</label>
          <input 
            type="number" 
            step="0.01"
            value={odds1}
            onChange={(e) => setOdds1(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 mb-4"
          />
          <div className="text-sm text-slate-400">Required Stake</div>
          <div className="text-xl font-mono text-white">${stake1.toFixed(2)}</div>
        </div>
        
        <div className="bg-slate-950 rounded-xl p-5 border border-slate-800">
          <label className="block text-sm font-medium text-slate-400 mb-2">Odds 2</label>
          <input 
            type="number" 
            step="0.01"
            value={odds2}
            onChange={(e) => setOdds2(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 mb-4"
          />
          <div className="text-sm text-slate-400">Required Stake</div>
          <div className="text-xl font-mono text-white">${stake2.toFixed(2)}</div>
        </div>
      </div>

      <div className={`rounded-xl p-6 border ${isArb ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
        <h3 className="text-sm font-medium mb-4 text-slate-300">Results</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-xs text-slate-400 mb-1">Arbitrage %</div>
            <div className={`font-mono text-lg font-medium ${isArb ? 'text-emerald-400' : 'text-red-400'}`}>
              {arbPercent > 0 && isFinite(arbPercent) ? arbPercent.toFixed(2) : '0.00'}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Profit %</div>
            <div className={`font-mono text-lg font-medium ${isArb ? 'text-emerald-400' : 'text-slate-400'}`}>
              {profitPercent.toFixed(2)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400 mb-1">Guaranteed Profit</div>
            <div className={`font-mono text-lg font-medium ${isArb ? 'text-emerald-400' : 'text-slate-400'}`}>
              ${profit.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
