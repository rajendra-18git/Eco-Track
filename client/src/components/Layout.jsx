import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { 
  LayoutDashboard, 
  PlusCircle, 
  BarChart3, 
  Award, 
  Sparkles, 
  User, 
  BookOpen, 
  Mail, 
  ShieldAlert, 
  LogOut, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Flame, 
  Leaf 
} from 'lucide-react';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('ecotrack_theme') === 'dark' || 
      (!('ecotrack_theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Apply theme class to body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('ecotrack_theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('ecotrack_theme', 'light');
    }
  }, [darkMode]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (e) {
      console.error("Logout failed:", e);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Activity Tracker', path: '/tracker', icon: PlusCircle },
    { name: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
    { name: 'Goals & Achievements', path: '/goals', icon: Award },
    { name: 'AI Sustainability Advisor', path: '/advisor', icon: Sparkles },
    { name: 'Profile Settings', path: '/settings', icon: User },
    { name: 'About Sustainability', path: '/about', icon: BookOpen },
    { name: 'Contact', path: '/contact', icon: Mail },
  ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin Dashboard', path: '/admin', icon: ShieldAlert });
  }

  const activeClass = (path) => 
    location.pathname === path 
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-r-4 border-emerald-500 font-semibold' 
      : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900/50 hover:text-slate-900 dark:hover:text-zinc-200';

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 transition-colors duration-300">
      
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 glass border-r border-slate-200/50 dark:border-zinc-800/40 fixed h-full z-20">
        {/* Brand Logo */}
        <div className="h-16 flex items-center gap-2 px-6 border-b border-slate-200/40 dark:border-zinc-800/30">
          <Leaf className="h-6 w-6 text-emerald-500 fill-emerald-500/10" />
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-emerald-500 to-sky-600 bg-clip-text text-transparent">
            EcoTrack
          </span>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <Link 
              key={item.name} 
              to={item.path} 
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-150 text-sm ${activeClass(item.path)}`}
            >
              <item.icon className="h-4.5 w-4.5" />
              {item.name}
            </Link>
          ))}
        </nav>

        {/* User Card & Settings */}
        <div className="p-4 border-t border-slate-200/40 dark:border-zinc-800/30">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-100/50 dark:bg-zinc-900/40 border border-slate-200/20 dark:border-zinc-800/10 mb-4">
            <div className="h-9 w-9 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">
              {user?.displayName ? user.displayName.substring(0,2).toUpperCase() : 'US'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate text-slate-800 dark:text-zinc-200">{user?.displayName}</p>
              <p className="text-[10px] text-slate-500 dark:text-zinc-500 truncate">{user?.email}</p>
            </div>
            {user?.streakCount > 0 && (
              <div className="flex items-center gap-0.5 text-orange-500" title={`${user.streakCount} Day Streak`}>
                <Flame className="h-4 w-4 fill-orange-500/20 animate-pulse" />
                <span className="text-xs font-bold">{user.streakCount}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between px-2">
            {/* Theme Toggle */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 transition-colors duration-200 cursor-pointer"
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Logout */}
            <button 
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 font-medium py-2 px-3 rounded-lg hover:bg-rose-500/5 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <div className="lg:hidden flex justify-between items-center h-16 px-6 glass border-b border-slate-200/50 dark:border-zinc-800/40 fixed top-0 w-full z-30">
        <div className="flex items-center gap-2">
          <Leaf className="h-6 w-6 text-emerald-500" />
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-emerald-500 to-sky-600 bg-clip-text text-transparent">
            EcoTrack
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 cursor-pointer"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>
          <button 
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 cursor-pointer"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 transition-opacity" onClick={() => setMobileOpen(false)}>
          <aside className="w-64 glass h-full flex flex-col border-r border-slate-200/50 dark:border-zinc-800/40" onClick={(e) => e.stopPropagation()}>
            <div className="h-16 flex items-center gap-2 px-6 border-b border-slate-200/40 dark:border-zinc-800/30">
              <Leaf className="h-6 w-6 text-emerald-500" />
              <span className="text-xl font-bold bg-gradient-to-r from-emerald-500 to-sky-600 bg-clip-text text-transparent">
                EcoTrack
              </span>
            </div>
            
            <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => (
                <Link 
                  key={item.name} 
                  to={item.path} 
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm ${activeClass(item.path)}`}
                >
                  <item.icon className="h-4.5 w-4.5" />
                  {item.name}
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t border-slate-200/40 dark:border-zinc-800/30">
              <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-100/50 dark:bg-zinc-900/40 mb-4">
                <div className="h-9 w-9 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">
                  {user?.displayName ? user.displayName.substring(0,2).toUpperCase() : 'US'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate text-slate-800 dark:text-zinc-200">{user?.displayName}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 text-rose-500 py-2.5 rounded-xl border border-rose-500/10 hover:bg-rose-500/5 transition-all text-sm font-semibold cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 pt-16 lg:pt-0">
        <main className="flex-1 p-6 lg:p-10 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>

    </div>
  );
}
