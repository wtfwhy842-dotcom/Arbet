import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext.tsx';
import { Bell, Plus, Trash2, AlertTriangle } from 'lucide-react';

interface Alert {
  id: number;
  minProfit: number;
  sport: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function Alerts() {
  const { token } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [minProfit, setMinProfit] = useState('2.0');
  const [sport, setSport] = useState('All');

  useEffect(() => {
    fetchAlerts();
  }, [token]);

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/alerts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setAlerts(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          minProfit: parseFloat(minProfit),
          sport: sport === 'All' ? null : sport
        })
      });
      if (res.ok) {
        fetchAlerts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteAlert = async (id: number) => {
    try {
      const res = await fetch(`/api/alerts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setAlerts(alerts.filter(a => a.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="animate-pulse h-32 bg-slate-900 rounded-xl"></div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Arbitrage Alerts</h2>
      </div>

      <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex gap-3 text-blue-400">
        <Bell className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <strong className="font-medium">Browser Notifications are enabled.</strong> You will receive a desktop notification whenever an arbitrage opportunity matches your rules.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="font-medium text-white mb-4">Create Rule</h3>
            <form onSubmit={createAlert} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Minimum Profit (%)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  value={minProfit} 
                  onChange={(e) => setMinProfit(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Sport Filter</label>
                <select 
                  value={sport} 
                  onChange={(e) => setSport(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="All">All Sports</option>
                  <option value="Tennis">Tennis</option>
                  <option value="Basketball">Basketball</option>
                  <option value="Football">Football</option>
                </select>
              </div>
              <button 
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2 font-medium transition-colors text-sm"
              >
                <Plus className="w-4 h-4" />
                Add Alert Rule
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="font-medium text-white mb-2">Active Rules</h3>
          {alerts.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-xl p-8 flex flex-col items-center text-center">
              <AlertTriangle className="w-8 h-8 text-slate-500 mb-3" />
              <p className="text-slate-400">No alert rules configured.</p>
            </div>
          ) : (
            alerts.map(alert => (
              <div key={alert.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-emerald-400">&gt;{alert.minProfit}% Profit</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-sm text-slate-300">{alert.sport || 'All Sports'}</span>
                  </div>
                  <div className="text-xs text-slate-500">Created {new Date(alert.createdAt).toLocaleDateString()}</div>
                </div>
                <button 
                  onClick={() => deleteAlert(alert.id)}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
