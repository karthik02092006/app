import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Brain, BookOpen, ChevronRight, Trophy, Zap, ShieldCheck } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center text-center space-y-16 py-12">
      {/* Hero Section */}
      <div className="relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10"
        >
          <div className="flex justify-center mb-8 relative gpu-accel">
            <div className="absolute inset-0 bg-neon-blue/20 blur-xl rounded-full"></div>
            <div className="relative bg-dark-card border border-white/10 p-8 rounded-3xl shadow-2xl">
              <Brain size={120} className="text-neon-blue drop-shadow-[0_0_15px_rgba(0,242,255,0.8)]" />
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-4 -right-4 bg-neon-purple p-3 rounded-2xl shadow-[0_0_15px_rgba(188,19,254,0.6)]"
              >
                <BookOpen size={24} className="text-white" />
              </motion.div>
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold font-display tracking-tight mb-4">
            Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">QuizApp</span>
          </h1>
          <p className="text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Challenge yourself and improve your skills with our futuristic 
            AI-powered platform. Rise to the top of the leaderboard!
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/categories')}
              className="group px-8 py-4 bg-neon-blue text-dark-bg font-bold rounded-2xl flex items-center gap-3 hover:brightness-110 shadow-[0_0_20px_rgba(0,242,255,0.4)] transition-all active:scale-95"
            >
              Start Quiz
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/leaderboard')}
              className="px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all flex items-center gap-3"
            >
              <Trophy size={20} className="text-yellow-400" />
              View Leaderboard
            </button>
          </div>
        </motion.div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        {[
          { icon: <Zap className="text-yellow-400" />, title: "Instant Feedback", desc: "Get real-time insights and correct answers as you go." },
          { icon: <ShieldCheck className="text-neon-blue" />, title: "Verified Skills", desc: "Earn points and prove your expertise in various domains." },
          { icon: <Trophy className="text-neon-purple" />, title: "Live Leaderboard", desc: "Compete with thousands of users around the globe." }
        ].map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass-card-blur p-8 border hover:border-white/20 transition-colors text-left gpu-accel"
          >
            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-6 border border-white/10">
              {feature.icon}
            </div>
            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
            <p className="text-white/40 leading-relaxed text-sm">
              {feature.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
