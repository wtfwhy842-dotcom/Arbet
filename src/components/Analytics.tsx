import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext.tsx';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, Activity, DollarSign } from 'lucide-react';

export default function Analytics() {
  const { token } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Generate some mock data for the charts
    const mockData = {
      profitHistory: Array.from({ length: 30 }).map((_, i) => ({
        day: `Day ${i + 1}`,
        profit: Math.floor(Math.random() * 500) + 100,
        roi: (Math.random() * 5 + 1).toFixed(2)
      })),
      bookmakerDistribution: [
        { name: 'Bet365', count: 45 },
        { name: 'Pinnacle', count: 62 },
        { name: 'DraftKings', count: 31 },
        { name: 'FanDuel', count: 28 },
        { name: 'Betfair', count: 54 },
      ]
    };
    
    setData(mockData);
    setLoading(false);
  }, [token]);

  if (loading) return <div className="animate-pulse h-32 bg-slate-900 rounded-xl"></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white mb-6">Analytics Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3 text-slate-400 mb-2">
            <DollarSign className="w-5 h-5 text-emerald-400" />
            <span className="font-medium">Total Profit (30d)</span>
          </div>
          <div className="text-3xl font-bold text-white">$4,250.00</div>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3 text-slate-400 mb-2">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <span className="font-medium">Average ROI</span>
          </div>
          <div className="text-3xl font-bold text-white">3.45%</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3 text-slate-400 mb-2">
            <Activity className="w-5 h-5 text-purple-400" />
            <span className="font-medium">Opps Found</span>
          </div>
          <div className="text-3xl font-bold text-white">245</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-medium text-white mb-6">Profit History</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.profitHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-medium text-white mb-6">Opportunities by Bookmaker</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.bookmakerDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                  cursor={{ fill: '#1e293b' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
