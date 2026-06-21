import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { api } from '../services/api.js';
import { compileCarbonStats } from '../utils/calculations.js';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { EcoPieChart, EcoLineChart } from '../components/EcoCharts.jsx';
import { 
  BarChart3, 
  Download, 
  FileText, 
  Calendar, 
  Search, 
  ChevronRight,
  ChevronLeft,
  Filter,
  Sparkles,
  Info,
  Leaf
} from 'lucide-react';

export default function Reports() {
  const { user, isMock, db } = useAuth();

  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [stats, setStats] = useState(null);
  
  // Filtering state
  const [filterType, setFilterType] = useState('all'); // all, week, month, custom
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState({ pdf: false, csv: false });

  // Pagination for logs table
  const [currentPage, setCurrentPage] = useState(1);
  const logsPerPage = 10;

  // Load activities
  useEffect(() => {
    async function loadActivities() {
      try {
        setLoading(true);
        let list = [];

        if (isMock) {
          const localActs = localStorage.getItem(`ecotrack_activities_${user.uid}`);
          list = localActs ? JSON.parse(localActs) : [];
        } else {
          const actsRef = collection(db, 'activities');
          const q = query(
            actsRef,
            where('userId', '==', user.uid)
          );
          const snap = await getDocs(q);
          snap.forEach(doc => {
            list.push({ id: doc.id, ...doc.data() });
          });
        }
        
        // Sort chronologically desc
        list.sort((a,b) => new Date(b.date) - new Date(a.date));
        setActivities(list);
        applyFilter(list, 'all', '', '');

      } catch (err) {
        console.error("Failed loading activities for reports:", err);
      } finally {
        setLoading(false);
      }
    }
    loadActivities();
  }, [user.uid, isMock, db]);

  const applyFilter = (allActs, type, sDate, eDate) => {
    let result = [...allActs];
    const today = new Date();

    if (type === 'week') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 7);
      result = allActs.filter(a => new Date(a.date) >= sevenDaysAgo);
    } else if (type === 'month') {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(today.getDate() - 30);
      result = allActs.filter(a => new Date(a.date) >= thirtyDaysAgo);
    } else if (type === 'custom') {
      if (sDate) {
        result = result.filter(a => new Date(a.date) >= new Date(sDate));
      }
      if (eDate) {
        result = result.filter(a => new Date(a.date) <= new Date(eDate));
      }
    }

    setFilteredActivities(result);
    setStats(compileCarbonStats(result));
    setCurrentPage(1); // reset pagination
  };

  const handleFilterChange = (type) => {
    setFilterType(type);
    applyFilter(activities, type, startDate, endDate);
  };

  const handleCustomSearch = (e) => {
    e.preventDefault();
    applyFilter(activities, 'custom', startDate, endDate);
  };

  // Export report PDF or CSV
  const handleExport = async (format) => {
    try {
      setExporting(prev => ({ ...prev, [format]: true }));
      let dateRangeLabel = 'All_Time';
      if (filterType === 'week') dateRangeLabel = 'Last_7_Days';
      if (filterType === 'month') dateRangeLabel = 'Last_30_Days';
      if (filterType === 'custom') dateRangeLabel = `${startDate || 'Start'}_to_${endDate || 'End'}`;

      const userProfile = {
        name: user.displayName,
        email: user.email
      };

      await api.downloadReport(
        format, 
        stats, 
        filteredActivities, 
        dateRangeLabel, 
        userProfile, 
        user.token
      );
    } catch (err) {
      console.error(`Export ${format} failed:`, err);
    } finally {
      setExporting(prev => ({ ...prev, [format]: false }));
    }
  };

  // Pagination helpers
  const indexOfLastLog = currentPage * logsPerPage;
  const indexOfFirstLog = indexOfLastLog - logsPerPage;
  const currentLogs = filteredActivities.slice(indexOfFirstLog, indexOfLastLog);
  const totalPages = Math.ceil(filteredActivities.length / logsPerPage);

  // --- Charts Formatting ---
  
  // Pie chart
  const pieData = [
    ["Category", "CO2 (kg)"],
    ["Transportation", stats?.breakdown?.transportation || 0],
    ["Energy", stats?.breakdown?.energy || 0],
    ["Food", stats?.breakdown?.food || 0],
    ["Water", stats?.breakdown?.water || 0],
    ["Waste", Math.max(0, stats?.breakdown?.waste || 0)]
  ];

  // Bar chart over time (compiled by date)
  const getTimelineChartData = () => {
    const sorted = [...filteredActivities].sort((a,b) => new Date(a.date) - new Date(b.date));
    const datesMap = {};
    sorted.forEach(a => {
      datesMap[a.date] = (datesMap[a.date] || 0) + a.co2Emitted;
    });

    const data = [["Date", "Emissions (kg CO2)"]];
    Object.entries(datesMap).forEach(([date, val]) => {
      data.push([date, parseFloat(val.toFixed(2))]);
    });

    if (data.length === 1) {
      data.push(["No Data", 0]);
    }
    return data;
  };

  const lineOptions = {
    curveType: "function",
    backgroundColor: "transparent",
    colors: ["#10b981"],
    legend: { position: "none" },
    hAxis: { 
      textStyle: { color: document.body.classList.contains('dark') ? '#a1a1aa' : '#4b5563' },
      gridlines: { color: "transparent" }
    },
    vAxis: { 
      gridlines: { color: document.body.classList.contains('dark') ? '#27272a' : '#f1f5f9' },
      textStyle: { color: document.body.classList.contains('dark') ? '#a1a1aa' : '#4b5563' } 
    },
    chartArea: { width: "85%", height: "80%" }
  };

  const pieOptions = {
    pieHole: 0.3,
    backgroundColor: "transparent",
    colors: ["#10b981", "#0ea5e9", "#f59e0b", "#3b82f6", "#8b5cf6"],
    legend: { textStyle: { color: document.body.classList.contains('dark') ? '#a1a1aa' : '#4b5563' } },
    chartArea: { width: "90%", height: "80%" }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600"></div>
          <p className="text-sm font-semibold text-slate-500">Loading Report Analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Reports & Analytics</h1>
          <p className="text-slate-500 dark:text-zinc-500 text-sm mt-1">
            Analyze historical carbon footprints, filter records, and export files.
          </p>
        </div>
        
        {/* Export buttons */}
        <div className="flex gap-3">
          <button 
            onClick={() => handleExport('pdf')}
            disabled={exporting.pdf || filteredActivities.length === 0}
            className="btn-secondary py-2.5 flex items-center gap-1.5 text-xs font-semibold hover:border-emerald-500 hover:text-emerald-500"
          >
            {exporting.pdf ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-400 border-t-transparent"></span> : <FileText className="h-4 w-4" />}
            Export PDF
          </button>
          <button 
            onClick={() => handleExport('csv')}
            disabled={exporting.csv || filteredActivities.length === 0}
            className="btn-secondary py-2.5 flex items-center gap-1.5 text-xs font-semibold hover:border-sky-500 hover:text-sky-500"
          >
            {exporting.csv ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-400 border-t-transparent"></span> : <Download className="h-4 w-4" />}
            Export CSV
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="glass-card p-5 flex flex-col md:flex-row gap-6 justify-between items-center">
        <div className="flex items-center gap-2 border border-slate-200/50 dark:border-zinc-800/40 p-1 rounded-xl bg-slate-50/50 dark:bg-zinc-950/20 w-full md:w-auto">
          {[
            { key: 'all', label: 'All Time' },
            { key: 'week', label: 'Last 7 Days' },
            { key: 'month', label: 'Last 30 Days' },
            { key: 'custom', label: 'Custom Range' }
          ].map(f => (
            <button 
              key={f.key}
              onClick={() => handleFilterChange(f.key)}
              className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterType === f.key 
                  ? 'bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 shadow-sm border border-slate-100 dark:border-zinc-800/50' 
                  : 'text-slate-500 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Custom Date Form */}
        {filterType === 'custom' && (
          <form onSubmit={handleCustomSearch} className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input 
                type="date" 
                required
                value={startDate} 
                onChange={e => setStartDate(e.target.value)}
                className="glass-input pl-9 py-2 text-xs w-36" 
                aria-label="Start Date"
              />
            </div>
            <span className="text-slate-400 text-xs">to</span>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input 
                type="date" 
                required
                value={endDate} 
                onChange={e => setEndDate(e.target.value)}
                className="glass-input pl-9 py-2 text-xs w-36" 
                aria-label="End Date"
              />
            </div>
            <button type="submit" className="btn-primary py-2 px-3.5 text-xs rounded-xl flex items-center gap-1">
              <Search className="h-3.5 w-3.5" />
              Apply
            </button>
          </form>
        )}
      </div>

      {/* Grid of Analytics Charts */}
      {filteredActivities.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Line Chart: Carbon Emissions Trend */}
          <div className="glass-card">
            <div className="flex items-center gap-1.5 mb-4">
              <BarChart3 className="h-4.5 w-4.5 text-emerald-500" />
              <h3 className="text-base font-bold">Emissions Trend Over Time</h3>
            </div>
            <div className="h-64 flex items-center justify-center">
              <EcoLineChart data={getTimelineChartData()} />
            </div>
          </div>

          {/* Pie Chart: Emissions Breakdown */}
          <div className="glass-card">
            <div className="flex items-center gap-1.5 mb-4">
              <Filter className="h-4.5 w-4.5 text-emerald-500" />
              <h3 className="text-base font-bold">Category Breakdown</h3>
            </div>
            <div className="h-64 flex items-center justify-center">
              <EcoPieChart data={pieData} />
            </div>
          </div>

        </div>
      ) : (
        <div className="glass-card py-20 text-center text-slate-400">
          <Info className="h-10 w-10 mx-auto mb-2 text-slate-300 dark:text-zinc-800" />
          <p className="text-sm">No carbon activity records found matching filters.</p>
        </div>
      )}

      {/* Activity Log Table Card */}
      {filteredActivities.length > 0 && (
        <div className="glass-card">
          <h3 className="text-base font-bold mb-6">Activity Log Registry</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200/50 dark:border-zinc-800/40 text-slate-400 dark:text-zinc-500 font-semibold text-xs uppercase tracking-wider">
                  <th className="pb-3">Log Date</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Activity Type</th>
                  <th className="pb-3">Logged Input</th>
                  <th className="pb-3 text-right">CO₂ (kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-900/30">
                {currentLogs.map((act) => (
                  <tr key={act.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/20">
                    <td className="py-3 text-xs">{act.date}</td>
                    <td className="py-3">
                      <span className="capitalize text-xs font-semibold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                        {act.category}
                      </span>
                    </td>
                    <td className="py-3 text-xs font-medium">{act.type}</td>
                    <td className="py-3 text-xs text-slate-500 dark:text-zinc-400">{act.value} {act.unit}</td>
                    <td className={`py-3 text-right font-semibold text-xs ${parseFloat(act.co2Emitted) < 0 ? 'text-emerald-500' : 'text-slate-700 dark:text-zinc-300'}`}>
                      {parseFloat(act.co2Emitted).toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800/10">
              <span className="text-xs text-slate-400">
                Showing page {currentPage} of {totalPages} ({filteredActivities.length} logs)
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200/50 dark:border-zinc-800/50 hover:bg-slate-50 dark:hover:bg-zinc-900 text-slate-500 dark:text-zinc-400 disabled:opacity-50 cursor-pointer"
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200/50 dark:border-zinc-800/50 hover:bg-slate-50 dark:hover:bg-zinc-900 text-slate-500 dark:text-zinc-400 disabled:opacity-50 cursor-pointer"
                  aria-label="Next Page"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
