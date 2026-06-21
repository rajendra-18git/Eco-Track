import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { updateProfile } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { initializeFirebaseClient } from '../services/firebase.js';
import { 
  User, 
  Mail, 
  Key, 
  CheckCircle2, 
  AlertCircle,
  Flame,
  Award,
  Shield
} from 'lucide-react';

export default function Settings() {
  const { user, isMock, db, resetPassword } = useAuth();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) return;

    try {
      setError('');
      setSuccess(false);
      setLoading(true);

      if (isMock) {
        // Update mock session in localStorage
        const session = JSON.parse(localStorage.getItem('ecotrack_session'));
        const updated = { ...session, displayName };
        localStorage.setItem('ecotrack_session', JSON.stringify(updated));
        
        // Update registered list
        const users = JSON.parse(localStorage.getItem('ecotrack_registered_users') || '[]');
        const index = users.findIndex(u => u.uid === user.uid);
        if (index !== -1) {
          users[index].displayName = displayName;
          localStorage.setItem('ecotrack_registered_users', JSON.stringify(users));
        }

        // Force reload page to reload context user state or let it sync
        window.location.reload();
      } else {
        const client = await initializeFirebaseClient();
        if (client.auth.currentUser) {
          await updateProfile(client.auth.currentUser, { displayName });
          await updateDoc(doc(db, 'users', user.uid), { displayName });
        }
        setSuccess(true);
      }
    } catch (err) {
      setError(err.message || 'Failed updating profile.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    try {
      setError('');
      setPwSuccess(false);
      await resetPassword(user.email);
      setPwSuccess(true);
      setTimeout(() => setPwSuccess(false), 5000);
    } catch (err) {
      setError(err.message || 'Failed sending password reset email.');
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Profile Settings</h1>
        <p className="text-slate-500 dark:text-zinc-500 text-sm mt-1">
          Manage your account profile, change email passwords, and review platform roles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Columns: Profile Info Card */}
        <div className="glass-card lg:col-span-2 space-y-6">
          <div className="flex items-center gap-1.5 text-emerald-500 mb-2">
            <User className="h-5 w-5" />
            <h3 className="font-bold text-base">Edit Account Details</h3>
          </div>

          {success && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2" role="alert">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>Profile details saved successfully!</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-xl flex items-center gap-2" role="alert">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label htmlFor="settings-email" className="block text-xs font-semibold mb-1 text-slate-400">EMAIL ADDRESS (Read Only)</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                <input 
                  id="settings-email"
                  type="email" 
                  disabled
                  value={user?.email || ''} 
                  className="glass-input pl-10 opacity-60 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label htmlFor="settings-name" className="block text-xs font-semibold mb-1 text-slate-400">DISPLAY NAME</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                <input 
                  id="settings-name"
                  type="text" 
                  required
                  disabled={loading}
                  value={displayName} 
                  onChange={e => setDisplayName(e.target.value)}
                  className="glass-input pl-10" 
                  placeholder="Enter name"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading || displayName === user?.displayName}
              className="btn-primary px-6 py-2.5 text-xs font-semibold rounded-xl disabled:opacity-40"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          {/* Change Password Block */}
          <div className="pt-6 border-t border-slate-100 dark:border-zinc-800/10 space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Key className="h-4 w-4 text-emerald-500" />
              Security & Credentials
            </h4>
            <p className="text-xs text-slate-500 dark:text-zinc-500">
              Request a secure verification email to alter your account password.
            </p>
            {pwSuccess && (
              <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-semibold text-center">
                Password reset link dispatched to your inbox.
              </div>
            )}
            <button 
              type="button" 
              onClick={handlePasswordReset}
              className="btn-secondary px-4 py-2.5 text-xs font-semibold hover:border-emerald-500 hover:text-emerald-500"
            >
              Reset My Password
            </button>
          </div>

        </div>

        {/* Right Column: Streaks, score & role indicator */}
        <div className="space-y-6">
          
          {/* System metadata card */}
          <div className="glass-card space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Shield className="h-4.5 w-4.5 text-emerald-500" />
              System Privileges
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-zinc-800/20 pb-2">
                <span className="text-slate-400">Account Type:</span>
                <span className="font-bold capitalize px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                  {user?.role}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-zinc-800/20 pb-2">
                <span className="text-slate-400">Eco Score:</span>
                <span className="font-bold text-emerald-500">{user?.sustainabilityScore || 0} / 100</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Streak Status:</span>
                <span className="font-bold text-orange-500 flex items-center gap-0.5">
                  <Flame className="h-4 w-4 fill-orange-500/10" />
                  {user?.streakCount || 0} Days
                </span>
              </div>
            </div>
          </div>

          {/* Privacy info */}
          <div className="glass p-5 rounded-2xl border border-slate-200/50 dark:border-zinc-800/40 text-xs text-slate-500 dark:text-zinc-500 leading-relaxed space-y-2">
            <p className="font-semibold text-slate-700 dark:text-zinc-300">Data Isolation Notice:</p>
            <p>
              Your carbon metrics logs are isolated under specific secure rules. Third-party calculators receive only aggregated values required to compute transit distances or recommendations.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
