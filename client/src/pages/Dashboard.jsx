import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { api } from '../services/api.js';
import { compileCarbonStats } from '../utils/calculations.js';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  limit 
} from 'firebase/firestore';
import { EcoPieChart, EcoBarChart } from '../components/EcoCharts.jsx';
import { 
  TrendingDown, 
  Award, 
  Zap, 
  Droplet, 
  Trash2, 
  Car, 
  Utensils,
  Sparkles,
  ArrowRight,
  Plus,
  Target,
  Leaf
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, isMock, db, updateProfileScoreAndStreak } = useAuth();
  
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [aiAdvice, setAiAdvice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [activeGoal, setActiveGoal] = useState(null);
  const [badges, setBadges] = useState([]);

  // Fetch carbon records & compute statistics
  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        let list = [];

        if (isMock) {
          // Read from localStorage
          const localActs = localStorage.getItem(`ecotrack_activities_${user.uid}`);
          list = localActs ? JSON.parse(localActs) : getMockActivities();
          
          // Seed mock database if empty
          if (!localActs) {
            localStorage.setItem(`ecotrack_activities_${user.uid}`, JSON.stringify(list));
          }

          // Fetch Goals & Badges
          const localGoals = JSON.parse(localStorage.getItem(`ecotrack_goals_${user.uid}`) || '[]');
          const active = localGoals.find(g => g.status === 'active') || null;
          setActiveGoal(active);

          const localBadges = JSON.parse(localStorage.getItem(`ecotrack_badges_${user.uid}`) || '[]');
          setBadges(localBadges.length > 0 ? localBadges : getMockBadges());
        } else {
          // Fetch from Firestore
          const actsRef = collection(db, 'activities');
          const qActs = query(
            actsRef, 
            where('userId', '==', user.uid)
          );
          const snap = await getDocs(qActs);
          snap.forEach(doc => {
            list.push({ id: doc.id, ...doc.data() });
          });
          list.sort((a, b) => new Date(b.date) - new Date(a.date));

          // Fetch active goal
          const goalsRef = collection(db, 'goals');
          const qGoals = query(
            goalsRef,
            where('userId', '==', user.uid),
            where('status', '==', 'active'),
            limit(1)
          );
          const goalSnap = await getDocs(qGoals);
          if (!goalSnap.empty) {
            const goalDoc = goalSnap.docs[0];
            setActiveGoal({ id: goalDoc.id, ...goalDoc.data() });
          }

          // Fetch badges
          const badgesRef = collection(db, 'achievements');
          const qBadges = query(badgesRef, where('userId', '==', user.uid));
          const badgeSnap = await getDocs(qBadges);
          const badgeList = [];
          badgeSnap.forEach(bdoc => {
            badgeList.push(bdoc.data());
          });
          setBadges(badgeList);
        }

        setActivities(list);
        setRecentActivities(list.slice(0, 5));

        // Compile metrics
        const compiled = compileCarbonStats(list);
        setStats(compiled);

        // Keep profile score in sync
        if (compiled.sustainabilityScore !== user.sustainabilityScore) {
          await updateProfileScoreAndStreak(compiled.sustainabilityScore, user.streakCount || 1);
        }

      } catch (err) {
        console.error("Failed loading dashboard records:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [user.uid, isMock, db]);

  // Fetch AI Sustainability Advice on data change
  useEffect(() => {
    if (!stats) return;

    async function loadAIRecommendations() {
      try {
        setAiLoading(true);
        // Look up cached advice in localStorage to avoid redundant server loads
        const cacheKey = `ecotrack_ai_cache_${user.uid}_${stats.monthlyTotal}`;
        const cached = localStorage.getItem(cacheKey);

        if (cached) {
          setAiAdvice(JSON.parse(cached));
        } else {
          // Fetch from Gemini via backend proxy
          const mockGoals = activeGoal ? [activeGoal] : [];
          const advice = await api.getAIVectorAdvice(stats, mockGoals, user.token);
          setAiAdvice(advice);
          localStorage.setItem(cacheKey, JSON.stringify(advice));
        }
      } catch (err) {
        console.warn("Could not retrieve AI advisor recommendations:", err.message);
      } finally {
        setAiLoading(false);
      }
    }

    loadAIRecommendations();
  }, [stats]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600"></div>
          <p className="text-sm font-semibold text-slate-500 dark:text-zinc-500">Loading Dashboard Metrics...</p>
        </div>
      </div>
    );
  }

  // --- Chart Data Formatting ---
  
  // 1. Pie Chart: Category breakdown
  const pieData = [
    ["Category", "CO2 Emitted (kg)"],
    ["Transportation", stats?.breakdown?.transportation || 0],
    ["Energy", stats?.breakdown?.energy || 0],
    ["Food", stats?.breakdown?.food || 0],
    ["Water", stats?.breakdown?.water || 0],
    ["Waste", Math.max(0, stats?.breakdown?.waste || 0)] // filter credits for display
  ];

  // 2. Bar Chart: Weekly emissions estimates (represented as categories)
  const barData = [
    ["Category", "CO2 (kg)", { role: "style" }],
    ["Transportation", stats?.breakdown?.transportation || 0, "#10b981"],
    ["Energy", stats?.breakdown?.energy || 0, "#0ea5e9"],
    ["Food", stats?.breakdown?.food || 0, "#f59e0b"],
    ["Water", stats?.breakdown?.water || 0, "#3b82f6"],
    ["Waste", Math.max(0, stats?.breakdown?.waste || 0), "#8b5cf6"]
  ];

  const pieOptions = {
    pieHole: 0.4,
    is3D: false,
    backgroundColor: "transparent",
    colors: ["#10b981", "#0ea5e9", "#f59e0b", "#3b82f6", "#8b5cf6"],
    legend: { textStyle: { color: document.body.classList.contains('dark') ? '#a1a1aa' : '#4b5563' } },
    chartArea: { width: "90%", height: "80%" }
  };

  const barOptions = {
    backgroundColor: "transparent",
    legend: { position: "none" },
    hAxis: { textStyle: { color: document.body.classList.contains('dark') ? '#a1a1aa' : '#4b5563' } },
    vAxis: { 
      gridlines: { color: document.body.classList.contains('dark') ? '#27272a' : '#f1f5f9' },
      textStyle: { color: document.body.classList.contains('dark') ? '#a1a1aa' : '#4b5563' } 
    },
    chartArea: { width: "80%", height: "80%" }
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'transportation': return <Car className="h-4 w-4" />;
      case 'energy': return <Zap className="h-4 w-4" />;
      case 'food': return <Utensils className="h-4 w-4" />;
      case 'water': return <Droplet className="h-4 w-4" />;
      case 'waste': return <Trash2 className="h-4 w-4" />;
      default: return <Leaf className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Eco Dashboard</h1>
          <p className="text-slate-500 dark:text-zinc-500 text-sm mt-1">
            Track daily activities, understand environmental impact, and monitor your carbon balance.
          </p>
        </div>
        <Link to="/tracker" className="btn-primary flex items-center gap-1.5 self-start">
          <Plus className="h-4.5 w-4.5" />
          Log Activity
        </Link>
      </div>

      {/* Grid of Gauges & KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Sustainability Score Gauge */}
        <div className="glass-card flex flex-col justify-between items-center text-center">
          <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Sustainability Score</h3>
          <div className="my-4 relative flex items-center justify-center">
            {/* Circular score display */}
            <div className="h-28 w-28 rounded-full border-8 border-slate-100 dark:border-zinc-800 flex items-center justify-center">
              <span className="text-3xl font-black bg-gradient-to-r from-emerald-500 to-sky-600 bg-clip-text text-transparent">
                {stats?.sustainabilityScore}
              </span>
            </div>
            <div className="absolute -bottom-1 px-3 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              {stats?.sustainabilityScore > 80 ? 'Eco Champion' : stats?.sustainabilityScore > 60 ? 'Sustainable' : 'Needs Action'}
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-500">
            Higher score shows lower environmental impact.
          </p>
        </div>

        {/* Weekly Footprint */}
        <div className="glass-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Weekly Emissions</h3>
            <span className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg"><TrendingDown className="h-4 w-4" /></span>
          </div>
          <div className="my-6">
            <span className="text-4xl font-extrabold">{stats?.weeklyTotal}</span>
            <span className="text-sm font-semibold text-slate-400 dark:text-zinc-500 ml-1">kg CO₂</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-500">
            Average weekly budget target is &lt; 70 kg CO₂.
          </p>
        </div>

        {/* Monthly Footprint */}
        <div className="glass-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Monthly Footprint</h3>
            <span className="p-2 bg-sky-500/10 text-sky-500 rounded-lg"><Leaf className="h-4 w-4" /></span>
          </div>
          <div className="my-6">
            <span className="text-4xl font-extrabold">{stats?.monthlyTotal}</span>
            <span className="text-sm font-semibold text-slate-400 dark:text-zinc-500 ml-1">kg CO₂</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-500">
            Current aggregate total for the calendar month.
          </p>
        </div>

        {/* Annual Estimate */}
        <div className="glass-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Annual Projection</h3>
            <span className="p-2 bg-purple-500/10 text-purple-500 rounded-lg"><Target className="h-4 w-4" /></span>
          </div>
          <div className="my-6">
            <span className="text-4xl font-extrabold">{(stats?.annualEstimate / 1000).toFixed(2)}</span>
            <span className="text-sm font-semibold text-slate-400 dark:text-zinc-500 ml-1">Tons CO₂</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-500">
            Extrapolated estimate for a full calendar year.
          </p>
        </div>

      </div>

      {/* Grid of Interactive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Pie Chart Card */}
        <div className="glass-card">
          <h3 className="text-base font-bold mb-4">Carbon Breakdown</h3>
          <div className="h-64 flex items-center justify-center">
            {stats?.monthlyTotal > 0 ? (
              <EcoPieChart data={pieData} />
            ) : (
              <div className="text-center text-slate-400 py-10">
                <Leaf className="h-10 w-10 mx-auto mb-2 text-slate-300 dark:text-zinc-700" />
                <p className="text-xs">No emissions logged yet. Log activities to generate a breakdown.</p>
              </div>
            )}
          </div>
        </div>

        {/* Bar Chart Card */}
        <div className="glass-card">
          <h3 className="text-base font-bold mb-4">Category Comparison</h3>
          <div className="h-64 flex items-center justify-center">
            {stats?.monthlyTotal > 0 ? (
              <EcoBarChart data={barData} />
            ) : (
              <div className="text-center text-slate-400 py-10">
                <Leaf className="h-10 w-10 mx-auto mb-2 text-slate-300 dark:text-zinc-700" />
                <p className="text-xs">No emissions logged yet. Log activities to compare categories.</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Main Section Grid: Activities & Goals/AI */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Activity Summary */}
        <div className="glass-card lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-bold">Recent Activities</h3>
              <Link to="/reports" className="text-xs font-semibold text-emerald-500 hover:underline flex items-center gap-0.5">
                View All Logs <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-zinc-800/40 text-slate-400 dark:text-zinc-500 font-semibold text-xs uppercase tracking-wider">
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Details</th>
                    <th className="pb-3 text-right">CO₂ (kg)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-900/30">
                  {recentActivities.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="py-6 text-center text-xs text-slate-400 dark:text-zinc-500">
                        No recent logs found. Click 'Log Activity' to start.
                      </td>
                    </tr>
                  ) : (
                    recentActivities.map((act) => (
                      <tr key={act.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/20">
                        <td className="py-3 text-xs">{act.date}</td>
                        <td className="py-3">
                          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                            {getCategoryIcon(act.category)}
                            {act.category}
                          </span>
                        </td>
                        <td className="py-3 text-xs truncate max-w-[150px]">{act.type} ({act.value} {act.unit})</td>
                        <td className={`py-3 text-right font-semibold text-xs ${parseFloat(act.co2Emitted) < 0 ? 'text-emerald-500' : 'text-slate-700 dark:text-zinc-300'}`}>
                          {parseFloat(act.co2Emitted).toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Goal Progress & AI Tips Summary */}
        <div className="space-y-8">
          
          {/* Active Goal Card */}
          <div className="glass-card">
            <h3 className="text-base font-bold mb-4 flex items-center gap-1.5">
              <Target className="h-4.5 w-4.5 text-emerald-500" />
              Active Goal
            </h3>
            {activeGoal ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-500 dark:text-zinc-400">{activeGoal.category?.toUpperCase()} Target</span>
                  <span className="font-bold">{activeGoal.month}</span>
                </div>
                <div className="my-2">
                  <div className="flex justify-between items-end mb-1 text-xs">
                    <span className="font-bold text-slate-800 dark:text-zinc-200">
                      {Math.round(activeGoal.currentValue || 0)} / {activeGoal.targetValue} kg CO₂
                    </span>
                    <span className="text-[10px] font-bold text-emerald-500">
                      {Math.max(0, Math.min(100, Math.round(((activeGoal.currentValue || 0) / activeGoal.targetValue) * 100)))}%
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        (activeGoal.currentValue || 0) > activeGoal.targetValue ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.max(0, Math.min(100, ((activeGoal.currentValue || 0) / activeGoal.targetValue) * 100))}%` }}
                    ></div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500 leading-relaxed">
                  Keep emissions under your target before the month ends to earn a badge.
                </p>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-xs text-slate-400 dark:text-zinc-500 mb-3">No active goal this month.</p>
                <Link to="/goals" className="inline-block text-xs font-semibold text-emerald-500 hover:underline">
                  Set Goal Now
                </Link>
              </div>
            )}
          </div>

          {/* AI Advisor Preview Card */}
          <div className="glass-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold flex items-center gap-1.5">
                <Sparkles className="h-4.5 w-4.5 text-emerald-500" />
                AI Advice Preview
              </h3>
              <Link to="/advisor" className="text-xs font-bold text-emerald-500 hover:underline">
                Chat
              </Link>
            </div>

            {aiLoading ? (
              <div className="flex flex-col items-center py-6 gap-2">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-600"></div>
                <span className="text-[10px] text-slate-400">AI is thinking...</span>
              </div>
            ) : aiAdvice ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed line-clamp-3">
                  {aiAdvice.summary}
                </p>
                {aiAdvice.tips?.[0] && (
                  <div className="p-3 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 dark:border-emerald-500/20 rounded-xl">
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase block mb-1">
                      Top Tip: {aiAdvice.tips[0].category}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed font-medium">
                      {aiAdvice.tips[0].text}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-zinc-500 text-center py-4">
                No recommendations calculated. Log activities to fetch tips.
              </p>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}

// --- Local Helpers for Seeding Mock Data ---

function getMockActivities() {
  const today = new Date();
  const getPastDateString = (daysAgo) => {
    const d = new Date(today);
    d.setDate(today.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  return [
    { id: 'act-1', category: 'transportation', type: 'car', value: 120, unit: 'km', co2Emitted: 21.6, date: getPastDateString(1) },
    { id: 'act-2', category: 'energy', type: 'electricity', value: 85, unit: 'kWh', co2Emitted: 32.3, date: getPastDateString(2) },
    { id: 'act-3', category: 'food', type: 'nonVegMeal', value: 4, unit: 'meals', co2Emitted: 10.0, date: getPastDateString(3) },
    { id: 'act-4', category: 'water', type: 'consumption', value: 350, unit: 'liters', co2Emitted: 0.105, date: getPastDateString(4) },
    { id: 'act-5', category: 'waste', type: 'recycled', value: 15, unit: 'kg', co2Emitted: -1.5, date: getPastDateString(5) },
    { id: 'act-6', category: 'transportation', type: 'metro', value: 45, unit: 'km', co2Emitted: 1.125, date: getPastDateString(6) },
    { id: 'act-7', category: 'waste', type: 'nonRecycled', value: 8, unit: 'kg', co2Emitted: 4.0, date: getPastDateString(7) }
  ];
}

function getMockBadges() {
  return [
    { badgeId: 'green_beginner', badgeName: 'Green Beginner', description: 'Logged first carbon footprint activity.', earnedAt: '2026-06-15T12:00:00Z' }
  ];
}
