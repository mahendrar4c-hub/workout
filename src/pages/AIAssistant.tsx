import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getAIAssistance } from '../services/gemini';
import { Send, Sparkles, User, Bot, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export default function AIAssistant() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Hi ${profile?.displayName?.split(' ')[0]}! I'm your Fit & Thin companion. Ask me anything about PCOD, diet, or workouts.`,
      sender: 'bot',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await getAIAssistance(input, profile);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: response || "I'm sorry, I couldn't process that. Please try again.",
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)]">
      <header className="mb-8">
        <p className="editorial-label mb-2 text-brand-pink">Fit & Thin AI</p>
        <h1 className="text-4xl font-serif italic text-brand-purple">AI Companion</h1>
      </header>

      <div className="flex-1 overflow-y-auto glass-card rounded-[40px] p-8 space-y-6 mb-6">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] p-6 rounded-[32px] ${
                m.sender === 'user' 
                  ? 'bg-brand-purple text-white rounded-tr-none shadow-lg shadow-brand-purple/10' 
                  : 'bg-white/60 border border-white/80 text-slate-700 rounded-tl-none shadow-sm'
              }`}>
                <div className="flex items-center gap-2 mb-3 opacity-60">
                   <p className="editorial-label text-[8px] text-inherit">
                    {m.sender === 'user' ? 'You' : 'Companion'}
                  </p>
                </div>
                <div className="markdown-body prose prose-sm max-w-none prose-slate font-serif italic text-lg leading-relaxed">
                  <Markdown>{m.text}</Markdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
             <div className="bg-white border border-brand-border p-4 rounded-3xl rounded-tl-none shadow-sm flex items-center gap-2">
                <Loader2 className="animate-spin text-brand-purple" size={18} />
                <span className="text-xs text-slate-500">Thinking...</span>
             </div>
          </motion.div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="flex gap-2 p-2 glass-card rounded-full">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask me about PCOD friendly diets..."
          className="flex-1 bg-transparent px-6 py-3 focus:outline-none text-slate-700"
        />
        <button
          onClick={handleSend}
          className="bg-brand-purple text-white p-3 rounded-full hover:bg-brand-purple-dark transition-all shadow-lg"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
