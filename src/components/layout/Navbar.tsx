import { useNavigate, Link } from 'react-router-dom';
import { LogOut, User, Menu, X, LayoutDashboard } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, profile, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-20 glass border-b border-slate-800 shadow-lg gpu-accel">
      <div className="max-w-7xl mx-auto px-4 sm:px-10 h-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-linear-to-br from-neon-blue to-neon-purple flex items-center justify-center neon-blue">
            <span className="font-black text-white text-lg">Q</span>
          </div>
          <span className="text-2xl font-bold tracking-tighter">
            Quiz<span className="gradient-text">App</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
          <Link to="/" className="hover:text-white transition-colors">Dashboard</Link>
          <Link to="/categories" className="hover:text-white transition-colors">Categories</Link>
          <Link to="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link>
          {isAdmin && (
            <Link to="/admin" className="text-neon-purple hover:brightness-125 transition-all">Admin</Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Level 42</p>
                <p className="text-sm font-semibold">{profile?.displayName}</p>
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-neon-purple p-0.5 shadow-lg shadow-neon-purple/20">
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.displayName}`} 
                  alt="Avatar" 
                  className="w-full h-full rounded-full bg-slate-800"
                />
              </div>
              <button onClick={handleLogout} className="text-slate-400 hover:text-white ml-2">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <Link to="/login" className="text-sm font-medium hover:text-white transition-colors">Login</Link>
              <Link 
                to="/register" 
                className="bg-linear-to-r from-neon-blue to-neon-purple px-6 py-2.5 rounded-full font-bold text-sm tracking-wide shadow-xl shadow-neon-blue/20 btn-glow transition-all"
              >
                JOIN NOW
              </Link>
            </div>
          )}
          
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-dark-bg border-b border-white/10 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium">Home</Link>
              <Link to="/categories" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium">Quizzes</Link>
              <Link to="/leaderboard" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium">Leaderboard</Link>
              {isAdmin && (
                <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-neon-purple">Admin</Link>
              )}
              {user ? (
                <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-base font-medium text-white/60">Logout</button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium">Login</Link>
                  <Link to="/register" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-neon-blue font-bold">Register</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
