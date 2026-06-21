import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { api } from '../services/api.js';
import { EcoPieChart, EcoLineChart } from '../components/EcoCharts.jsx';
import { 
  ShieldAlert, 
  Users, 
  Settings, 
  BarChart3, 
  AlertCircle, 
  CheckCircle2, 
  ToggleLeft, 
  ToggleRight,
  TrendingUp,
  Award,
  Leaf
} from 'lucide-react';

export default function Admin() {
  const { user, isMock } = useAuth();

  const [activeSubTab, setActiveSubTab] = useState('analytics'); // analytics, users, settings
  const [usersList, setUsersList] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  
  // Settings state
  const [settings, setSettings] = useState({
    integrations: { geminiAi: true, googleMaps: true, firebaseAnalytics: true },
    general: { maintenanceMode: false, allowRegistration: true }
  });

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Load Admin Data
  useEffect(() => {
    async function loadAdminData() {
      try {
        setLoading(true);
        setError('');
        
        // Fetch Settings
        const sets = await api.getAdminSettings(user.token);
        setSettings(sets);

        // Fetch Users List
        const list = await api.getAdminUsers(user.token);
        setUsersList(list.users || []);

        // Fetch Global Analytics
        const stats = await api.getAdminAnalytics(user.token);
        setAnalytics(stats);

      } catch (err) {
        console.error("Admin data loading failed:", err);
        setError(err.message || 'Access Forbidden. Admin permissions required.');
      } finally {
        setLoading(false);
      }
    }

    loadAdminData();
  }, [user.uid]);

  const handleToggleIntegration = async (group, key) => {
    const updated = {
      ...settings,
      [group]: {
        ...settings[group],
        [key]: !settings[group][key]
      }
    };
    setSettings(updated);

    try {
      setError('');
      setSuccess(false);
      await api.updateAdminSettings(updated, user.token);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed updating settings.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600"></div>
          <p className="text-sm font-semibold text-slate-500">Loading System Dashboard...</p>
        </div>
      </div>
    );
  }

  // --- Analytics Charts Formatting ---
  const pieData = [
    ["Category", "CO2 (kg)"],
    ["Transportation", analytics?.categoryAggregation?.transportation || 0],
    ["Energy", analytics?.categoryAggregation?.energy || 0],
    ["Food", analytics?.categoryAggregation?.food || 0],
    ["Water", analytics?.categoryAggregation?.water || 0],
    ["Waste", analytics?.categoryAggregation?.waste || 0]
  ];

  const trendData = [["Week", "Aggregate Carbon emissions (kg)"]];
  analytics?.weeklyTrend?.forEach(item => {
    trendData.push([item.week, item.emissions]);
  });
  if (trendData.length === 1) trendData.push(["Week 1", 0]);



  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <ShieldAlert className="h-8 w-8 text-rose-500 animate-pulse" />
          Admin Dashboard
        </h1>
        <p className="text-slate-500 dark:text-zinc-500 text-sm mt-1">
          Manage system configurations, integration parameters, user registrations, and view platform statistics.
        </p>
      </div>

      {/* Sub-tab selection */}
      <div className="flex border-b border-slate-200/50 dark:border-zinc-800/40 gap-2">
        {[
          { key: 'analytics', label: 'Platform Analytics', icon: BarChart3 },
          { key: 'users', label: 'Manage Users', icon: Users },
          { key: 'settings', label: 'Global Configurations', icon: Settings }
        ].map(tab => (
          <button 
            key={tab.key}
            onClick={() => setActiveSubTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-3 border-b-2 font-medium text-sm transition-all cursor-pointer ${
              activeSubTab === tab.key 
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold' 
                : 'border-transparent text-slate-500 dark:text-zinc-500 hover:text-slate-850'
            }`}
          >
            <tab.icon className="h-4.5 w-4.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5" />
          <span>Configuration details updated successfully.</span>
        </div>
      )}

      {/* Analytics view */}
      {activeSubTab === 'analytics' && analytics && (
        <div className="space-y-8">
          {/* KPI totals card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-card">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase block tracking-wider">Registered Accounts</span>
              <p className="text-3xl font-extrabold mt-2">{analytics.globalTotals.registeredUsers}</p>
            </div>
            <div className="glass-card">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase block tracking-wider">Aggregate Tracked CO₂</span>
              <p className="text-3xl font-extrabold mt-2">{analytics.globalTotals.totalEmissionsCo2} kg</p>
            </div>
            <div className="glass-card">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase block tracking-wider">Mean Platform EcoScore</span>
              <p className="text-3xl font-extrabold mt-2">{analytics.globalTotals.averageEcoScore} / 100</p>
            </div>
            <div className="glass-card">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase block tracking-wider">Max Logging Streak</span>
              <p className="text-3xl font-extrabold mt-2">{analytics.globalTotals.longestStreakDays} Days</p>
            </div>
          </div>

          {/* Aggregate charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="glass-card">
              <h3 className="text-sm font-bold mb-4">Cumulative Category Breakdown</h3>
              <div className="h-64 flex items-center justify-center">
                <EcoPieChart data={pieData} />
              </div>
            </div>

            <div className="glass-card">
              <h3 className="text-sm font-bold mb-4">Total Weekly CO₂ Tracked (All Users)</h3>
              <div className="h-64 flex items-center justify-center">
                <EcoLineChart data={trendData} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users management list view */}
      {activeSubTab === 'users' && (
        <div className="glass-card">
          <h3 className="text-base font-bold mb-6">User Registrations Registry</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200/50 dark:border-zinc-800/40 text-slate-400 dark:text-zinc-500 font-semibold text-xs uppercase tracking-wider">
                  <th className="pb-3">Display Name</th>
                  <th className="pb-3">Email Address</th>
                  <th className="pb-3">Security Role</th>
                  <th className="pb-3">Sustainability Score</th>
                  <th className="pb-3">Streak Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-900/30">
                {usersList.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-xs text-slate-400">No users registered in system database.</td>
                  </tr>
                ) : (
                  usersList.map(item => (
                    <tr key={item.uid} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/20">
                      <td className="py-3 font-semibold text-slate-700 dark:text-zinc-200">{item.displayName}</td>
                      <td className="py-3 text-xs text-slate-500">{item.email}</td>
                      <td className="py-3">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          item.role === 'admin' ? 'bg-rose-500/10 text-rose-500' : 'bg-slate-100 dark:bg-zinc-800 text-slate-500'
                        }`}>
                          {item.role}
                        </span>
                      </td>
                      <td className="py-3 font-semibold text-emerald-500 text-xs">{item.sustainabilityScore}/100</td>
                      <td className="py-3 text-xs text-orange-500 font-bold">{item.streakCount} Days</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Global configurations view */}
      {activeSubTab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Third Party Integrations */}
          <div className="glass-card space-y-6">
            <h3 className="text-sm font-bold flex items-center gap-1.5 text-emerald-500">
              <Settings className="h-4.5 w-4.5" />
              API & Integrations Config
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Toggle external service connections. System will fallback to deterministic rules-based calculations when integrations are disabled or unconfigured in env.
            </p>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-zinc-900/30 border border-slate-200/20 dark:border-zinc-800/10 rounded-2xl">
                <div>
                  <span className="text-xs font-bold block">Google Gemini AI</span>
                  <span className="text-[10px] text-slate-400">Personalized advisor recommendations proxy</span>
                </div>
                <button 
                  onClick={() => handleToggleIntegration('integrations', 'geminiAi')}
                  className="text-emerald-500 cursor-pointer"
                  aria-label="Toggle Gemini AI Integration"
                >
                  {settings.integrations.geminiAi ? <ToggleRight className="h-8 w-8" /> : <ToggleLeft className="h-8 w-8 text-slate-400" />}
                </button>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-zinc-900/30 border border-slate-200/20 dark:border-zinc-800/10 rounded-2xl">
                <div>
                  <span className="text-xs font-bold block">Google Maps Platform</span>
                  <span className="text-[10px] text-slate-400">Directions & route distance matrices proxy</span>
                </div>
                <button 
                  onClick={() => handleToggleIntegration('integrations', 'googleMaps')}
                  className="text-emerald-500 cursor-pointer"
                  aria-label="Toggle Google Maps Integration"
                >
                  {settings.integrations.googleMaps ? <ToggleRight className="h-8 w-8" /> : <ToggleLeft className="h-8 w-8 text-slate-400" />}
                </button>
              </div>
            </div>
          </div>

          {/* Platform General Toggles */}
          <div className="glass-card space-y-6">
            <h3 className="text-sm font-bold flex items-center gap-1.5 text-emerald-500">
              <ShieldAlert className="h-4.5 w-4.5" />
              General System Configurations
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-zinc-900/30 border border-slate-200/20 dark:border-zinc-800/10 rounded-2xl">
                <div>
                  <span className="text-xs font-bold block">Allow Registrations</span>
                  <span className="text-[10px] text-slate-400">Controls new user signup endpoints</span>
                </div>
                <button 
                  onClick={() => handleToggleIntegration('general', 'allowRegistration')}
                  className="text-emerald-500 cursor-pointer"
                  aria-label="Toggle Allow Registration"
                >
                  {settings.general.allowRegistration ? <ToggleRight className="h-8 w-8" /> : <ToggleLeft className="h-8 w-8 text-slate-400" />}
                </button>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-zinc-900/30 border border-slate-200/20 dark:border-zinc-800/10 rounded-2xl">
                <div>
                  <span className="text-xs font-bold block">Maintenance Mode</span>
                  <span className="text-[10px] text-slate-400">Lock non-admin routes to offline display</span>
                </div>
                <button 
                  onClick={() => handleToggleIntegration('general', 'maintenanceMode')}
                  className="text-emerald-500 cursor-pointer"
                  aria-label="Toggle Maintenance Mode"
                >
                  {settings.general.maintenanceMode ? <ToggleRight className="h-8 w-8 text-rose-500" /> : <ToggleLeft className="h-8 w-8 text-slate-400" />}
                </button>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
