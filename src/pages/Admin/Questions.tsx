import { useEffect, useState, FormEvent } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Category, Question } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, Edit2, Trash2, ChevronDown, Check, X, AlertCircle } from 'lucide-react';

export default function AdminQuestions() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    text: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    correctIndex: 0,
    points: 10
  });

  useEffect(() => {
    const fetchCategories = async () => {
      const q = query(collection(db, 'categories'), orderBy('name'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
      setCategories(data);
      if (data.length > 0) setSelectedCategoryId(data[0].id);
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!selectedCategoryId) return;
    const fetchQuestions = async () => {
      setLoading(true);
      const q = collection(db, 'categories', selectedCategoryId, 'questions');
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Question));
      setQuestions(data);
      setLoading(false);
    };
    fetchQuestions();
  }, [selectedCategoryId]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      text: formData.text,
      options: [formData.option1, formData.option2, formData.option3, formData.option4],
      correctIndex: formData.correctIndex,
      points: Number(formData.points),
      categoryId: selectedCategoryId
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'categories', selectedCategoryId, 'questions', editingId), payload);
        setQuestions(prev => prev.map(q => q.id === editingId ? { ...q, ...payload } : q));
        setEditingId(null);
      } else {
        const docRef = await addDoc(collection(db, 'categories', selectedCategoryId, 'questions'), payload);
        setQuestions(prev => [...prev, { id: docRef.id, ...payload }]);
        setIsAdding(false);
      }
      setFormData({ text: '', option1: '', option2: '', option3: '', option4: '', correctIndex: 0, points: 10 });
    } catch (error) {
      console.error('Error saving question:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      await deleteDoc(doc(db, 'categories', selectedCategoryId, 'questions', id));
      setQuestions(prev => prev.filter(q => q.id !== id));
    } catch (error) {
      console.error('Error deleting question:', error);
    }
  };

  const startEdit = (q: Question) => {
    setEditingId(q.id);
    setFormData({
      text: q.text,
      option1: q.options[0],
      option2: q.options[1],
      option3: q.options[2],
      option4: q.options[3],
      correctIndex: q.correctIndex,
      points: q.points
    });
    setIsAdding(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight text-white">Question Management</h1>
          <p className="text-white/40 text-sm">Organize and edit your quiz repository</p>
        </div>
        <button
          onClick={() => { setIsAdding(true); setEditingId(null); }}
          className="flex items-center justify-center gap-2 bg-neon-purple text-white font-bold px-6 py-2.5 rounded-xl hover:brightness-110 transition-all shadow-[0_0_15px_rgba(188,19,254,0.4)]"
        >
          <Plus size={20} />
          Create Question
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar: Categories */}
        <div className="md:w-64 space-y-4">
          <div className="text-xs font-bold text-white/20 uppercase tracking-widest px-2">Category Channel</div>
          <div className="space-y-1">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all border ${
                  selectedCategoryId === cat.id 
                    ? 'bg-neon-blue/10 border-neon-blue/30 text-neon-blue' 
                    : 'bg-white/5 border-transparent text-white/40 hover:bg-white/10'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Content: Question List / Form */}
        <div className="flex-grow space-y-6">
          <AnimatePresence>
            {isAdding && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <form onSubmit={handleSave} className="glass-card p-6 border border-neon-purple/20 shadow-2xl space-y-6 mb-8">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-neon-purple">{editingId ? 'Edit Question' : 'New Question Prototype'}</h3>
                    <button type="button" onClick={() => setIsAdding(false)} className="text-white/20 hover:text-white"><X size={20} /></button>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-white/40 uppercase tracking-widest">Inquiry Text</label>
                       <textarea
                         required
                         value={formData.text}
                         onChange={(e) => setFormData({...formData, text: e.target.value})}
                         className="w-full bg-dark-bg/50 border border-white/10 rounded-xl p-4 text-white focus:border-neon-purple outline-none transition-all resize-none"
                         rows={2}
                         placeholder="Enter the question here..."
                       />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[1, 2, 3, 4].map((num) => (
                        <div key={num} className="space-y-2">
                          <label className={`text-xs font-bold uppercase tracking-widest ${formData.correctIndex === num-1 ? 'text-neon-blue' : 'text-white/40'}`}>
                            Option {num} {formData.correctIndex === num-1 && '(Correct Platform)'}
                          </label>
                          <div className="relative">
                            <input
                              required
                              value={(formData as any)[`option${num}`]}
                              onChange={(e) => setFormData({...formData, [`option${num}`]: e.target.value})}
                              className={`w-full bg-dark-bg/50 border rounded-xl py-3 px-4 text-white focus:ring-1 outline-none transition-all ${
                                formData.correctIndex === num-1 ? 'border-neon-blue/50 focus:border-neon-blue ring-neon-blue/20' : 'border-white/10 focus:border-neon-purple'
                              }`}
                              placeholder={`Option ${num}...`}
                            />
                            <button
                              type="button"
                              onClick={() => setFormData({...formData, correctIndex: num-1})}
                              className={`absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center transition-all ${
                                formData.correctIndex === num-1 ? 'bg-neon-blue text-dark-bg' : 'bg-white/5 text-white/20 hover:bg-white/10'
                              }`}
                            >
                              <Check size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => setIsAdding(false)}
                      className="px-6 py-2 text-sm font-bold text-white/20 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-neon-purple text-white font-bold px-8 py-2 rounded-xl hover:brightness-110 shadow-[0_0_15px_rgba(188,19,254,0.2)] transition-all"
                    >
                      {editingId ? 'Update Question' : 'Save Question'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            {loading ? (
              <div className="py-20 text-center text-white/20">Accessing secure data streams...</div>
            ) : questions.length === 0 ? (
              <div className="glass-card p-12 border-dashed border-white/5 text-center">
                <AlertCircle size={40} className="mx-auto mb-4 text-white/10" />
                <p className="text-white/40">No data records found in this category sector.</p>
              </div>
            ) : (
              questions.map((q, idx) => (
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-card p-6 border border-white/5 hover:border-white/10 transition-all flex items-center justify-between group"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-neon-blue uppercase tracking-[0.2em]">Question ID: {q.id.slice(0, 8)}</span>
                    <h4 className="text-lg font-medium pr-8">{q.text}</h4>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-white/20">{q.options.length} Options</span>
                      <span className="text-xs text-white/20">•</span>
                      <span className="text-xs text-neon-blue font-bold tracking-widest uppercase">Points: {q.points}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => startEdit(q)}
                      className="p-2.5 bg-white/5 rounded-lg text-white/40 hover:text-neon-blue hover:bg-neon-blue/10 transition-all"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(q.id)}
                      className="p-2.5 bg-white/5 rounded-lg text-white/40 hover:text-red-500 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
