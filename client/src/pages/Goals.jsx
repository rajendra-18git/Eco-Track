import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { collection, query, where, getDocs, addDoc, doc, setDoc } from 'firebase/firestore';
import { 
  Award, 
  Target, 
  Flame, 
  Plus, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Trophy,
  ShieldCheck,
  Zap,
  TrendingDown
} from 'lucide-react';

export default function Goals() {
  const { user, isMock, db } = useAuth();

  const [goals, setGoals] = useState([]);
  const [badges, setBadges] = useState([]);
  
  // Goal setting form state
  const [targetValue, setTargetValue] = useState('');
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return today.toISOString().substring(0, 7); // YYYY-MM
  });
  const [category, setCategory] = useState('total'); // total, transportation, energy

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // List of standard eco-badges that can be earned
  const badgeReference = [
    { id: 'green_beginner', name: 'Green Beginner', desc: 'Logged first carbon footprint activity.', icon: Target, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
    { id: 'carbon_saver', name: 'Carbon Saver', desc: 'Log a recycling or composting carbon offset.', icon: TrendingDown, color: 'text-sky-500 bg-sky-500/10 border-sky-500/20' },
    { id: 'eco_warrior', name: 'Eco Warrior', desc: 'Achieved a sustainability score above 85.', icon: Trophy, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
    { id: 'sustainability_champion', name: 'Sustainability Champion', desc: 'Keep a daily activity logging streak above 7 days.', icon: ShieldCheck, color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' }
  ];

  // Load goals and badges
  useEffect(() => {
    async function loadGoalsAndBadges() {
      try {
        setLoading(true);
        let goalList = [];
        let badgeList = [];

        if (isMock) {
          goalList = JSON.parse(localStorage.getItem(`ecotrack_goals_${user.uid}`) || '[]');
          
          // Seed mock goals if empty
          if (goalList.length === 0) {
            goalList = [
              { id: 'g-1', month: '2026-06', category: 'total', targetValue: 500, currentValue: 124.5, status: 'active' }
            ];
            localStorage.setItem(`ecotrack_goals_${user.uid}`, JSON.stringify(goalList));
          }

          badgeList = JSON.parse(localStorage.getItem(`ecotrack_badges_${user.uid}`) || '[]');
          
          // Seed mock badges if empty
          if (badgeList.length === 0) {
            badgeList = [
              { badgeId: 'green_beginner', badgeName: 'Green Beginner', description: 'Logged first carbon footprint activity.', earnedAt: '2026-06-15T12:00:00Z' }
            ];
            localStorage.setItem(`ecotrack_badges_${user.uid}`, JSON.stringify(badgeList));
          }

        } else {
          // Firestore query
          const goalsRef = collection(db, 'goals');
          const qG = query(goalsRef, where('userId', '==', user.uid));
          const snapG = await getDocs(qG);
          snapG.forEach(doc => {
            goalList.push({ id: doc.id, ...doc.data() });
          });

          const badgesRef = collection(db, 'achievements');
          const qB = query(badgesRef, where('userId', '==', user.uid));
          const snapB = await getDocs(qB);
          snapB.forEach(doc => {
            badgeList.push(doc.data());
          });
        }

        setGoals(goalList);
        setBadges(badgeList);
      } catch (err) {
        console.error("Failed loading goals list:", err);
      } finally {
        setLoading(false);
      }
    }

    loadGoalsAndBadges();
  }, [user.uid]);

  const handleSetGoal = async (e) => {
    e.preventDefault();
    const target = parseFloat(targetValue);
    
    if (isNaN(target) || target <= 0) {
      return setError('Please enter a positive carbon target.');
    }

    // Check if goal for the month already exists
    if (goals.some(g => g.month === month && g.status === 'active')) {
      return setError(`You already have an active goal for ${month}.`);
    }

    try {
      setError('');
      setSuccess(false);

      const goalData = {
        userId: user.uid,
        month,
        category,
        targetValue: target,
        currentValue: 0,
        status: 'active',
        createdAt: isMock ? new Date().toISOString() : new Date()
      };

      if (isMock) {
        const localGoals = JSON.parse(localStorage.getItem(`ecotrack_goals_${user.uid}`) || '[]');
        const newGoal = { id: `g-${Date.now()}`, ...goalData };
        localGoals.unshift(newGoal);
        localStorage.setItem(`ecotrack_goals_${user.uid}`, JSON.stringify(localGoals));
        setGoals(localGoals);
      } else {
        const docRef = await addDoc(collection(db, 'goals'), goalData);
        setGoals(prev => [{ id: docRef.id, ...goalData }, ...prev]);
      }

      setSuccess(true);
      setTargetValue('');
      setTimeout(() => setSuccess(false), 5000);

    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed saving monthly goal.');
    }
  };

  const isBadgeEarned = (badgeId) => badges.some(b => b.badgeId === badgeId);

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Goals & Achievements</h1>
        <p className="text-slate-500 dark:text-zinc-500 text-sm mt-1">
          Set monthly footprint limits, track milestones, monitor logging streaks, and complete challenges.
        </p>
      </div>

      {/* Streaks & KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Streak counter */}
        <div className="glass-card flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">Logging Streak</h3>
            <span className="text-4xl font-extrabold">{user?.streakCount || 0}</span>
            <span className="text-xs text-slate-400 dark:text-zinc-500 ml-1">Days Active</span>
          </div>
          <div className="p-4 bg-orange-500/10 text-orange-500 rounded-2xl">
            <Flame className="h-8 w-8 fill-orange-500/20" />
          </div>
        </div>

        {/* Badges Earned */}
        <div className="glass-card flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">Badges Unlocked</h3>
            <span className="text-4xl font-extrabold">{badges.length}</span>
            <span className="text-xs text-slate-400 dark:text-zinc-500 ml-1">/ {badgeReference.length} Badges</span>
          </div>
          <div className="p-4 bg-amber-500/10 text-amber-500 rounded-2xl">
            <Award className="h-8 w-8 fill-amber-500/20" />
          </div>
        </div>

        {/* Active Goals count */}
        <div className="glass-card flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">Active Targets</h3>
            <span className="text-4xl font-extrabold">{goals.filter(g => g.status === 'active').length}</span>
            <span className="text-xs text-slate-400 dark:text-zinc-500 ml-1">Monthly Limits</span>
          </div>
          <div className="p-4 bg-emerald-500/10 text-emerald-500 rounded-2xl">
            <Target className="h-8 w-8 fill-emerald-500/20" />
          </div>
        </div>

      </div>

      {/* Grid: Goals Setter & Badge Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Columns: Badge Showcase */}
        <div className="glass-card lg:col-span-8 space-y-6">
          <h3 className="text-base font-bold flex items-center gap-1.5">
            <Award className="h-5 w-5 text-emerald-500" />
            Eco Achievement Badges
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-500">
            Earn badges by logging sustainability metrics and maintaining lower footprints.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {badgeReference.map((ref) => {
              const earned = isBadgeEarned(ref.id);
              const badgeDoc = badges.find(b => b.badgeId === ref.id);

              return (
                <div 
                  key={ref.id}
                  className={`p-5 rounded-2xl border transition-all duration-300 flex items-start gap-4 ${
                    earned 
                      ? `${ref.color} opacity-100 shadow-sm` 
                      : 'border-slate-200/50 dark:border-zinc-800/30 opacity-40 grayscale'
                  }`}
                >
                  <div className="p-3 bg-white dark:bg-zinc-950 rounded-xl shadow-sm">
                    <ref.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-zinc-100">{ref.name}</h4>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">{ref.desc}</p>
                    {earned && (
                      <span className="text-[9px] font-semibold text-emerald-600 dark:text-emerald-400 block mt-2">
                        Earned: {badgeDoc ? new Date(badgeDoc.earnedAt).toLocaleDateString() : 'Active'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Green Challenges Checklist */}
          <div className="pt-6 border-t border-slate-100 dark:border-zinc-800/10 space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Zap className="h-4 w-4 text-emerald-500" />
              Active Green Challenges
            </h4>
            
            <div className="space-y-3">
              {[
                { title: "Meatless Mondays", desc: "Log at least 3 vegetarian meals on a Monday.", progress: "66%" },
                { title: "Plastic Free Week", desc: "Log zero non-recycled landfill waste entries for 7 days.", progress: "0%" },
                { title: "Eco Commuter", desc: "Use subway, train, or bicycling for 5 trips.", progress: "40%" }
              ].map((chal, i) => (
                <div key={i} className="p-4 bg-slate-100/50 dark:bg-zinc-900/40 border border-slate-200/20 dark:border-zinc-800/10 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <h5 className="font-bold text-slate-700 dark:text-zinc-300">{chal.title}</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">{chal.desc}</p>
                  </div>
                  <span className="font-semibold text-emerald-500">{chal.progress} Done</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Columns: Goals Setter & Goal List */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Form */}
          <div className="glass-card">
            <h3 className="text-base font-bold mb-4 flex items-center gap-1.5">
              <Plus className="h-4.5 w-4.5 text-emerald-500" />
              Set Monthly Limit
            </h3>

            {success && (
              <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-semibold mb-4 text-center">
                Goal configured successfully!
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-xl text-xs font-semibold mb-4 text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSetGoal} className="space-y-4">
              <div>
                <label htmlFor="goal-month" className="block text-xs font-semibold mb-1 text-slate-400">TARGET MONTH</label>
                <input 
                  id="goal-month"
                  type="month" 
                  required 
                  value={month} 
                  onChange={e => setMonth(e.target.value)}
                  className="glass-input text-sm"
                />
              </div>

              <div>
                <label htmlFor="goal-category" className="block text-xs font-semibold mb-1 text-slate-400">CATEGORY SCOPE</label>
                <select 
                  id="goal-category"
                  value={category} 
                  onChange={e => setCategory(e.target.value)}
                  className="glass-input cursor-pointer"
                >
                  <option value="total">Total Footprint (All)</option>
                  <option value="transportation">Transportation</option>
                  <option value="energy">Energy</option>
                </select>
              </div>

              <div>
                <label htmlFor="goal-target" className="block text-xs font-semibold mb-1 text-slate-400">LIMIT TARGET (kg CO₂)</label>
                <input 
                  id="goal-target"
                  type="number" 
                  required 
                  value={targetValue} 
                  onChange={e => setTargetValue(e.target.value)}
                  className="glass-input" 
                  placeholder="e.g. 400"
                />
              </div>

              <button type="submit" className="btn-primary w-full py-2.5 text-xs font-semibold mt-6">
                Save Goal
              </button>
            </form>
          </div>

          {/* Goal Progress List */}
          <div className="glass-card">
            <h3 className="text-base font-bold mb-4">Emissions Limits Log</h3>
            <div className="space-y-4">
              {goals.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No goals configured yet.</p>
              ) : (
                goals.map(g => (
                  <div key={g.id} className="p-3 bg-slate-100/50 dark:bg-zinc-900/30 border border-slate-200/20 dark:border-zinc-800/10 rounded-xl space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700 dark:text-zinc-300">{g.month} ({g.category})</span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        g.status === 'active' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                      }`}>{g.status}</span>
                    </div>
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>{Math.round(g.currentValue)} / {g.targetValue} kg CO₂</span>
                      <span>{Math.max(0, Math.min(100, Math.round((g.currentValue / g.targetValue) * 100)))}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
