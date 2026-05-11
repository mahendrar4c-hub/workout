import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, addDoc, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Calendar, Plus, Droplets, Activity, Smile, Waves, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Tracker() {
  const { user, profile } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [showLogModal, setShowLogModal] = useState(false);
  const [newLog, setNewLog] = useState({
    weight: '',
    mood: 'Happy',
    energy: '5',
    symptoms: [] as string[]
  });

  const moods = ['Happy', 'Calm', 'Anxious', 'Tired', 'Emotional'];
  const pcosSymptoms = ['Bloating', 'Cramps', 'Acne', 'Headache', 'Hair Loss'];

  useEffect(() => {
    if (user) fetchLogs();
  }, [user]);

  const fetchLogs = async () => {
    const q = query(
      collection(db, `users/${user!.uid}/logs`),
      orderBy('date', 'desc'),
      limit(10)
    );
    const snapshot = await getDocs(q);
    const fetchedLogs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setLogs(fetchedLogs);
  };

  const chartData = [...logs].reverse().map(log => ({
    date: new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    weight: log.weight
  }));

  const getCycleInfo = () => {
    if (!profile?.lastPeriodDate) return { nextDate: 'Set date', day: '?', phase: 'Update Data' };
    
    const lastDate = new Date(profile.lastPeriodDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - lastDate.getTime());
    const dayOfCycle = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) % 28;
    
    const nextDate = new Date(lastDate);
    nextDate.setDate(lastDate.getDate() + 28);
    
    let phase = 'Follicular';
    if (dayOfCycle > 14 && dayOfCycle <= 22) phase = 'Luteal';
    else if (dayOfCycle > 22) phase = 'Menstrual';
    else if (dayOfCycle > 10 && dayOfCycle <= 14) phase = 'Ovulatory';

    return {
      nextDate: nextDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      day: dayOfCycle,
      phase
    };
  };

  const cycleInfo = getCycleInfo();

  const handleLogSubmit = async () => {
    await addDoc(collection(db, `users/${user!.uid}/logs`), {
      ...newLog,
      date: new Date().toISOString(),
      weight: Number(newLog.weight)
    });
    setShowLogModal(false);
    fetchLogs();
  };

  const toggleSymptom = (s: string) => {
    setNewLog(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(s)
        ? prev.symptoms.filter(item => item !== s)
        : [...prev.symptoms, s]
    }));
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <p className="editorial-label mb-2">Metrics & Journey</p>
          <h1 className="text-4xl font-serif italic text-brand-purple">Health Tracker</h1>
        </div>
        <button
          onClick={() => setShowLogModal(true)}
          className="bg-brand-purple text-white p-5 rounded-full shadow-lg shadow-brand-purple/20 hover:scale-105 transition-all"
        >
          <Plus size={24} />
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-card p-10 rounded-[40px] space-y-8 flex flex-col justify-between">
           <div className="space-y-2">
             <p className="editorial-label text-brand-pink">Weight Improvement</p>
             <h3 className="text-3xl font-serif italic mb-2 flex items-center gap-2">
                Progress Trend <TrendingUp size={20} className="text-brand-purple" />
             </h3>
           </div>
           
           <div className="h-48 w-full">
              {logs.length > 1 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis 
                      dataKey="date" 
                      hide={false} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: '#A89CB8' }}
                    />
                    <YAxis 
                      hide={true} 
                      domain={['dataMin - 1', 'dataMax + 1']}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                      labelStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="weight" 
                      stroke="#8A76B8" 
                      strokeWidth={3} 
                      dot={{ r: 4, fill: '#8A76B8', strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-brand-muted italic font-serif opacity-60">
                   <p>Log weight for 2+ days</p>
                   <p className="text-[8px] uppercase tracking-widest not-italic font-sans mt-2">To visualize trends</p>
                </div>
              )}
           </div>
        </div>

        <div className="glass-card p-10 rounded-[40px] space-y-8 flex flex-col justify-between">
           <div className="space-y-2">
             <p className="editorial-label text-brand-pink">Cycle Forecast</p>
             <h3 className="text-3xl font-serif italic mb-2 flex items-center gap-2">
                {cycleInfo.phase} Phase
             </h3>
           </div>
           
           <div className="flex items-end justify-between border-b border-brand-border pb-6">
              <div>
                 <p className="editorial-label text-brand-muted mb-1">Estimated Period</p>
                 <p className="text-4xl font-serif italic">{cycleInfo.nextDate}</p>
              </div>
              <div className="w-12 h-12 bg-white/40 rounded-full flex items-center justify-center border border-white">
                 <Calendar className="text-brand-purple" />
              </div>
           </div>
           
           <div className="space-y-3">
              <div className="flex justify-between editorial-label text-[8px]">
                <span>Day {cycleInfo.day}</span>
                <span>Day 28</span>
              </div>
              <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-brand-pink shadow-[0_0_10px_rgba(244,114,182,0.5)] transition-all duration-1000" 
                   style={{ width: `${(Number(cycleInfo.day) / 28) * 100}%` }}
                 />
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-1 gap-8">
        <div className="glass-card p-10 rounded-[40px] space-y-6">
           <p className="editorial-label text-brand-pink">Journal History</p>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2">
              {logs.length > 0 ? logs.map((log: any) => (
                <div key={log.id} className="flex items-center justify-between py-3 border-b border-white/40 group hover:border-brand-purple transition-all">
                  <div>
                    <p className="font-serif italic text-lg text-[#4A4A4A]">{new Date(log.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</p>
                    <p className="editorial-label text-[8px] mt-1">{log.mood} • {log.energy}/10 Energy</p>
                  </div>
                  <p className="text-2xl font-serif italic text-brand-purple">{log.weight}<span className="text-[10px] ml-1 uppercase font-sans font-bold not-italic">kg</span></p>
                </div>
              )) : (
                <p className="text-brand-muted italic font-serif text-center py-10 col-span-full">Your health story begins here.</p>
              )}
           </div>
        </div>
      </div>

      {showLogModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card max-w-sm w-full p-8 rounded-[40px] space-y-6"
          >
            <h2 className="text-2xl font-bold text-center">Daily Log</h2>
            
            <div className="space-y-4">
               <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">Weight (kg)</label>
                  <input 
                    type="number"
                    value={newLog.weight}
                    onChange={e => setNewLog({...newLog, weight: e.target.value})}
                    className="w-full bg-white/50 border border-brand-border rounded-2xl p-4 mt-2 focus:outline-none"
                    placeholder="e.g. 64.5"
                  />
               </div>

               <div>
                  <label className="text-xs font-bold text-slate-400 uppercase">Mood</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {moods.map(m => (
                      <button
                        key={m}
                        onClick={() => setNewLog({...newLog, mood: m})}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          newLog.mood === m ? 'bg-brand-purple text-white shadow-md' : 'bg-white border border-brand-border text-brand-muted'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
               </div>

               <div>
                 <label className="text-xs font-bold text-slate-400 uppercase">Symptoms</label>
                 <div className="flex flex-wrap gap-2 mt-2">
                    {pcosSymptoms.map(s => (
                      <button
                        key={s}
                        onClick={() => toggleSymptom(s)}
                        className={`px-3 py-2 rounded-xl text-[10px] font-bold transition-all border ${
                          newLog.symptoms.includes(s) 
                            ? 'bg-brand-pink text-white border-brand-pink' 
                            : 'bg-white border-brand-border text-brand-muted'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                 </div>
               </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button 
                onClick={() => setShowLogModal(false)}
                className="flex-1 bg-slate-100 text-slate-500 py-4 rounded-2xl font-bold"
              >
                Cancel
              </button>
              <button 
                onClick={handleLogSubmit}
                className="flex-1 bg-brand-purple text-white py-4 rounded-2xl font-bold shadow-lg shadow-brand-purple/20"
              >
                Save Log
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
