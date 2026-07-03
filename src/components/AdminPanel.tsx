import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext.tsx';
import { Users, Server, Shield, Activity } from 'lucide-react';

export default function AdminPanel() {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          setStats(await res.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchStats();
  }, [token]);

  if (loading) return <div className="animate-pulse h-32 bg-slate-900 rounded-xl"></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white mb-6">System Administration</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3 text-slate-400 mb-2">
            <Users className="w-5 h-5 text-blue-400" />
            <span className="font-medium">Total Users</span>
          </div>
          <div className="text-3xl font-bold text-white">{stats?.userCount || 0}</div>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3 text-slate-400 mb-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <span className="font-medium">Premium Subs</span>
          </div>
          <div className="text-3xl font-bold text-white">{stats?.premiumCount || 0}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3 text-slate-400 mb-2">
            <Server className="w-5 h-5 text-purple-400" />
            <span className="font-medium">Providers</span>
          </div>
          <div className="text-3xl font-bold text-white">8</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-3 text-slate-400 mb-2">
            <Activity className="w-5 h-5 text-orange-400" />
            <span className="font-medium">Active Jobs</span>
          </div>
          <div className="text-3xl font-bold text-white">1</div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-medium text-white mb-4">Recent Users</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="text-xs uppercase bg-slate-950 text-slate-500 border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentUsers?.map((u: any) => (
                <tr key={u.id} className="border-b border-slate-800 hover:bg-slate-800/50">
                  <td className="px-4 py-3 text-slate-300">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${u.role === 'admin' ? 'bg-purple-500/10 text-purple-400' : 'bg-slate-800 text-slate-400'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${u.plan === 'premium' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'}`}>
                      {u.plan}
                    </span>
                  </td>
                  <td className="px-4 py-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
