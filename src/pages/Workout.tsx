import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { generatePersonalizedPlan } from '../services/gemini';
import { collection, query, where, getDocs, addDoc, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Activity, RefreshCw, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import Markdown from 'react-markdown';

export default function Workout() {
  const { user, profile } = useAuth();
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (user) fetchPlan();
  }, [user]);

  const fetchPlan = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, `users/${user!.uid}/plans`),
        where('type', '==', 'workout'),
        orderBy('generatedAt', 'desc'),
        limit(1)
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        setPlan(snapshot.docs[0].data());
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const content = await generatePersonalizedPlan(profile, 'workout');
      const newPlan = {
        type: 'workout',
        content,
        generatedAt: new Date().toISOString(),
      };
      await addDoc(collection(db, `users/${user!.uid}/plans`), newPlan);
      setPlan(newPlan);
    } catch (error) {
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><Loader2 className="animate-spin text-brand-purple" size={40} /></div>;

  return (
    <div className="space-y-12">
      <header className="flex items-center justify-between">
        <div>
          <p className="editorial-label mb-2">Active Living</p>
          <h1 className="text-4xl font-serif italic text-brand-purple">Movement Guide</h1>
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 md:p-12 rounded-[40px] min-h-[400px]"
      >
        {generating ? (
          <div className="flex flex-col items-center justify-center h-full py-20 space-y-4">
             <div className="w-16 h-16 bg-brand-purple/10 rounded-full flex items-center justify-center">
                <Loader2 className="animate-spin text-brand-purple" size={32} />
             </div>
             <div className="text-center">
                <p className="font-bold text-lg text-brand-purple italic">Designing your movement flow...</p>
                <p className="text-slate-500 text-sm italic font-serif">Tailoring yoga and exercise to your cycle.</p>
             </div>
          </div>
        ) : plan ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-brand-border pb-4 mb-6">
               <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase">
                  <RefreshCw size={14} /> Updated {new Date(plan.generatedAt).toLocaleDateString()}
               </div>
               <button 
                 onClick={handleGenerate}
                 className="text-brand-purple text-xs font-bold hover:underline"
                >
                  Regenerate
                </button>
            </div>
            <div className="markdown-body prose prose-slate max-w-none font-serif italic text-lg leading-relaxed">
              <Markdown>{plan.content}</Markdown>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
              <div className="w-20 h-20 bg-brand-pink/10 rounded-full flex items-center justify-center">
                 <Activity size={40} className="text-brand-pink" />
              </div>
              <div className="text-center max-w-xs">
                <h3 className="text-xl font-bold mb-2">No workout guide yet</h3>
                <p className="text-slate-500 mb-6 font-medium">Ready to move with intention? Let our coach design your yoga and exercise guide.</p>
                <button
                  onClick={handleGenerate}
                  className="bg-brand-purple text-white w-full py-4 rounded-2xl font-bold shadow-xl shadow-brand-purple/20"
                >
                  Generate Movement Guide
                </button>
              </div>
          </div>
        )}
      </motion.div>

      {!generating && (
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="space-y-6"
        >
          <div className="flex items-center gap-2 px-2">
            <p className="editorial-label text-brand-pink">Essential Foundations</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Badhakonasana',
                alias: 'Butterfly Pose',
                benefit: 'Stimulates ovaries & improves circulation',
                image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=400'
              },
              {
                name: 'Supta Baddha Konasana',
                alias: 'Reclining Butterfly',
                benefit: 'Deep relaxation & pelvic blood flow',
                image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=400'
              },
              {
                name: 'Bhujangasana',
                alias: 'Cobra Pose',
                benefit: 'Massages internal organs & spine',
                image: 'https://images.unsplash.com/photo-1552196564-972b46f59044?auto=format&fit=crop&q=80&w=400'
              }
            ].map((pose, idx) => (
              <div key={idx} className="glass-card overflow-hidden group">
                <div className="h-40 overflow-hidden relative">
                  <img 
                    src={pose.image} 
                    alt={pose.name} 
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <p className="absolute bottom-2 left-4 text-white font-serif italic">{pose.alias}</p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-bold text-brand-purple uppercase tracking-widest mb-1">{pose.name}</p>
                  <p className="text-[10px] text-slate-500 italic font-serif leading-relaxed">{pose.benefit}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
