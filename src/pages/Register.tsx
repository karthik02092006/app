import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { motion } from 'motion/react';
import { Mail, Lock, User, UserPlus } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: name });
      navigate('/categories');
    } catch (err: any) {
      setError(err.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  const renderErrorMessage = (err: string) => {
    if (err.includes('auth/operation-not-allowed')) {
      return (
        <div className="text-left bg-red-500/10 border border-red-500/50 p-4 rounded-xl text-sm flex flex-col gap-2 mb-6">
          <p className="font-bold text-red-500">Firebase Auth Error:</p>
          <p className="text-white/80">Registration methods are disabled. Please enable "Email/Password" in your Firebase Console:</p>
          <ol className="list-decimal ml-4 text-xs space-y-1 text-white/60">
            <li>Open Firebase Console</li>
            <li>Go to Build &rarr; Authentication</li>
            <li>Click "Sign-in method" tab</li>
            <li>Enable "Email/Password" and Save</li>
          </ol>
        </div>
      );
    }
    return (
      <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm mb-6">
        {err}
      </div>
    );
  };

  return (
    <div className="flex items-center justify-center py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card w-full max-w-md p-8 border hover:border-white/20 transition-all shadow-2xl"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold font-display tracking-tight text-neon-purple mb-2">Join the Future</h2>
          <p className="text-white/40 text-sm">Create an account to start your journey</p>
        </div>

        {error && renderErrorMessage(error)}

        <form onSubmit={handleRegister} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-white/60">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-neon-purple focus:ring-1 focus:ring-neon-purple outline-none transition-all"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-white/60">Email Address (@gmail.com)</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-neon-purple focus:ring-1 focus:ring-neon-purple outline-none transition-all"
                placeholder="example@gmail.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-white/60">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-neon-purple focus:ring-1 focus:ring-neon-purple outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full bg-neon-purple text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:brightness-110 shadow-[0_0_15px_rgba(188,19,254,0.3)] transition-all disabled:opacity-50"
          >
            {loading ? 'Processing...' : (
              <>
                <UserPlus size={20} />
                Register Now
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-white/40 mt-8">
          Already have an account?{' '}
          <Link to="/login" className="text-neon-purple hover:underline font-medium">Login</Link>
        </p>
      </motion.div>
    </div>
  );
}
