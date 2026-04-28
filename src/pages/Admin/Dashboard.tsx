import { useEffect, useState } from 'react';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { motion } from 'motion/react';
import { Users, BookOpen, Trophy, Activity, ArrowUpRight, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    questions: 0,
    results: 0,
    topScore: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersSnap, resultsSnap] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(collection(db, 'results'))
        ]);
        
        setStats({
          users: usersSnap.size,
          questions: 50, // Mock for now
          results: resultsSnap.size,
          topScore: 1000
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { title: 'Total Explorers', value: stats.users, icon: <Users size={24} className="text-neon-blue" />, trend: '+12%', color: 'blue' },
    { title: 'Global Results', value: stats.results, icon: <Activity size={24} className="text-neon-purple" />, trend: '+5%', color: 'purple' },
    { title: 'Active Questions', value: stats.questions, icon: <BookOpen size={24} className="text-yellow-400" />, trend: 'Stable', color: 'yellow' },
    { title: 'Max Score', value: stats.topScore, icon: <Trophy size={24} className="text-orange-500" />, trend: 'Record', color: 'orange' }
  ];

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-4xl font-bold font-display tracking-tight text-white">Central <span className="text-neon-purple">Command</span></h1>
        <p className="text-white/40">Real-time heuristics from across the quiz network.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 border border-white/5 hover:border-white/10 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">{card.icon}</div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">
                <ArrowUpRight size={12} />
                {card.trend}
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-white/40 text-xs font-bold uppercase tracking-widest">{card.title}</span>
              <div className="text-3xl font-bold font-display">{card.value.toLocaleString()}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8 border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold font-display">System Integrity</h3>
            <Link to="/admin/questions" className="text-xs font-bold text-neon-blue hover:underline">Manage Data Stream</Link>
          </div>
          <div className="space-y-6">
             {[
               { label: 'Latency', value: '12ms', status: 'Optimal' },
               { label: 'Encryption', value: 'AES-256', status: 'Active' },
               { label: 'Uptime', value: '99.9%', status: 'Live' }
             ].map((item, i) => (
               <div key={i} className="flex items-center justify-between">
                 <div className="flex flex-col">
                   <span className="text-sm font-medium">{item.label}</span>
                   <span className="text-xs text-white/40 tracking-wider font-mono">{item.value}</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-[10px] font-black uppercase tracking-tighter text-green-500">{item.status}</span>
                 </div>
               </div>
             ))}
          </div>
        </div>

        <div className="glass-card p-8 border border-white/5 bg-gradient-to-br from-neon-purple/10 to-transparent">
          <h3 className="text-xl font-bold font-display mb-8">Administrative Protocol</h3>
          <div className="space-y-4">
             <p className="text-sm text-white/40 leading-relaxed">
               As a high-level administrator, you have the authority to modify the core data streams, 
               manage explorers, and oversee the global leaderboard integrity. Use your power wisely.
             </p>
             <div className="flex flex-col gap-3 pt-4">
                <button className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors">Generate System Report</button>
                <button className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors">Broadcast Signal</button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
