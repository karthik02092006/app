import { useEffect, useState } from 'react';
import { collection, getDocs, limit, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { Trophy, Medal, User, Crown } from 'lucide-react';

interface LeaderboardEntry {
  id: string;
  userName: string;
  score: number;
  totalQuestions: number;
  categoryName: string;
}

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        // Simple global leaderboard: Top scores
        const q = query(
          collection(db, 'results'), 
          orderBy('score', 'desc'), 
          limit(15)
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        } as LeaderboardEntry));
        setEntries(data);
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="text-center mb-16">
        <motion.div
           initial={{ opacity: 0, scale: 0.8 }}
           animate={{ opacity: 1, scale: 1 }}
           className="inline-block p-4 bg-neon-blue/10 rounded-full mb-6 border border-neon-blue/20"
        >
          <Trophy size={48} className="text-neon-blue drop-shadow-[0_0_10px_rgba(0,242,255,0.8)]" />
        </motion.div>
        <h1 className="text-4xl md:text-6xl font-bold font-display tracking-tight mb-4">Galactic <span className="text-neon-blue">Council</span></h1>
        <p className="text-white/40 max-w-sm mx-auto">Top performers across the multiverse. Are you among them?</p>
      </div>

      <div className="glass shadow-2xl border border-slate-800 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-800 text-[10px] font-black tracking-[0.2em] text-slate-500 uppercase">
                <th className="px-8 py-5">Rank</th>
                <th className="px-8 py-5">Explorer</th>
                <th className="px-8 py-5 text-center">Neural Sync</th>
                <th className="px-8 py-5">Archive</th>
                <th className="px-8 py-5 text-right">XP Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-slate-600 italic">
                    No explorers have reached the council yet...
                  </td>
                </tr>
              ) : entries.map((entry, index) => {
                const isTopThree = index < 3;
                return (
                  <motion.tr
                    key={entry.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`hover:bg-slate-900/50 transition-colors group gpu-accel ${isTopThree ? 'bg-neon-blue/5' : ''}`}
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        {index === 0 ? <Crown size={18} className="text-yellow-400" /> : 
                         index === 1 ? <Medal size={18} className="text-slate-300" /> :
                         index === 2 ? <Medal size={18} className="text-amber-600" /> :
                         <span className="text-sm font-black text-slate-600 w-4">{index + 1}</span>}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${isTopThree ? 'bg-neon-blue border-dark-bg text-dark-bg shadow-lg shadow-neon-blue/20' : 'bg-slate-800 border-slate-700 text-slate-500 group-hover:border-neon-blue group-hover:text-neon-blue'}`}>
                          <User size={18} />
                        </div>
                        <span className={`font-bold tracking-tight transition-colors ${isTopThree ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                          {entry.userName}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                       <span className={`text-[10px] font-black px-3 py-1 rounded-lg border uppercase tracking-wider ${isTopThree ? 'bg-neon-blue/20 border-neon-blue/30 text-neon-blue' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                         {Math.round((entry.score/entry.totalQuestions) * 100)}%
                       </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">{entry.categoryName}</span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <span className="text-xl font-black font-display text-neon-blue tracking-tighter">{(entry.score * 100).toLocaleString()}</span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
