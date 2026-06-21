import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Leaf, User, Mail, Lock, AlertCircle, Compass } from 'lucide-react';

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      return setError('Please fill in all registration fields.');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }
    if (password.length < 6) {
      return setError('Password must be at least 6 characters long.');
    }
    try {
      setError('');
      setLoading(true);
      await register(email, password, name);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setError('');
      setLoading(true);
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 px-6 py-12">
      <div className="w-full max-w-md glass-card border border-slate-200/50 dark:border-zinc-800/40 p-8 rounded-3xl relative overflow-hidden">
        {/* Ambient background spots */}
        <div className="absolute -left-20 -top-20 w-40 h-40 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none"></div>
        <div className="absolute -right-20 -bottom-20 w-40 h-40 rounded-full bg-sky-500/5 blur-3xl pointer-events-none"></div>

        {/* Brand details */}
        <div className="flex flex-col items-center mb-6">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-3">
            <Leaf className="h-6 w-6 text-emerald-500 fill-emerald-500/10" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-100">Create Account</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 text-center">
            Sign up to track, measure, and minimize your daily carbon emissions.
          </p>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-xs flex items-center gap-2 mb-4" role="alert">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold mb-1 text-slate-500 dark:text-zinc-400">DISPLAY NAME</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input 
                id="reg-name"
                type="text" 
                required 
                disabled={loading}
                value={name}
                onChange={e => setName(e.target.value)}
                className="glass-input pl-10" 
                placeholder="Alex Johnson"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold mb-1 text-slate-500 dark:text-zinc-400">EMAIL ADDRESS</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input 
                id="reg-email"
                type="email" 
                required 
                disabled={loading}
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="glass-input pl-10" 
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold mb-1 text-slate-500 dark:text-zinc-400">PASSWORD (min 6 chars)</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input 
                id="reg-password"
                type="password" 
                required 
                disabled={loading}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="glass-input pl-10" 
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-semibold mb-1 text-slate-500 dark:text-zinc-400">CONFIRM PASSWORD</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input 
                id="reg-confirm"
                type="password" 
                required 
                disabled={loading}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="glass-input pl-10" 
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm mt-6"
          >
            {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span> : 'Register'}
          </button>
        </form>

        {/* Separator Divider */}
        <div className="relative my-5 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200/50 dark:border-zinc-800/40"></div>
          </div>
          <span className="relative bg-white dark:bg-zinc-900 px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
            OR REGISTER WITH
          </span>
        </div>

        {/* Google Register */}
        <button 
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl border border-slate-200/60 dark:border-zinc-800/50 hover:bg-slate-50 dark:hover:bg-zinc-900/50 text-slate-700 dark:text-zinc-300 text-sm font-semibold transition-all cursor-pointer"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
          </svg>
          <span>Register with Google</span>
        </button>

        {/* Login redirect */}
        <div className="mt-6 text-center text-xs">
          <span className="text-slate-500 dark:text-zinc-500">Already have an account? </span>
          <Link to="/login" className="font-bold text-emerald-500 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300 hover:underline">
            Sign In Here
          </Link>
        </div>

        {/* Back link */}
        <div className="mt-4 text-center">
          <Link to="/" className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-400 font-semibold uppercase tracking-wider">
            <Compass className="h-3.5 w-3.5" />
            Back to landing page
          </Link>
        </div>
      </div>
    </div>
  );
}
