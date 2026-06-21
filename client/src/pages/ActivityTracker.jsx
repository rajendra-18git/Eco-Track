import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { api } from '../services/api.js';
import { calculateEmissions, compileCarbonStats } from '../utils/calculations.js';
import { collection, addDoc, doc, getDocs, query, where, updateDoc } from 'firebase/firestore';
import { 
  Car, 
  Zap, 
  Droplet, 
  Utensils, 
  Trash2, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  Bus,
  Bike,
  Leaf
} from 'lucide-react';

// Extracted helper to avoid React purity rule warnings inside component closure
function generateMockId() {
  return `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export default function ActivityTracker() {
  const { user, isMock, db } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('transportation');
  
  // Maps route planner state
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeResult, setRouteResult] = useState(null);
  const [routeError, setRouteError] = useState('');

  // General Logging Form State
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [value, setValue] = useState('');
  const [type, setType] = useState('car');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Tab configurations
  const tabConfigs = {
    transportation: {
      icon: Car,
      label: 'Transportation',
      types: [
        { key: 'car', label: 'Car (Standard Gas)', unit: 'km' },
        { key: 'bus', label: 'Bus (Transit)', unit: 'km' },
        { key: 'train', label: 'Train', unit: 'km' },
        { key: 'metro', label: 'Metro/Subway', unit: 'km' },
        { key: 'flight', label: 'Flight (Air travel)', unit: 'km' },
        { key: 'bike', label: 'Bicycle / Walk', unit: 'km' }
      ]
    },
    energy: {
      icon: Zap,
      label: 'Energy',
      types: [
        { key: 'electricity', label: 'Electricity Consumption', unit: 'kWh' },
        { key: 'gas', label: 'LPG / Natural Gas', unit: 'm3' },
        { key: 'solar', label: 'Solar Generation Offset', unit: 'kWh' }
      ]
    },
    water: {
      icon: Droplet,
      label: 'Water',
      types: [
        { key: 'consumption', label: 'Water Consumption', unit: 'liters' }
      ]
    },
    food: {
      icon: Utensils,
      label: 'Food & Diet',
      types: [
        { key: 'vegMeal', label: 'Vegetarian Meals', unit: 'meals' },
        { key: 'nonVegMeal', label: 'Non-Vegetarian Meals', unit: 'meals' },
        { key: 'dairyServing', label: 'Dairy Servings', unit: 'servings' }
      ]
    },
    waste: {
      icon: Trash2,
      label: 'Waste & Recycling',
      types: [
        { key: 'nonRecycled', label: 'Landfill Waste', unit: 'kg' },
        { key: 'recycled', label: 'Recycling Offset', unit: 'kg' },
        { key: 'compost', label: 'Composting Offset', unit: 'kg' }
      ]
    }
  };

  // Reset inputs when switching categories
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setType(tabConfigs[tab].types[0].key);
    setValue('');
    setRouteResult(null);
    setOrigin('');
    setDestination('');
    setSuccess(false);
    setError('');
  };

  // Google Maps route calculation
  const handleRouteCalculate = async (e) => {
    e.preventDefault();
    if (!origin || !destination) return;
    
    try {
      setRouteLoading(true);
      setRouteError('');
      setRouteResult(null);

      // Call API Endpoint (which uses server keys)
      const data = await api.getRouteSuggestions(origin, destination, user.token);
      setRouteResult(data);
    } catch (err) {
      console.error(err);
      setRouteError(err.message || 'Route retrieval failed.');
    } finally {
      setRouteLoading(false);
    }
  };

  // Auto-fill distance from routes result
  const handleApplyRouteDistance = (distance, selectedType) => {
    setValue(distance);
    setType(selectedType);
    setRouteResult(null);
    setOrigin('');
    setDestination('');
  };

  // Activity Log submission
  const handleLogSubmit = async (e) => {
    e.preventDefault();
    const val = parseFloat(value);
    
    if (isNaN(val) || val <= 0) {
      return setError('Please enter a positive numeric value.');
    }

    try {
      setError('');
      setSuccess(false);
      setSubmitting(true);

      const co2 = calculateEmissions(activeTab, type, val);
      const unit = tabConfigs[activeTab].types.find(t => t.key === type).unit;

      const activityData = {
        userId: user.uid,
        date,
        category: activeTab,
        type,
        value: val,
        unit,
        co2Emitted: parseFloat(co2.toFixed(3)),
        createdAt: isMock ? new Date().toISOString() : new Date()
      };

      if (isMock) {
        // Save to localStorage
        const localActs = JSON.parse(localStorage.getItem(`ecotrack_activities_${user.uid}`) || '[]');
        const newAct = { id: generateMockId(), ...activityData };
        localActs.unshift(newAct);
        localStorage.setItem(`ecotrack_activities_${user.uid}`, JSON.stringify(localActs));

        // Update active goal metrics if matching
        const localGoals = JSON.parse(localStorage.getItem(`ecotrack_goals_${user.uid}`) || '[]');
        const monthStr = date.substring(0, 7); // YYYY-MM
        const activeGoalIndex = localGoals.findIndex(g => g.status === 'active' && g.month === monthStr);
        if (activeGoalIndex !== -1) {
          localGoals[activeGoalIndex].currentValue = (localGoals[activeGoalIndex].currentValue || 0) + co2;
          localStorage.setItem(`ecotrack_goals_${user.uid}`, JSON.stringify(localGoals));
        }

        // Trigger Badges check
        checkBadgesMock(localActs);

      } else {
        // Save to Firestore
        await addDoc(collection(db, 'activities'), activityData);

        // Update active goal progress in Firestore
        const monthStr = date.substring(0, 7);
        const goalsRef = collection(db, 'goals');
        const qG = query(
          goalsRef,
          where('userId', '==', user.uid),
          where('month', '==', monthStr),
          where('status', '==', 'active')
        );
        const gSnap = await getDocs(qG);
        if (!gSnap.empty) {
          const goalDoc = gSnap.docs[0];
          const newCurrent = (goalDoc.data().currentValue || 0) + co2;
          await updateDoc(doc(db, 'goals', goalDoc.id), { currentValue: newCurrent });
        }

        // Trigger Badge Check in Firestore
        await checkBadgesFirestore();
      }

      setSuccess(true);
      setValue('');
      // Redirect back to dashboard after showing success message for 1.5 seconds
      setTimeout(() => {
        setSuccess(false);
        navigate('/dashboard');
      }, 1500);

    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed saving carbon record.');
    } finally {
      setSubmitting(false);
    }
  };

  // --- Badge Checks helper functions ---
  
  const checkBadgesMock = (allActs) => {
    const earned = JSON.parse(localStorage.getItem(`ecotrack_badges_${user.uid}`) || '[]');
    const newBadges = [];

    // 1. Green Beginner (logged first activity)
    if (!earned.some(b => b.badgeId === 'green_beginner')) {
      newBadges.push({
        badgeId: 'green_beginner',
        badgeName: 'Green Beginner',
        description: 'Logged first carbon footprint activity.',
        earnedAt: new Date().toISOString()
      });
    }

    // 2. Carbon Saver (recycle or compost entry)
    if (!earned.some(b => b.badgeId === 'carbon_saver') && (type === 'recycled' || type === 'compost')) {
      newBadges.push({
        badgeId: 'carbon_saver',
        badgeName: 'Carbon Saver',
        description: 'Logged a recycling or composting carbon offset.',
        earnedAt: new Date().toISOString()
      });
    }

    // 3. Eco Warrior (sustainability score > 85 compiled)
    const compiled = compileCarbonStats(allActs);
    if (!earned.some(b => b.badgeId === 'eco_warrior') && compiled.sustainabilityScore >= 85 && allActs.length >= 5) {
      newBadges.push({
        badgeId: 'eco_warrior',
        badgeName: 'Eco Warrior',
        description: 'Achieved a sustainability score above 85.',
        earnedAt: new Date().toISOString()
      });
    }

    if (newBadges.length > 0) {
      localStorage.setItem(`ecotrack_badges_${user.uid}`, JSON.stringify([...earned, ...newBadges]));
    }
  };

  const checkBadgesFirestore = async () => {
    try {
      const achievementsRef = collection(db, 'achievements');
      const q = query(achievementsRef, where('userId', '==', user.uid));
      const snap = await getDocs(q);
      const earnedIds = [];
      snap.forEach(d => earnedIds.push(d.data().badgeId));

      const addBadgeDoc = async (badgeId, badgeName, desc) => {
        await addDoc(achievementsRef, {
          userId: user.uid,
          badgeId,
          badgeName,
          description: desc,
          earnedAt: new Date()
        });
      };

      if (!earnedIds.includes('green_beginner')) {
        await addBadgeDoc('green_beginner', 'Green Beginner', 'Logged first carbon footprint activity.');
      }

      if (!earnedIds.includes('carbon_saver') && (type === 'recycled' || type === 'compost')) {
        await addBadgeDoc('carbon_saver', 'Carbon Saver', 'Logged a recycling or composting carbon offset.');
      }
    } catch (e) {
      console.warn("Badge logic check skipped due to Firestore index loading:", e.message);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Activity Tracker</h1>
        <p className="text-slate-500 dark:text-zinc-500 text-sm mt-1">
          Select a category, calculate distances using mapping routes, and log daily environmental parameters.
        </p>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-200/50 dark:border-zinc-800/40 overflow-x-auto gap-2 pb-1 scrollbar-thin">
        {Object.entries(tabConfigs).map(([key, config]) => (
          <button 
            key={key}
            onClick={() => handleTabChange(key)}
            className={`flex items-center gap-2 px-5 py-3 border-b-2 font-medium text-sm transition-all cursor-pointer whitespace-nowrap ${
              activeTab === key 
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold' 
                : 'border-transparent text-slate-500 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-300'
            }`}
          >
            <config.icon className="h-4.5 w-4.5" />
            {config.label}
          </button>
        ))}
      </div>

      {/* Grid: Google Maps (if Transportation) & Log Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Columns: Google Maps Route Tool (Only for Transportation) */}
        {activeTab === 'transportation' && (
          <div className="glass-card lg:col-span-7 space-y-6">
            <div className="flex items-center gap-1.5 text-emerald-500">
              <MapPin className="h-5 w-5" />
              <h3 className="font-bold text-base">Route Mapping Estimator</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Enter travel addresses. We will query Google Maps routing coordinates and calculate alternative transit emissions.
            </p>

            <form onSubmit={handleRouteCalculate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="route-origin" className="block text-xs font-semibold mb-1 text-slate-400">ORIGIN ADDRESS</label>
                <input 
                  id="route-origin"
                  type="text" 
                  required 
                  value={origin} 
                  onChange={e => setOrigin(e.target.value)}
                  className="glass-input" 
                  placeholder="e.g. New York Penn Station"
                />
              </div>
              <div>
                <label htmlFor="route-dest" className="block text-xs font-semibold mb-1 text-slate-400">DESTINATION ADDRESS</label>
                <input 
                  id="route-dest"
                  type="text" 
                  required 
                  value={destination} 
                  onChange={e => setDestination(e.target.value)}
                  className="glass-input" 
                  placeholder="e.g. JFK Airport"
                />
              </div>
              <button 
                type="submit" 
                disabled={routeLoading}
                className="btn-secondary sm:col-span-2 py-3 flex items-center justify-center gap-2 text-sm font-semibold border-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/5"
              >
                {routeLoading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent"></span> : 'Calculate Distance'}
              </button>
            </form>

            {routeError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-xl flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" />
                <span>{routeError}</span>
              </div>
            )}

            {/* Route calculations Display */}
            {routeResult && (
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-zinc-800/20">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Routing Comparisons</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Driving option */}
                  {routeResult.routes.driving && (
                    <div className="p-4 bg-slate-100/50 dark:bg-zinc-900/40 border border-slate-200/20 dark:border-zinc-800/20 rounded-xl flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold flex items-center gap-1 text-slate-600 dark:text-zinc-300">
                          <Car className="h-4 w-4" /> Car Trip
                        </span>
                        <span className="text-[10px] text-slate-400">{routeResult.routes.driving.timeLabel}</span>
                      </div>
                      <div className="my-2.5">
                        <span className="text-xl font-bold">{routeResult.routes.driving.co2Emitted}</span>
                        <span className="text-[10px] text-slate-400 ml-1">kg CO₂</span>
                      </div>
                      <button 
                        onClick={() => handleApplyRouteDistance(routeResult.routes.driving.distance, 'car')}
                        className="text-[10px] font-bold text-emerald-500 hover:underline text-left cursor-pointer"
                      >
                        Apply {routeResult.routes.driving.label} Driving →
                      </button>
                    </div>
                  )}

                  {/* Transit option */}
                  {routeResult.routes.transit && (
                    <div className="p-4 bg-slate-100/50 dark:bg-zinc-900/40 border border-slate-200/20 dark:border-zinc-800/20 rounded-xl flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold flex items-center gap-1 text-slate-600 dark:text-zinc-300">
                          <Bus className="h-4 w-4" /> Transit Route
                        </span>
                        <span className="text-[10px] text-slate-400">{routeResult.routes.transit.timeLabel}</span>
                      </div>
                      <div className="my-2.5">
                        <span className="text-xl font-bold">{routeResult.routes.transit.co2Emitted}</span>
                        <span className="text-[10px] text-slate-400 ml-1">kg CO₂</span>
                      </div>
                      <button 
                        onClick={() => handleApplyRouteDistance(routeResult.routes.transit.distance, 'bus')}
                        className="text-[10px] font-bold text-emerald-500 hover:underline text-left cursor-pointer"
                      >
                        Apply {routeResult.routes.transit.label} Transit →
                      </button>
                    </div>
                  )}

                </div>

                {/* Recommendations Callout */}
                {routeResult.recommendations?.length > 0 && (
                  <div className="p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 dark:border-emerald-500/20 rounded-2xl space-y-2">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <Bike className="h-4.5 w-4.5" /> Eco-Friendly Travel Alternatives
                    </span>
                    {routeResult.recommendations.map((rec, i) => (
                      <p key={i} className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                        • {rec.message}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* Right Columns: Activity Log Form */}
        <div className={`glass-card ${activeTab === 'transportation' ? 'lg:col-span-5' : 'lg:col-span-8 lg:col-start-3'}`}>
          <div className="flex items-center gap-1.5 text-emerald-500 mb-6">
            <CheckCircle2 className="h-5 w-5" />
            <h3 className="font-bold text-base">Log {tabConfigs[activeTab].label}</h3>
          </div>

          {success && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2 mb-6" role="alert">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>Activity logged successfully! Check Dashboard updates.</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-xl flex items-center gap-2 mb-6" role="alert">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogSubmit} className="space-y-5">
            <div>
              <label htmlFor="log-date" className="block text-xs font-semibold mb-1 text-slate-400">ACTIVITY DATE</label>
              <input 
                id="log-date"
                type="date" 
                required 
                value={date} 
                onChange={e => setDate(e.target.value)}
                className="glass-input"
              />
            </div>

            <div>
              <label htmlFor="log-type" className="block text-xs font-semibold mb-1 text-slate-400">ACTIVITY SPECIFIC TYPE</label>
              <select 
                id="log-type"
                value={type} 
                onChange={e => setType(e.target.value)}
                className="glass-input cursor-pointer"
              >
                {tabConfigs[activeTab].types.map(t => (
                  <option key={t.key} value={t.key} className="dark:bg-zinc-900">
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="log-value" className="block text-xs font-semibold mb-1 text-slate-400">
                INPUT VALUE ({tabConfigs[activeTab].types.find(t => t.key === type)?.unit})
              </label>
              <input 
                id="log-value"
                type="number" 
                step="any"
                required 
                value={value} 
                onChange={e => setValue(e.target.value)}
                className="glass-input" 
                placeholder="Enter amount"
              />
            </div>

            {/* Live emission preview widget */}
            {value && parseFloat(value) > 0 && (
              <div className="p-4 bg-slate-100/50 dark:bg-zinc-900/40 border border-slate-200/20 dark:border-zinc-800/10 rounded-xl flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-500 dark:text-zinc-400">Emissions preview:</span>
                <span className="font-bold flex items-center gap-1">
                  <Leaf className="h-4 w-4 text-emerald-500" />
                  {calculateEmissions(activeTab, type, parseFloat(value)).toFixed(2)} kg CO₂ equivalents
                </span>
              </div>
            )}

            <button 
              type="submit" 
              disabled={submitting}
              className="btn-primary w-full py-3 flex justify-center items-center gap-2 text-sm mt-8"
            >
              {submitting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span> : 'Log Activity'}
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
