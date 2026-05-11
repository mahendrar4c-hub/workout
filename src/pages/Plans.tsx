import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { generatePersonalizedPlan } from '../services/gemini';
import { collection, query, where, getDocs, addDoc, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Sparkles, Activity, Utensils, RefreshCw, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import Markdown from 'react-markdown';

export default function Plans() {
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
        where('type', '==', 'diet'),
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
      const content = await generatePersonalizedPlan(profile, 'diet');
      const newPlan = {
        type: 'diet',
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
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="editorial-label mb-2">Nourishment Guide</p>
          <h1 className="text-4xl font-serif italic text-brand-purple">Meal Plans</h1>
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
                <p className="font-bold text-lg text-brand-purple italic">Curating your nourishment...</p>
                <p className="text-slate-500 text-sm font-serif italic">Analyzing your profile for optimal hormone balance.</p>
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
                 <Utensils size={40} className="text-brand-pink" />
              </div>
              <div className="text-center max-w-xs">
                <h3 className="text-xl font-bold mb-2">No diet plan yet</h3>
                <p className="text-slate-500 mb-6 font-medium font-serif italic">Ready to heal from within? Let our AI coach create your hormone-balanced meal plan.</p>
                <button
                  onClick={handleGenerate}
                  className="bg-brand-purple text-white w-full py-4 rounded-2xl font-bold shadow-xl shadow-brand-purple/20"
                >
                  Generate Diet Plan
                </button>
              </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
