import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Book, 
  Brain, 
  Volume2, 
  Search, 
  Save, 
  ArrowRight, 
  Sparkles, 
  Languages, 
  Trash2, 
  RotateCcw,
  Play
} from 'lucide-react';

import { POPULAR_LANGUAGES } from './constants';
import { geminiService } from './services/geminiService';
import { playRawAudio } from './utils/audioUtils';
import { DictionaryEntry, ViewMode, StoryResponse } from './types';

// --- Components ---

const Header = ({ 
  currentMode, 
  setMode 
}: { 
  currentMode: ViewMode; 
  setMode: (m: ViewMode) => void 
}) => (
  <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-3">
    <div className="max-w-4xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-2 text-brand-400 cursor-pointer" onClick={() => setMode('home')}>
        <Sparkles className="w-6 h-6 animate-pulse" />
        <h1 className="text-xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-accent-purple">
          LingoPop
        </h1>
      </div>
      
      <nav className="flex gap-2">
        <button 
          onClick={() => setMode('home')}
          className={`p-2 rounded-lg transition-colors ${currentMode === 'home' ? 'bg-brand-900/50 text-brand-300' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
        >
          <Search className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setMode('notebook')}
          className={`p-2 rounded-lg transition-colors ${currentMode === 'notebook' ? 'bg-brand-900/50 text-brand-300' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
        >
          <Book className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setMode('study')}
          className={`p-2 rounded-lg transition-colors ${currentMode === 'study' ? 'bg-brand-900/50 text-brand-300' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
        >
          <Brain className="w-5 h-5" />
        </button>
      </nav>
    </div>
  </header>
);

const AudioBtn = ({ text }: { text: string }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLoading) return;
    setIsLoading(true);
    try {
      const audioData = await geminiService.generateSpeech(text);
      await playRawAudio(audioData);
    } catch (err) {
      console.error(err);
      alert("Could not play audio. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button 
      onClick={handlePlay}
      className="p-2 rounded-full bg-slate-800 hover:bg-brand-600 text-brand-400 hover:text-white transition-all active:scale-95"
      disabled={isLoading}
    >
      {isLoading ? <span className="block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Volume2 className="w-4 h-4" />}
    </button>
  );
};

const ResultCard = ({ 
  data, 
  onSave, 
  isSaved 
}: { 
  data: DictionaryEntry; 
  onSave: (entry: DictionaryEntry) => void;
  isSaved: boolean;
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-800/50 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl shadow-brand-900/20 mt-8"
    >
      {/* Top Visual & Term */}
      <div className="relative md:flex">
        <div className="md:w-1/3 bg-slate-900 min-h-[200px] relative overflow-hidden group">
           {data.imageUrl ? (
             <img src={data.imageUrl} alt={data.term} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
           ) : (
             <div className="w-full h-full flex items-center justify-center text-slate-600">Generating visual...</div>
           )}
           <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent md:bg-gradient-to-r" />
        </div>

        <div className="p-6 md:w-2/3 flex flex-col justify-center relative">
           <div className="flex justify-between items-start mb-2">
              <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight font-serif">{data.term}</h2>
              <button 
                onClick={() => onSave(data)}
                className={`p-3 rounded-xl transition-colors ${isSaved ? 'bg-accent-pink text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
              >
                <Save className="w-5 h-5" fill={isSaved ? "currentColor" : "none"} />
              </button>
           </div>
           
           <div className="flex items-center gap-3 mb-4">
             <AudioBtn text={data.term} />
             <span className="text-slate-400 uppercase text-sm font-semibold tracking-wider">{data.targetLang}</span>
           </div>

           <p className="text-xl text-brand-100 font-medium leading-relaxed">{data.definition}</p>
        </div>
      </div>

      {/* Details Section */}
      <div className="p-6 md:p-8 grid md:grid-cols-2 gap-8 border-t border-slate-700">
        <div className="space-y-6">
          <h3 className="text-slate-400 font-bold uppercase text-xs tracking-widest mb-4">Examples</h3>
          {data.examples.map((ex, idx) => (
            <div key={idx} className="group bg-slate-900/50 p-4 rounded-2xl border border-slate-800 hover:border-brand-500/50 transition-colors">
               <div className="flex justify-between items-start gap-2">
                 <p className="text-lg text-white font-medium">{ex.sentence}</p>
                 <AudioBtn text={ex.sentence} />
               </div>
               <p className="text-slate-400 mt-1 text-sm">{ex.translation}</p>
            </div>
          ))}
        </div>

        <div>
           <h3 className="text-slate-400 font-bold uppercase text-xs tracking-widest mb-4">Usage Vibe Check</h3>
           <div className="bg-gradient-to-br from-brand-900/20 to-accent-purple/10 p-6 rounded-2xl border border-brand-500/20 relative overflow-hidden">
              <div className="absolute -right-4 -top-4 bg-brand-500/10 w-24 h-24 rounded-full blur-xl"></div>
              <p className="text-slate-200 leading-relaxed relative z-10 italic">
                "{data.usageNote}"
              </p>
           </div>
        </div>
      </div>
    </motion.div>
  );
};

const NotebookView = ({ 
  entries, 
  onDelete,
  nativeLang,
  targetLang
}: { 
  entries: DictionaryEntry[], 
  onDelete: (id: string) => void,
  nativeLang: string,
  targetLang: string
}) => {
  const [story, setStory] = useState<StoryResponse | null>(null);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);

  const handleGenerateStory = async () => {
    if (entries.length < 2) {
      alert("Save at least 2 words to generate a story!");
      return;
    }
    setIsGeneratingStory(true);
    setStory(null);
    try {
      const words = entries.map(e => e.term);
      const result = await geminiService.generateStory(words, nativeLang, targetLang);
      setStory(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingStory(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Your Notebook</h2>
          <p className="text-slate-400">Saved words & phrases collection</p>
        </div>
        <button 
          onClick={handleGenerateStory}
          disabled={isGeneratingStory || entries.length < 2}
          className="flex items-center gap-2 px-6 py-3 bg-accent-purple hover:bg-accent-purple/80 text-white rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-accent-purple/20"
        >
          {isGeneratingStory ? <Sparkles className="w-5 h-5 animate-spin" /> : <Book className="w-5 h-5" />}
          {isGeneratingStory ? "Weaving Magic..." : "Create Story"}
        </button>
      </div>

      {story && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-3xl border border-accent-purple/30 shadow-2xl mb-12 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 via-accent-purple to-accent-pink"></div>
          <h3 className="text-2xl font-bold text-white mb-4">{story.title}</h3>
          <div className="prose prose-invert max-w-none">
            <p className="text-xl leading-loose text-slate-200 mb-6 whitespace-pre-wrap">{story.story}</p>
            <div className="flex gap-4">
               <AudioBtn text={story.story} />
               <div className="h-px flex-1 bg-slate-700 self-center"></div>
            </div>
            <p className="text-slate-400 mt-6 italic bg-slate-950/30 p-4 rounded-xl border border-slate-800">{story.translation}</p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {entries.length === 0 && (
          <div className="col-span-2 text-center py-20 text-slate-500">
            <p>Your notebook is empty. Go find some cool words!</p>
          </div>
        )}
        {entries.map(entry => (
          <div key={entry.id} className="bg-slate-800 p-5 rounded-2xl border border-slate-700 flex gap-4 group hover:border-brand-500 transition-colors relative">
            <img src={entry.imageUrl || `https://picsum.photos/100/100`} alt={entry.term} className="w-20 h-20 rounded-xl object-cover bg-slate-900" />
            <div className="flex-1">
              <h4 className="text-xl font-bold text-white">{entry.term}</h4>
              <p className="text-brand-300 text-sm line-clamp-2">{entry.definition}</p>
              <div className="mt-3 flex gap-2">
                 <AudioBtn text={entry.term} />
              </div>
            </div>
            <button 
              onClick={() => onDelete(entry.id)}
              className="absolute top-4 right-4 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const Flashcard = ({ entry }: { entry: DictionaryEntry }) => {
  const [flipped, setFlipped] = useState(false);

  return (
    <div 
      className="w-full max-w-md h-[500px] perspective-1000 cursor-pointer group"
      onClick={() => setFlipped(!flipped)}
    >
      <div className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${flipped ? 'rotate-y-180' : ''}`}>
        {/* Front */}
        <div className="absolute w-full h-full backface-hidden rounded-3xl overflow-hidden shadow-2xl bg-slate-800 border border-slate-700">
          <img src={entry.imageUrl || `https://picsum.photos/400/500`} alt="Visual" className="w-full h-2/3 object-cover" />
          <div className="h-1/3 flex flex-col items-center justify-center p-6 bg-slate-900">
            <h3 className="text-4xl font-bold text-white mb-2">{entry.term}</h3>
            <p className="text-slate-500 text-sm uppercase tracking-widest">Tap to reveal</p>
          </div>
        </div>

        {/* Back */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 rounded-3xl overflow-hidden shadow-2xl bg-slate-900 border border-brand-500/50 p-8 flex flex-col justify-center text-center">
            <h3 className="text-3xl font-bold text-brand-300 mb-4">{entry.term}</h3>
            <p className="text-xl text-white mb-8">{entry.definition}</p>
            
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 mb-6">
              <p className="text-lg italic text-slate-300">"{entry.examples[0]?.sentence}"</p>
              <p className="text-sm text-slate-500 mt-2">{entry.examples[0]?.translation}</p>
            </div>

            <div className="flex justify-center gap-4 mt-auto">
               <div onClick={(e) => e.stopPropagation()}>
                 <AudioBtn text={entry.term} />
               </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const StudyView = ({ entries }: { entries: DictionaryEntry[] }) => {
  const [index, setIndex] = useState(0);

  if (entries.length === 0) {
    return (
       <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
         <div className="bg-slate-800 p-6 rounded-full mb-4">
            <Brain className="w-12 h-12 text-slate-600" />
         </div>
         <h3 className="text-2xl font-bold text-white mb-2">No cards to study!</h3>
         <p className="text-slate-400">Add some words to your notebook first.</p>
       </div>
    );
  }

  const nextCard = () => setIndex((prev) => (prev + 1) % entries.length);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] py-8 overflow-hidden">
       <div className="relative w-full max-w-md flex justify-center">
          <AnimatePresence mode="wait">
            <motion.div
               key={index}
               initial={{ x: 100, opacity: 0 }}
               animate={{ x: 0, opacity: 1 }}
               exit={{ x: -100, opacity: 0 }}
               transition={{ duration: 0.3 }}
            >
              <Flashcard entry={entries[index]} />
            </motion.div>
          </AnimatePresence>
       </div>
       
       <div className="mt-8 flex items-center gap-4">
          <span className="text-slate-500 font-mono">{index + 1} / {entries.length}</span>
          <button 
            onClick={nextCard}
            className="flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-full font-bold transition-all active:scale-95"
          >
            Next Card <ArrowRight className="w-4 h-4" />
          </button>
       </div>
    </div>
  );
};

// --- Main App Layout ---

const App = () => {
  const [nativeLang, setNativeLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DictionaryEntry | null>(null);
  const [mode, setMode] = useState<ViewMode>('home');
  const [notebook, setNotebook] = useState<DictionaryEntry[]>(() => {
    try {
      const saved = localStorage.getItem('lingopop_notebook');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('lingopop_notebook', JSON.stringify(notebook));
  }, [notebook]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    
    try {
      // 1. Get Text Data
      const textData = await geminiService.lookupTerm(input, 
        POPULAR_LANGUAGES.find(l => l.code === nativeLang)?.name || 'English', 
        POPULAR_LANGUAGES.find(l => l.code === targetLang)?.name || 'Spanish'
      );

      // 2. Get Image (Parallel-ish, but we need term for prompt if text analysis changes it slightly, though usually fine to use input)
      const imageUrl = await geminiService.generateImage(input);
      
      const fullEntry: DictionaryEntry = {
        ...textData as DictionaryEntry,
        imageUrl
      };

      setResult(fullEntry);

    } catch (error) {
      console.error("Search error", error);
      alert("Oops! The AI had a hiccup. Try again?");
    } finally {
      setLoading(false);
    }
  };

  const saveEntry = (entry: DictionaryEntry) => {
    if (notebook.some(n => n.id === entry.id)) {
      setNotebook(prev => prev.filter(n => n.id !== entry.id));
    } else {
      setNotebook(prev => [entry, ...prev]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-brand-500 selection:text-white">
      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-brand-900/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-accent-purple/10 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <Header currentMode={mode} setMode={setMode} />

      <main className="relative z-10 container mx-auto px-4 pb-20">
        
        {mode === 'home' && (
          <div className="max-w-3xl mx-auto pt-12">
            {/* Language Selectors */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-8 bg-slate-800/50 p-4 rounded-2xl backdrop-blur-sm border border-slate-700">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-sm font-semibold uppercase tracking-wider">I speak</span>
                <select 
                  value={nativeLang}
                  onChange={(e) => setNativeLang(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                >
                  {POPULAR_LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                </select>
              </div>
              
              <ArrowRight className="text-slate-600 hidden sm:block" />
              
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-sm font-semibold uppercase tracking-wider">I'm learning</span>
                <select 
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
                >
                   {POPULAR_LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                </select>
              </div>
            </div>

            {/* Search Input */}
            <form onSubmit={handleSearch} className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-brand-400 to-accent-purple rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative flex items-center bg-slate-800 rounded-2xl p-2 border border-slate-700 focus-within:border-brand-500 transition-colors">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a word, phrase, or sentence..."
                  className="w-full bg-transparent text-xl md:text-2xl p-4 text-white placeholder-slate-500 outline-none"
                />
                <button 
                  type="submit"
                  disabled={loading}
                  className="bg-brand-600 hover:bg-brand-500 text-white p-4 rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:scale-100"
                >
                  {loading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <ArrowRight className="w-6 h-6" />}
                </button>
              </div>
            </form>

            {/* Result Display */}
            <div className="min-h-[400px]">
              {loading && (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <Sparkles className="w-8 h-8 text-brand-400 animate-bounce mb-4" />
                  <p className="animate-pulse">Consulting the language spirits...</p>
                </div>
              )}
              
              {result && !loading && (
                <ResultCard 
                  data={result} 
                  onSave={saveEntry}
                  isSaved={notebook.some(n => n.id === result.id)}
                />
              )}

              {!result && !loading && (
                <div className="text-center py-20 opacity-30">
                  <Languages className="w-24 h-24 mx-auto mb-4" />
                  <p className="text-xl">Start your journey above</p>
                </div>
              )}
            </div>
          </div>
        )}

        {mode === 'notebook' && (
          <NotebookView 
            entries={notebook} 
            onDelete={(id) => setNotebook(prev => prev.filter(n => n.id !== id))}
            nativeLang={POPULAR_LANGUAGES.find(l => l.code === nativeLang)?.name || 'English'}
            targetLang={POPULAR_LANGUAGES.find(l => l.code === targetLang)?.name || 'Spanish'}
          />
        )}

        {mode === 'study' && (
          <StudyView entries={notebook} />
        )}

      </main>
    </div>
  );
};

export default App;