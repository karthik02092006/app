import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Mail, Lock, LogIn, Chrome, Github } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginAsGuest } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/categories');
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  const renderErrorMessage = (err: string) => {
    if (err.includes('auth/operation-not-allowed')) {
      return (
        <div className="text-left bg-red-500/10 border border-red-500/50 p-4 rounded-xl text-sm flex flex-col gap-2 mb-6">
          <p className="font-bold text-red-500">Firebase Auth Error:</p>
          <p className="text-white/80">Login methods are disabled. Please enable "Email/Password" in your Firebase Console:</p>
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

  const handleSocialLogin = async (provider: 'google' | 'github') => {
    try {
      const authProvider = provider === 'google' 
        ? new GoogleAuthProvider() 
        : new GithubAuthProvider();
      await signInWithPopup(auth, authProvider);
      navigate('/categories');
    } catch (err: any) {
      setError(err.message || 'Social login failed');
    }
  };

  return (
    <div className="flex items-center justify-center py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card w-full max-w-md p-8 border hover:border-white/20 transition-all shadow-2xl"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold font-display tracking-tight text-neon-blue mb-2">Welcome Back</h2>
          <p className="text-white/40 text-sm">Enter your credentials to access your account</p>
        </div>

        {error && renderErrorMessage(error)}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-white/60">Email Address (@gmail.com)</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-neon-blue focus:ring-1 focus:ring-neon-blue outline-none transition-all"
                placeholder="example@gmail.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-medium text-white/60">Password</label>
              <button type="button" className="text-xs text-neon-blue hover:underline">Forgot password?</button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-neon-blue focus:ring-1 focus:ring-neon-blue outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full bg-neon-blue text-dark-bg font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:brightness-110 shadow-[0_0_15px_rgba(0,242,255,0.3)] transition-all disabled:opacity-50"
          >
            {loading ? 'Processing...' : (
              <>
                <LogIn size={20} />
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="my-8 flex items-center gap-4">
          <div className="flex-grow h-px bg-white/10"></div>
          <span className="text-xs text-white/20 font-medium uppercase tracking-widest">Or continue with</span>
          <div className="flex-grow h-px bg-white/10"></div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <button
            onClick={() => handleSocialLogin('google')}
            className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 py-2.5 rounded-xl hover:bg-white/10 transition-all"
          >
            <Chrome size={18} className="text-neon-blue" />
            <span className="text-sm font-medium">Google</span>
          </button>
          <button
            onClick={() => handleSocialLogin('github')}
            className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 py-2.5 rounded-xl hover:bg-white/10 transition-all"
          >
            <Github size={18} />
            <span className="text-sm font-medium">GitHub</span>
          </button>
        </div>

        <button
          onClick={() => {
            loginAsGuest();
            navigate('/categories');
          }}
          className="w-full mb-8 bg-white/5 border border-white/20 text-white/80 font-medium py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
        >
          <LogIn size={20} className="text-neon-blue" />
          Continue as Guest
        </button>

        <p className="text-center text-sm text-white/40">
          Don't have an account?{' '}
          <Link to="/register" className="text-neon-blue hover:underline font-medium">Register</Link>
        </p>
      </motion.div>
    </div>
  );
}
