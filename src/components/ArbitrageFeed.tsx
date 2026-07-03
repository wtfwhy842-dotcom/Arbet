import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext.tsx';
import { Clock, ArrowRight, Activity, Percent, Wifi, WifiOff } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

interface Leg {
  bookmaker: string;
  outcome: string;
  price: number;
  stakePercentage: number;
}

interface Match {
  id: string;
  sport: string;
  league: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
}

interface Opportunity {
  id: string;
  match: Match;
  market: string;
  profitPercentage: number;
  legs: Leg[];
}

export default function ArbitrageFeed() {
  const { token } = useAuth();
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const [totalStake, setTotalStake] = useState('100');

  useEffect(() => {
    let socket: Socket;

    if (token) {
      socket = io({
        auth: { token },
        transports: ['websocket']
      });

      socket.on('connect', () => {
        setConnected(true);
        setLoading(false);
      });

      socket.on('disconnect', () => {
        setConnected(false);
      });

      socket.on('opportunities', (data: Opportunity[]) => {
        setOpps(data);
        setLoading(false);
      });
      
      socket.on('connect_error', (err) => {
        setError('Connection error: ' + err.message);
        setLoading(false);
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [token]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-32 bg-slate-900 rounded-xl animate-pulse border border-slate-800"></div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="text-red-400 p-4 bg-red-400/10 rounded-xl border border-red-400/20">{error}</div>;
  }

  const seedData = async () => {
    try {
      setLoading(true);
      await fetch('/api/seed', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (opps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 relative">
        <div className="absolute top-0 right-0 flex items-center gap-2 text-xs">
          {connected ? (
             <span className="text-emerald-400 flex items-center gap-1"><Wifi className="w-3 h-3" /> Live</span>
          ) : (
             <span className="text-slate-500 flex items-center gap-1"><WifiOff className="w-3 h-3" /> Disconnected</span>
          )}
        </div>
        <Activity className="w-12 h-12 mb-4 opacity-50" />
        <h3 className="text-lg font-medium text-slate-300">No opportunities found</h3>
        <p className="mb-6">Waiting for new arbitrage windows to open.</p>
        <button 
          onClick={seedData}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors font-medium text-sm"
        >
          Force Engine Run
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <label className="text-sm text-slate-400 font-medium">Total Stake:</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                <input 
                  type="number" 
                  value={totalStake}
                  onChange={(e) => setTotalStake(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg pl-7 pr-3 py-1.5 text-white focus:outline-none focus:border-blue-500 w-32 text-sm"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800 self-start sm:self-auto">
            {connected ? (
               <span className="text-emerald-400 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span> Live Connection</span>
            ) : (
               <span className="text-slate-500 flex items-center gap-1"><WifiOff className="w-3 h-3" /> Reconnecting...</span>
            )}
          </div>
        </div>
      {opps.map(opp => (
        <div key={opp.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors">
          <div className="flex flex-wrap items-center justify-between mb-4 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1 text-xs font-medium text-slate-400 uppercase tracking-wider">
                <span className="text-blue-400">{opp.match.sport}</span>
                <span>•</span>
                <span>{opp.market}</span>
              </div>
              <h3 className="text-lg font-medium text-slate-100">{opp.match.homeTeam} vs {opp.match.awayTeam}</h3>
            </div>
            <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-500/20">
              <Percent className="w-4 h-4" />
              <span className="font-bold text-lg">{opp.profitPercentage.toFixed(2)}%</span>
            </div>
          </div>
          
          <div className={`grid grid-cols-1 md:grid-cols-${opp.legs.length} gap-4`}>
            {opp.legs.map((leg, index) => (
              <div key={index} className="bg-slate-950 rounded-lg p-4 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-400 mb-1">{leg.bookmaker}</div>
                  <div className="font-medium text-slate-200">{leg.outcome}</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-mono font-semibold text-white">
                    {leg.price.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Stake: ${((parseFloat(totalStake) || 0) * (leg.stakePercentage / 100)).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
