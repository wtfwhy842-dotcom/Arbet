import { useAuth } from '../lib/AuthContext.tsx';
import { Target, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex items-center justify-center w-12 h-12 bg-blue-500/10 rounded-xl mb-6 mx-auto">
          <Target className="w-6 h-6 text-blue-500" />
        </div>
        
        <h1 className="text-2xl font-bold text-center text-white mb-2">
          Arbitrage Pro
        </h1>
        <p className="text-slate-400 text-center mb-8">
          Sign in to access real-time betting opportunities
        </p>

        <button
          onClick={login}
          className="w-full flex items-center justify-center gap-3 bg-white text-slate-900 hover:bg-slate-100 font-medium py-3 px-4 rounded-xl transition-colors duration-200"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          Continue with Google
          <ArrowRight className="w-4 h-4 ml-1 opacity-50" />
        </button>
      </div>
    </div>
  );
}
