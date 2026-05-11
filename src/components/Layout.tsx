import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, Calendar, Activity, MessageCircle, User, LogOut, Utensils } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

export default function Layout() {
  const { user, profile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Utensils, label: 'Diet', path: '/plans' },
    { icon: Activity, label: 'Workout', path: '/workout' },
    { icon: Calendar, label: 'Tracker', path: '/tracker' },
    { icon: MessageCircle, label: 'AI Help', path: '/ai' },
  ];

  if (!user) return <Outlet />;

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pl-64 bg-lavender-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 border-r border-brand-border pr-8 p-10 z-50">
        <div className="mb-16">
          <h1 className="text-3xl font-serif italic text-brand-purple leading-none mb-1">PCOD</h1>
          <h2 className="text-2xl font-light tracking-[0.2em] text-brand-pink uppercase text-[0.7rem]">Fit & Thin</h2>
        </div>
        
        <nav className="flex-1 space-y-10">
          {navItems.map((item, index) => (
            <Link
              key={item.path}
              to={item.path}
              className="group block cursor-pointer transition-all"
            >
              <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted mb-2">0{index + 1}</p>
              <span className={`text-xl font-serif italic transition-all ${
                location.pathname === item.path 
                  ? 'border-b border-[#4A4A4A] text-[#4A4A4A]' 
                  : 'text-brand-muted hover:text-[#4A4A4A]'
              }`}>
                {item.label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="pt-8 mt-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-[#E3DFF2] border border-white flex items-center justify-center italic font-serif">
              {profile?.displayName?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="text-sm font-semibold">{profile?.displayName || 'User'}</p>
              <p className="text-[10px] uppercase tracking-widest text-brand-muted">Member</p>
            </div>
          </div>
          <button 
            onClick={() => logout().then(() => navigate('/'))}
            className="text-[10px] uppercase tracking-widest text-brand-muted hover:text-red-500 transition-colors font-bold"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-6 left-6 right-6 h-16 glass-card rounded-3xl flex items-center justify-around px-4 z-50">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`p-3 rounded-2xl transition-all ${
              location.pathname === item.path 
                ? 'bg-lavender-500 text-white shadow-md -translate-y-2' 
                : 'text-slate-500'
            }`}
          >
            <item.icon size={24} />
          </Link>
        ))}
        <button onClick={() => logout().then(() => navigate('/'))} className="p-3 text-slate-500">
          <LogOut size={24} />
        </button>
      </nav>

      {/* Main Content */}
      <main className="p-6 md:p-10 max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
