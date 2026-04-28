import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, Home, RotateCcw, Share2, Star } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  
  const { score, total, categoryId, categoryName } = location.state || { score: 0, total: 10, categoryId: '', categoryName: 'Unknown' };
  const percentage = Math.round((score / total) * 100);

  useEffect(() => {
    if (!location.state) {
      navigate('/categories');
      return;
    }

    // Celebration
    if (percentage >= 70) {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
    }

    // Save Result
    const saveResult = async () => {
      if (user) {
        try {
          await addDoc(collection(db, 'results'), {
            userId: user.uid,
            userName: profile?.displayName || 'Unknown',
            categoryId,
            categoryName,
            score,
            totalQuestions: total,
            timestamp: serverTimestamp(),
          });
        } catch (error) {
          console.error('Error saving result:', error);
        }
      }
    };

    saveResult();
  }, [percentage, user, profile, categoryId, categoryName, score, total, location.state, navigate]);

  return (
    <div className="max-w-xl mx-auto py-12 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-10 border hover:border-white/20 transition-all shadow-2xl relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-neon-blue/5 to-transparent pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
            <Trophy size={48} className={percentage >= 70 ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'text-white/20'} />
          </div>

          <h1 className="text-4xl font-bold font-display mb-2 gradient-text">Quiz Completed!</h1>
          <p className="text-slate-400 mb-10">Excellent decryption. Your performance stats have been logged into the core.</p>

          {/* Score Chart */}
          <div className="relative w-48 h-48 mx-auto mb-10">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-white/5"
              />
              <motion.circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={552.92}
                initial={{ strokeDashoffset: 552.92 }}
                animate={{ strokeDashoffset: 552.92 - (552.92 * percentage) / 100 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className={percentage >= 70 ? 'text-neon-blue drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'text-neon-purple drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]'}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-black font-display tracking-tight text-white">{percentage}%</span>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mt-1">Accuracy</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-10">
            <div className="glass-card p-4 border border-white/5">
              <div className="flex items-center gap-2 text-emerald-400 mb-1 justify-center">
                <Star size={16} fill="currentColor" />
                <span className="text-[10px] font-black uppercase tracking-widest">Correct</span>
              </div>
              <span className="text-2xl font-black text-white">{score}</span>
            </div>
            <div className="glass-card p-4 border border-white/5">
              <div className="flex items-center gap-2 text-slate-500 mb-1 justify-center">
                <Star size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">Misses</span>
              </div>
              <span className="text-2xl font-black text-white">{total - score}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
               onClick={() => navigate(`/quiz/${categoryId}`, { state: { categoryName } })}
               className="flex items-center justify-center gap-2 bg-linear-to-r from-neon-blue to-neon-purple text-white font-bold py-4 rounded-2xl shadow-xl shadow-neon-blue/20 btn-glow transition-all active:scale-95"
            >
              <RotateCcw size={20} />
              RESTART PROTOCOL
            </button>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => navigate('/')}
                className="flex items-center justify-center gap-2 glass-card border-slate-800 text-slate-400 font-bold py-4 rounded-2xl hover:text-white transition-all text-xs tracking-widest uppercase"
              >
                <Home size={18} />
                Nexus
              </button>
              <button
                className="flex items-center justify-center gap-2 glass-card border-slate-800 text-slate-400 font-bold py-4 rounded-2xl hover:text-white transition-all text-xs tracking-widest uppercase"
              >
                <Share2 size={18} />
                Broadcast
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
