import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Category } from '../types';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Code2, Braces, Terminal, Layers, Database, Globe, ChevronRight } from 'lucide-react';

const ICON_MAP: { [key: string]: any } = {
  'HTML': <Globe className="text-orange-500" />,
  'CSS': <Layers className="text-blue-500" />,
  'JavaScript': <Terminal className="text-yellow-400" />,
  'React': <Code2 className="text-cyan-400" />,
  'PHP': <Database className="text-purple-400" />,
  'MySQL': <Database className="text-blue-400" />,
};

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'html', name: 'HTML', icon: 'HTML', questionCount: 10 },
  { id: 'css', name: 'CSS', icon: 'CSS', questionCount: 10 },
  { id: 'javascript', name: 'JavaScript', icon: 'JavaScript', questionCount: 10 },
  { id: 'react', name: 'React', icon: 'React', questionCount: 10 },
  { id: 'php', name: 'PHP', icon: 'PHP', questionCount: 10 },
  { id: 'mysql', name: 'MySQL', icon: 'MySQL', questionCount: 10 },
];

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const q = query(collection(db, 'categories'), orderBy('name'));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
        
        if (data.length > 0) {
          setCategories(data);
        } else {
          setCategories(DEFAULT_CATEGORIES);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategories(DEFAULT_CATEGORIES);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12 py-8">
      <div className="text-center">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold font-display mb-4"
        >
          Choose Your <span className="text-neon-blue">Battle</span>
        </motion.h1>
        <p className="text-white/40 max-w-xl mx-auto">
          Select a category to start your journey. Each quiz consists of 10 carefully selected 
          questions to test your mastery.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category, index) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -5 }}
            onClick={() => navigate(`/quiz/${category.id}`, { state: { categoryName: category.name } })}
            className={`group glass-card p-6 cursor-pointer border transition-all relative overflow-hidden gpu-accel ${index % 2 === 0 ? 'neon-blue' : 'neon-purple'}`}
          >
            <div className={`absolute top-0 right-0 w-24 h-24 blur-lg opacity-30 -mr-12 -mt-12 transition-colors ${index % 2 === 0 ? 'bg-neon-blue' : 'bg-neon-purple'}`}></div>
            
            <div className="flex items-start justify-between mb-8">
              <div className={`w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 shadow-inner transition-colors ${index % 2 === 0 ? 'group-hover:bg-neon-blue/10 group-hover:border-neon-blue/30' : 'group-hover:bg-neon-purple/10 group-hover:border-neon-purple/30'}`}>
                {ICON_MAP[category.icon] || <Braces className="text-white/40" />}
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-white/20 uppercase tracking-widest mb-1">Sector</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-black tracking-widest ${index % 2 === 0 ? 'bg-neon-blue/20 text-neon-blue' : 'bg-neon-purple/20 text-neon-purple'}`}>READY</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className={`text-2xl font-bold font-display transition-colors ${index % 2 === 0 ? 'group-hover:text-neon-blue' : 'group-hover:text-neon-purple'}`}>
                  {category.name}
                </h3>
                <p className="text-white/40 text-sm mt-1">{category.questionCount} Questions in this set</p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div className="flex items-center gap-1">
                   <div className="w-2 h-2 rounded-full bg-neon-blue animate-pulse"></div>
                   <span className="text-[10px] text-white/40 font-medium uppercase tracking-wider">High Stability</span>
                </div>
                <div className="bg-white/5 p-2 rounded-lg group-hover:bg-neon-blue group-hover:text-dark-bg transition-all">
                  <ChevronRight size={16} />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
