import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Leaf, Mail, Lock, AlertCircle, Compass } from 'lucide-react';

export default function LoginPage() {
  const { login, loginWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError('Please fill in all credentials fields.');
    }
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Verify credentials.');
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

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetEmail) return;
    try {
      setError('');
      setLoading(true);
      await resetPassword(resetEmail);
      setResetSent(true);
      setTimeout(() => {
        setShowResetModal(false);
        setResetSent(false);
      }, 3000);
    } catch (err) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 px-6 py-12">
      <div className="w-full max-w-md glass-card border border-slate-200/50 dark:border-zinc-800/40 p-8 rounded-3xl relative overflow-hidden">
        {/* Decorative ambient spots */}
        <div className="absolute -left-20 -top-20 w-40 h-40 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none"></div>
        <div className="absolute -right-20 -bottom-20 w-40 h-40 rounded-full bg-sky-500/5 blur-3xl pointer-events-none"></div>

        {/* Brand Banner */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-3">
            <Leaf className="h-6 w-6 text-emerald-500 fill-emerald-500/10" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-100">Welcome Back</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 text-center">
            Sign in to track your carbon activities and review recommendations.
          </p>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-xs flex items-center gap-2 mb-6" role="alert">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold mb-1 text-slate-500 dark:text-zinc-400">EMAIL ADDRESS</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input 
                id="login-email"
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
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="login-password" className="block text-xs font-semibold text-slate-500 dark:text-zinc-400">PASSWORD</label>
              <button 
                type="button"
                onClick={() => setShowResetModal(true)}
                className="text-[10px] font-bold text-emerald-500 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300 hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input 
                id="login-password"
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

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm mt-6"
          >
            {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span> : 'Sign In'}
          </button>
        </form>

        {/* Separator Divider */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200/50 dark:border-zinc-800/40"></div>
          </div>
          <span className="relative bg-white dark:bg-zinc-900 px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
            OR CONTINUE WITH
          </span>
        </div>

        {/* Google Login */}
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
          <span>Sign In with Google</span>
        </button>

        {/* Registration redirect */}
        <div className="mt-8 text-center text-xs">
          <span className="text-slate-500 dark:text-zinc-500">Don't have an account? </span>
          <Link to="/register" className="font-bold text-emerald-500 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300 hover:underline">
            Register Here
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

      {/* Forgot Password Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-6 z-50">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-xl border border-slate-200/50 dark:border-zinc-800/40">
            <h3 className="text-lg font-bold mb-2">Reset Password</h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-4">
              Enter your email address and we will forward a password reset connection.
            </p>
            {resetSent ? (
              <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-semibold mb-4 text-center">
                Reset link forwarded successfully!
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label htmlFor="reset-email" className="block text-xs font-semibold mb-1 text-slate-500 dark:text-zinc-400">EMAIL ADDRESS</label>
                  <input 
                    id="reset-email"
                    type="email" 
                    required 
                    value={resetEmail} 
                    onChange={e => setResetEmail(e.target.value)}
                    className="glass-input" 
                    placeholder="you@example.com"
                  />
                </div>
                <div className="flex gap-3 justify-end mt-4">
                  <button 
                    type="button" 
                    onClick={() => setShowResetModal(false)}
                    className="px-4 py-2 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary px-4 py-2 text-xs rounded-lg">
                    Send Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
