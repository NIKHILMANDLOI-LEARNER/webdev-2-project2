import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  HiOutlineSparkles, HiOutlineDocumentText,
  HiOutlineQuestionMarkCircle, HiOutlineViewGrid,
  HiOutlineClipboardCopy, HiOutlineRefresh,
} from 'react-icons/hi';
import useSubjects from '../hooks/useSubjects';
import { generateSummary, generateQuestions, generateFlashcards } from '../services/aiService';
import FlashcardViewer from '../components/FlashcardViewer';

const TOOLS = [
  { key: 'summary', label: 'Summary', icon: HiOutlineDocumentText, gradient: 'from-accent-blue to-accent-cyan', description: 'Generate a comprehensive topic summary' },
  { key: 'questions', label: 'Questions', icon: HiOutlineQuestionMarkCircle, gradient: 'from-accent-purple to-accent-pink', description: 'Generate practice questions' },
  { key: 'flashcards', label: 'Flashcards', icon: HiOutlineViewGrid, gradient: 'from-accent-orange to-amber-400', description: 'Generate study flashcards' },
];

const AITools = () => {
  const { subjects, topics } = useSubjects();
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [activeTool, setActiveTool] = useState('summary');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const availableTopics = useMemo(() => {
    if (!selectedSubject) return [];
    return topics.filter(t => t.subjectId === selectedSubject);
  }, [selectedSubject, topics]);

  const getTopicName = () => {
    if (customTopic) return customTopic;
    if (selectedTopic) {
      const topic = topics.find(t => t.id === selectedTopic);
      return topic?.name || '';
    }
    return '';
  };

  const handleGenerate = async () => {
    const topicName = getTopicName();
    if (!topicName) {
      toast.error('Please select or enter a topic');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    try {
      let response;
      switch (activeTool) {
        case 'summary':
          response = await generateSummary(topicName);
          break;
        case 'questions':
          response = await generateQuestions(topicName);
          break;
        case 'flashcards':
          response = await generateFlashcards(topicName);
          break;
        default:
          return;
      }
      setResult(response);
      toast.success('Content generated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to generate content');
      toast.error('Generation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-title flex items-center gap-3">
          <HiOutlineSparkles className="w-8 h-8 text-accent-pink" />
          AI Study Assistant
        </h1>
        <p className="text-sm text-white/40 mt-1">Generate summaries, questions, and flashcards with AI</p>
      </div>

      {/* Tool selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {TOOLS.map(({ key, label, icon: Icon, gradient, description }) => (
          <motion.button
            key={key}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { setActiveTool(key); setResult(''); setError(''); }}
            className={`glass-card p-5 text-left transition-all duration-300 ${
              activeTool === key
                ? 'border-accent-blue/30 shadow-glow-blue'
                : 'hover:border-white/[0.12]'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-semibold text-white text-sm">{label}</h3>
            <p className="text-xs text-white/40 mt-1">{description}</p>
          </motion.button>
        ))}
      </div>

      {/* Input section */}
      <div className="glass-card p-6">
        <h3 className="section-title mb-4">Select Topic</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs text-white/50 font-medium mb-1.5 block">Subject</label>
            <div className="select-wrapper">
              <select
                value={selectedSubject}
                onChange={(e) => { setSelectedSubject(e.target.value); setSelectedTopic(''); }}
                className="select-field"
              >
                <option value="">Select subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-white/50 font-medium mb-1.5 block">Topic</label>
            <div className="select-wrapper">
              <select
                value={selectedTopic}
                onChange={(e) => { setSelectedTopic(e.target.value); setCustomTopic(''); }}
                className="select-field"
                disabled={!selectedSubject}
              >
                <option value="">Select topic</option>
                {availableTopics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <label className="text-xs text-white/50 font-medium mb-1.5 block">Or Enter Custom Topic</label>
          <input
            type="text"
            value={customTopic}
            onChange={(e) => { setCustomTopic(e.target.value); setSelectedTopic(''); }}
            className="input-field"
            placeholder="e.g., Binary Search Trees, Dynamic Programming..."
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || (!selectedTopic && !customTopic)}
          className="btn-primary flex items-center gap-2 w-full justify-center"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <HiOutlineSparkles className="w-4 h-4" />
              Generate {TOOLS.find(t => t.key === activeTool)?.label}
            </>
          )}
        </button>
      </div>

      {/* Loading skeleton */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-card p-6 space-y-4"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-5 h-5 border-2 border-accent-blue/30 border-t-accent-blue rounded-full animate-spin" />
              <span className="text-sm text-white/50">AI is thinking...</span>
            </div>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-4 bg-white/[0.04] rounded-lg animate-pulse" style={{ width: `${Math.random() * 40 + 60}%` }} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 border-accent-red/30"
        >
          <p className="text-accent-red text-sm">{error}</p>
          <button onClick={handleGenerate} className="btn-secondary text-sm mt-3 flex items-center gap-2">
            <HiOutlineRefresh className="w-4 h-4" /> Retry
          </button>
        </motion.div>
      )}

      {/* Result */}
      <AnimatePresence>
        {result && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title">
                {TOOLS.find(t => t.key === activeTool)?.label} Result
              </h3>
              <button onClick={copyToClipboard} className="btn-secondary text-sm flex items-center gap-2">
                <HiOutlineClipboardCopy className="w-4 h-4" /> Copy
              </button>
            </div>

            {/* Flashcard interactive viewer */}
            {activeTool === 'flashcards' ? (
              <FlashcardViewer content={result} />
            ) : (
              <div className="prose prose-invert max-w-none text-sm text-white/80 leading-relaxed whitespace-pre-wrap">
                {result}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info */}
      {!result && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-6 text-center"
        >
          <HiOutlineSparkles className="w-12 h-12 text-white/15 mx-auto mb-3" />
          <p className="text-white/30 text-sm">Select a topic and tool to generate AI-powered study content</p>
          <p className="text-white/20 text-xs mt-2">
            {import.meta.env.VITE_AI_API_KEY
              ? '🟢 AI API connected'
              : '🟡 Using demo mode — set VITE_AI_API_KEY for live AI'}
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default AITools;
