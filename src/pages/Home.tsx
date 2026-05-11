import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { ArrowRight, Sparkles, Heart, Activity, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const { user, profile, login } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full"
        >
          <div className="mb-8 relative">
            <img 
              src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800" 
              alt="PCOD Fit & Thin" 
              className="rounded-3xl shadow-2xl w-full aspect-video object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-6 -right-6 glass-card p-6 rounded-3xl hidden md:block">
              <Sparkles className="text-peach-200 mb-2" size={32} />
              <p className="text-sm font-semibold">AI-Powered<br/>Health Companion</p>
            </div>
          </div>
          
          <h1 className="text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
            Heal <span className="text-brand-purple">Naturally</span>. <br/> Feel Beautiful.
          </h1>
          <p className="text-lg text-slate-600 mb-10 max-w-lg mx-auto">
            Your personal companion for managing PCOD & PCOS through science-backed AI guidance, 
            natural weight loss, and mindful habits.
          </p>

          <button
            onClick={login}
            className="bg-brand-purple-dark text-white px-10 py-4 rounded-full text-lg font-bold shadow-xl shadow-brand-purple/20 hover:scale-105 transition-all flex items-center gap-3 mx-auto group"
          >
            Start Your Journey
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>
    );
  }

  if (profile && !profile.onboardingCompleted) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <div className="glass-card p-8 rounded-3xl text-center max-w-md">
          <Heart className="text-brand-pink mx-auto mb-4" size={48} />
          <h2 className="text-2xl font-bold mb-4">Welcome, {profile.displayName}!</h2>
          <p className="text-slate-600 mb-8">
            To create your personalized fitness and diet plan, we need to know a little more about you.
          </p>
          <button
            onClick={() => navigate('/onboarding')}
            className="w-full bg-brand-purple text-white py-3 rounded-2xl font-bold shadow-lg"
          >
            Complete Onboarding
          </button>
        </div>
      </div>
    );
  }

  const cycleInfo = (() => {
    if (!profile?.lastPeriodDate) return { nextDate: '?', daysUntil: '?' };
    const lastDate = new Date(profile.lastPeriodDate);
    const nextDate = new Date(lastDate);
    nextDate.setDate(lastDate.getDate() + 28);
    const today = new Date();
    const diffTime = nextDate.getTime() - today.getTime();
    const daysUntil = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return { daysUntil: daysUntil > 0 ? daysUntil : 'Due', weight: profile.weight || '--' };
  })();

  return (
    <div className="space-y-12">
      <header className="flex items-center justify-between">
        <div>
          <p className="editorial-label mb-2">Welcome Back</p>
          <h1 className="text-4xl font-serif italic text-brand-purple">Hello, {profile?.displayName?.split(' ')[0]} 🌸</h1>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="glass-card p-10 flex-1 relative overflow-hidden">
          <div className="absolute -top-4 -right-4 bg-brand-pink/10 text-brand-pink px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">
            Daily Intent
          </div>
          <h3 className="text-4xl font-serif mb-6 leading-tight italic">Nurture <br/>Your Balance</h3>
          <p className="text-slate-500 mb-8 max-w-md leading-loose italic font-serif">
            "Focus on high-fiber nourishment today to maintain steady insulin levels and support your natural rhythm."
          </p>
          
          <div className="grid grid-cols-2 gap-8 mt-4">
            <div className="border-l-2 border-[#E3DFF2] pl-6">
              <p className="editorial-label mb-1 text-[8px]">Morning</p>
              <p className="font-serif text-lg italic">Anti-inflammatory Tea</p>
              <p className="text-[10px] text-brand-pink mt-2 uppercase tracking-widest">+ Inositol</p>
            </div>
            <div className="border-l-2 border-[#E3DFF2] pl-6">
              <p className="editorial-label mb-1 text-[8px]">Workout</p>
              <p className="font-serif text-lg italic">Gentle Yoga Flow</p>
              <p className="text-[10px] text-brand-pink mt-2 uppercase tracking-widest">Low Cortisol</p>
            </div>
          </div>

          <div className="mt-12 p-6 bg-white/60 rounded-2xl flex items-center justify-between">
            <div>
              <p className="editorial-label mb-1">Next Step</p>
              <p className="text-2xl font-serif italic">Review Diet Plan</p>
            </div>
            <button 
              onClick={() => navigate('/plans')}
              className="bg-brand-purple text-white px-8 py-3 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold shadow-lg shadow-brand-purple/20 hover:scale-105 transition-all"
            >
              Begin
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-8 bg-white/20">
             <p className="editorial-label mb-4">Cycle Insights</p>
             <div className="flex items-end justify-between">
                <div>
                   <p className="text-7xl font-serif text-brand-purple italic">{cycleInfo.daysUntil}</p>
                   <p className="editorial-label text-brand-pink">Days Until Cycle</p>
                </div>
                <div className="text-right">
                   <p className="text-7xl font-serif text-brand-purple italic">{cycleInfo.weight}</p>
                   <p className="editorial-label text-brand-pink">Current Weight (kg)</p>
                </div>
             </div>
          </div>

          <div className="glass-card p-8 bg-gradient-to-b from-brand-pink/5 to-white/10 flex-1">
            <p className="editorial-label mb-6">Daily Pillars</p>
            <ul className="space-y-6">
              {[
                { label: '8hr Restful Sleep', done: true },
                { label: 'Hormone Balanced Meals', done: true },
                { label: '10k Steps Walk', done: false },
                { label: 'Gratitude Journal', done: false }
              ].map((habit, idx) => (
                <li key={idx} className={`flex items-center gap-4 ${!habit.done ? 'opacity-40' : ''}`}>
                  <div className={`w-4 h-4 rounded-full border border-brand-purple flex items-center justify-center p-0.5`}>
                    {habit.done && <div className="w-full h-full bg-brand-purple rounded-full" />}
                  </div>
                  <span className={`text-sm font-medium tracking-wide ${!habit.done ? 'italic font-serif' : ''}`}>
                    {habit.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
