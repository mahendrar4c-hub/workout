import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';

export default function Onboarding() {
  const { updateProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    age: '',
    weight: '',
    height: '',
    pcodSymptoms: [] as string[],
    goal: 'weight_loss',
    lastPeriodDate: ''
  });

  const symptoms = [
    'Irregular Periods',
    'Weight Gain',
    'Acne',
    'Hair Thinning',
    'Mood Swings',
    'Fatigue',
    'Insulin Resistance'
  ];

  const handleNext = () => step < 3 ? setStep(step + 1) : handleSubmit();

  const handleSubmit = async () => {
    await updateProfile({
      ...formData,
      age: Number(formData.age),
      weight: Number(formData.weight),
      height: Number(formData.height),
      onboardingCompleted: true
    });
    navigate('/');
  };

  const toggleSymptom = (s: string) => {
    setFormData(prev => ({
      ...prev,
      pcodSymptoms: prev.pcodSymptoms.includes(s)
        ? prev.pcodSymptoms.filter(item => item !== s)
        : [...prev.pcodSymptoms, s]
    }));
  };

  return (
    <div className="max-w-md mx-auto space-y-8 py-10">
      <div className="flex gap-2 justify-center mb-10">
        {[1, 2, 3].map(i => (
          <div key={i} className={`h-2 w-12 rounded-full transition-all ${i <= step ? 'bg-brand-purple' : 'bg-brand-border'}`} />
        ))}
      </div>

      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-card p-8 rounded-3xl"
      >
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Health Profile</h2>
            <p className="text-slate-500">Let's start with the basics.</p>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Age</label>
                <input 
                  type="number" 
                  value={formData.age}
                  onChange={e => setFormData({...formData, age: e.target.value})}
                  className="w-full bg-white/50 border border-brand-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
                  placeholder="e.g. 25"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Weight (kg)</label>
                  <input 
                    type="number" 
                    value={formData.weight}
                    onChange={e => setFormData({...formData, weight: e.target.value})}
                    className="w-full bg-white/50 border border-brand-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
                    placeholder="e.g. 65"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Height (cm)</label>
                  <input 
                    type="number" 
                    value={formData.height}
                    onChange={e => setFormData({...formData, height: e.target.value})}
                    className="w-full bg-white/50 border border-brand-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
                    placeholder="e.g. 165"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Last Period Start Date</label>
                <input 
                  type="date" 
                  value={formData.lastPeriodDate}
                  onChange={e => setFormData({...formData, lastPeriodDate: e.target.value})}
                  className="w-full bg-white/50 border border-brand-border rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Symptoms</h2>
            <p className="text-slate-500">Select any symptoms you are experiencing.</p>
            <div className="grid grid-cols-2 gap-3">
              {symptoms.map(s => (
                <button
                  key={s}
                  onClick={() => toggleSymptom(s)}
                  className={`p-3 rounded-2xl text-sm transition-all border ${
                    formData.pcodSymptoms.includes(s)
                      ? 'bg-brand-purple text-white border-brand-purple shadow-md'
                      : 'bg-white text-slate-600 border-brand-border hover:border-brand-purple/50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 text-center py-6">
            <div className="w-20 h-20 bg-brand-pink/10 text-brand-pink rounded-full flex items-center justify-center mx-auto mb-6">
               <Check size={40} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">All Set!</h2>
            <p className="text-slate-500">
              We're ready to create your personalized plan focused on <b>weight loss</b> and <b>hormonal balance</b>.
            </p>
          </div>
        )}

        <button
          onClick={handleNext}
          disabled={step === 1 && (!formData.age || !formData.weight || !formData.height)}
          className="w-full mt-10 bg-brand-purple text-white py-4 rounded-2xl font-bold shadow-xl shadow-brand-purple/20 hover:bg-brand-purple-dark disabled:opacity-50 disabled:shadow-none transition-all"
        >
          {step === 3 ? 'Get My Plans' : 'Continue'}
        </button>
      </motion.div>
    </div>
  );
}
