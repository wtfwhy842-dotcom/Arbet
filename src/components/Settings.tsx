import { useAuth } from '../lib/AuthContext.tsx';
import { User, Shield, CreditCard, Key } from 'lucide-react';

export default function Settings() {
  const { user, dbUser } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-xl font-semibold text-white mb-6">Account Settings</h2>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-blue-400" />
          Profile Information
        </h3>
        <div className="flex items-center gap-4 mb-6">
          <img src={user?.photoURL || ''} alt="Avatar" className="w-16 h-16 rounded-full bg-slate-800" />
          <div>
            <div className="font-medium text-white text-lg">{user?.displayName}</div>
            <div className="text-slate-400">{user?.email}</div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-emerald-400" />
          Subscription Plan
        </h3>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-white text-lg capitalize">{dbUser?.plan || 'Free'} Tier</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Active</span>
            </div>
            <p className="text-sm text-slate-400">Unlimited API access, 0-delay notifications.</p>
          </div>
          <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors text-sm font-medium">
            Manage Billing
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
          <Key className="w-5 h-5 text-purple-400" />
          API Keys
        </h3>
        <p className="text-sm text-slate-400 mb-4">Use API keys to access the arbitrage data feed programmatically.</p>
        <div className="space-y-3 mb-4">
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-300">Default Key</div>
              <div className="text-xs font-mono text-slate-500 mt-1">sk_test_••••••••••••••••••••••••</div>
            </div>
            <button className="text-blue-400 text-sm hover:text-blue-300 font-medium">Reveal</button>
          </div>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-sm font-medium">
          Generate New Key
        </button>
      </div>

    </div>
  );
}
