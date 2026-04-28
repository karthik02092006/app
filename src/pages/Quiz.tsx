import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Question } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Volume2, VolumeX, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';

const FALLBACK_QUESTIONS: { [key: string]: Partial<Question>[] } = {
  'html': [
    { text: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Hyperlink Text Management Logic', 'Home Tool Markup Language'], correctIndex: 0, points: 10 },
    { text: 'Which tag is used for the largest heading?', options: ['<head>', '<h6>', '<h1>', '<heading>'], correctIndex: 2, points: 10 },
    { text: 'How do you create a hyperlink?', options: ['<link url="...">', '<a>', '<href>', '<url>'], correctIndex: 1, points: 10 },
  ],
  'javascript': [
    { text: 'What is the correct way to write a JS array?', options: ['var colors = 1 = ("red"), 2 = ("green")', 'var colors = ["red", "green", "blue"]', 'var colors = "red", "green", "blue"', 'var colors = {red, green, blue}'], correctIndex: 1, points: 10 },
    { text: 'Which operator is used to assign a value?', options: ['*', '-', '=', 'x'], correctIndex: 2, points: 10 },
  ]
};

export default function Quiz() {
  const { categoryId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const categoryName = location.state?.categoryName || 'Quiz';

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(30);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const q = query(collection(db, 'categories', categoryId!, 'questions'), limit(10));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Question));
        
        if (data.length > 0) {
          setQuestions(data);
        } else {
          // Fallback
          const fallbacks = FALLBACK_QUESTIONS[categoryId!.toLowerCase()] || FALLBACK_QUESTIONS['html'];
          setQuestions(fallbacks.map((q, i) => ({ ...q, id: `fb-${i}`, categoryId: categoryId! } as Question)));
        }
      } catch (error) {
        console.error('Error fetching questions:', error);
        // Fallback on error
        const fallbacks = FALLBACK_QUESTIONS[categoryId!.toLowerCase()] || FALLBACK_QUESTIONS['html'];
        setQuestions(fallbacks.map((q, i) => ({ ...q, id: `fb-${i}`, categoryId: categoryId! } as Question)));
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [categoryId]);

  useEffect(() => {
    if (!loading && questions.length > 0 && !isAnswered) {
      setTimeLeft(30);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIndex, loading, questions, isAnswered]);

  const handleTimeout = () => {
    if (isAnswered) return;
    setIsAnswered(true);
    setSelectedAnswer(null);
  };

  const handleAnswerSelect = (index: number) => {
    if (isAnswered) return;
    
    setSelectedAnswer(index);
    setIsAnswered(true);
    if (timerRef.current) clearInterval(timerRef.current);

    if (index === questions[currentIndex].correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      // Navigate to results
      navigate('/result', { 
        state: { 
          score, 
          total: questions.length, 
          categoryId, 
          categoryName 
        } 
      });
    }
  };

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  if (loading || !currentQuestion) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto py-8">
      {/* Quiz Header */}
      <div className="flex flex-col gap-6 mb-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-neon-blue uppercase tracking-widest mb-1">{categoryName}</h2>
            <h1 className="text-2xl font-bold font-display">Challenge Stage</h1>
          </div>
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-white/60"
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-white/40">
            <span>Progress: {currentIndex + 1} / {questions.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-neon-blue to-neon-purple shadow-[0_0_10px_rgba(0,242,255,0.5)]"
            />
          </div>
        </div>
      </div>

      {/* Main Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="glass-card-blur p-6 sm:p-8 border border-white/10 shadow-2xl relative gpu-accel"
        >
          {/* Timer Overlay */}
          <div className={`absolute top-6 right-8 flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${timeLeft < 10 ? 'border-red-500 text-red-500 animate-pulse' : 'border-white/10 text-white/40'}`}>
            <Timer size={16} />
            <span className="text-sm font-bold font-display">{timeLeft}s</span>
          </div>

          <div className="mb-10">
             <span className="text-xs font-bold text-neon-purple uppercase tracking-widest mb-4 block">Question #{currentIndex + 1}</span>
             <h3 className="text-2xl font-bold leading-tight">
               {currentQuestion.text}
             </h3>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {currentQuestion.options.map((option, idx) => {
              let statusClass = 'border-white/10 hover:bg-white/5 hover:border-neon-blue/50';
              let Icon = null;

              if (isAnswered) {
                if (idx === currentQuestion.correctIndex) {
                  statusClass = 'bg-green-500/10 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]';
                  Icon = <CheckCircle2 size={18} className="text-green-500" />;
                } else if (idx === selectedAnswer) {
                  statusClass = 'bg-red-500/10 border-red-500 shadow-[0_0_15px_rgba(239,44,44,0.3)]';
                  Icon = <XCircle size={18} className="text-red-500" />;
                } else {
                  statusClass = 'opacity-40 border-white/5 cursor-not-allowed';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={isAnswered}
                  onClick={() => handleAnswerSelect(idx)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center justify-between group ${statusClass}`}
                >
                  <span className="font-medium group-hover:translate-x-1 transition-transform">{option}</span>
                  {Icon}
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex justify-end">
        <button
          disabled={!isAnswered}
          onClick={handleNext}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all ${
            isAnswered 
              ? 'bg-neon-blue text-dark-bg hover:brightness-110 shadow-[0_0_15px_rgba(0,242,255,0.4)]' 
              : 'bg-white/5 border border-white/10 text-white/20'
          }`}
        >
          {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
