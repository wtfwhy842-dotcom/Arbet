import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext.tsx';
import { LogOut, LayoutDashboard, Calculator, Bell, Settings as SettingsIcon, TrendingUp, BarChart3, Shield, Menu, X } from 'lucide-react';
import ArbitrageFeed from './ArbitrageFeed.tsx';
import ArbCalculator from './ArbCalculator.tsx';
import AdminPanel from './AdminPanel.tsx';
import Alerts from './Alerts.tsx';
import Settings from './Settings.tsx';
import Analytics from './Analytics.tsx';

export default function Dashboard() {
  const { user, dbUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'feed' | 'calculator' | 'analytics' | 'alerts' | 'settings' | 'admin'>('feed');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-300 font-sans">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-64 border-r border-slate-800 bg-slate-950 flex flex-col z-50 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-white tracking-tight">ArbEngine</span>
          </div>
          <button 
            className="md:hidden text-slate-400 hover:text-white"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 mt-4">
          <button 
            onClick={() => { setActiveTab('feed'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${activeTab === 'feed' ? 'bg-blue-500/10 text-blue-400' : 'hover:bg-slate-800/50 hover:text-slate-200'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Live Feed</span>
          </button>
          <button 
            onClick={() => { setActiveTab('calculator'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${activeTab === 'calculator' ? 'bg-blue-500/10 text-blue-400' : 'hover:bg-slate-800/50 hover:text-slate-200'}`}
          >
            <Calculator className="w-5 h-5" />
            <span className="font-medium">Calculator</span>
          </button>
          <button 
            onClick={() => { setActiveTab('analytics'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${activeTab === 'analytics' ? 'bg-blue-500/10 text-blue-400' : 'hover:bg-slate-800/50 hover:text-slate-200'}`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-medium">Analytics</span>
          </button>
          <button 
            onClick={() => { setActiveTab('alerts'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${activeTab === 'alerts' ? 'bg-blue-500/10 text-blue-400' : 'hover:bg-slate-800/50 hover:text-slate-200'}`}
          >
            <Bell className="w-5 h-5" />
            <span className="font-medium">Alerts</span>
          </button>
          <button 
            onClick={() => { setActiveTab('settings'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${activeTab === 'settings' ? 'bg-blue-500/10 text-blue-400' : 'hover:bg-slate-800/50 hover:text-slate-200'}`}
          >
            <SettingsIcon className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </button>
          {dbUser?.role === 'admin' && (
          <button 
            onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${activeTab === 'admin' ? 'bg-blue-500/10 text-blue-400' : 'hover:bg-slate-800/50 hover:text-slate-200'}`}
          >
            <Shield className="w-5 h-5" />
            <span className="font-medium">Admin</span>
          </button>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <img src={user?.photoURL || ''} alt="Avatar" className="w-8 h-8 rounded-full bg-slate-800" />
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-medium text-slate-200 truncate">{user?.displayName}</span>
              <span className="text-xs text-slate-500 truncate">{user?.email}</span>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950">
        <header className="h-16 border-b border-slate-800 flex items-center px-4 md:px-6 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-10">
          <button 
            className="md:hidden mr-4 text-slate-400 hover:text-white"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-semibold text-white capitalize">
            {activeTab === 'feed' ? 'Live Opportunities' : activeTab}
          </h1>
          <div className="ml-auto flex items-center gap-4">
             <span className="px-2.5 py-1 text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center gap-1.5">
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
               <span className="hidden sm:inline">System Online</span>
               <span className="sm:hidden">Online</span>
             </span>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'feed' && <ArbitrageFeed />}
            {activeTab === 'calculator' && <ArbCalculator />}
            {activeTab === 'analytics' && <Analytics />}
            {activeTab === 'alerts' && <Alerts />}
            {activeTab === 'settings' && <Settings />}
            {activeTab === 'admin' && <AdminPanel />}
          </div>
        </div>
      </main>
    </div>
  );
}
