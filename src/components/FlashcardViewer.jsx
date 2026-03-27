import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineRefresh, HiOutlineArrowLeft, HiOutlineArrowRight, HiOutlineLightBulb } from 'react-icons/hi';

const FlashcardViewer = ({ content }) => {
  const cards = parseFlashcards(content);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState(0);

  if (!cards.length) {
    return (
      <div className="text-center py-8 text-white/30 text-sm">
        <p>No flashcards to display</p>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  const goNext = () => {
    if (currentIndex < cards.length - 1) {
      setFlipped(false);
      setDirection(1);
      setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setFlipped(false);
      setDirection(-1);
      setTimeout(() => setCurrentIndex(prev => prev - 1), 150);
    }
  };

  const toggleFlip = () => setFlipped(prev => !prev);

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple"
            animate={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
        <span className="text-xs text-white/40 font-medium tabular-nums">
          {currentIndex + 1} / {cards.length}
        </span>
      </div>

      {/* Flashcard */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: direction * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -direction * 60 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="flashcard-container"
        >
          <div
            className={`flashcard ${flipped ? 'flipped' : ''}`}
            onClick={toggleFlip}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === ' ' && toggleFlip()}
          >
            {/* Front */}
            <div className="flashcard-face flashcard-front">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-accent-blue/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-accent-blue">Q</span>
                </div>
                <span className="badge bg-white/[0.06] text-white/30 text-[10px]">Click to flip</span>
              </div>
              <p className="text-base font-medium text-white leading-relaxed">{currentCard.front}</p>
              <div className="mt-auto pt-4 flex justify-center">
                <div className="flex gap-1">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-accent-blue/30 animate-pulse" style={{ animationDelay: `${i * 200}ms` }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Back */}
            <div className="flashcard-face flashcard-back">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-accent-green/20 flex items-center justify-center flex-shrink-0">
                  <HiOutlineLightBulb className="w-4 h-4 text-accent-green" />
                </div>
                <span className="badge bg-white/[0.06] text-white/30 text-[10px]">Answer</span>
              </div>
              <p className="text-sm text-white/85 leading-relaxed">{currentCard.back}</p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-30"
        >
          <HiOutlineArrowLeft className="w-4 h-4" />
          Previous
        </button>

        <button
          onClick={toggleFlip}
          className="p-3 rounded-xl bg-white/[0.06] border border-white/[0.1] text-white/50 hover:text-white hover:bg-white/[0.1] transition-all duration-300"
          title="Flip card"
        >
          <HiOutlineRefresh className="w-5 h-5" />
        </button>

        <button
          onClick={goNext}
          disabled={currentIndex === cards.length - 1}
          className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-30"
        >
          Next
          <HiOutlineArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Dot indicators */}
      <div className="flex justify-center gap-1.5 flex-wrap">
        {cards.map((_, i) => (
          <button
            key={i}
            onClick={() => { setFlipped(false); setCurrentIndex(i); }}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              i === currentIndex
                ? 'bg-accent-blue scale-125 shadow-glow-blue'
                : i < currentIndex
                  ? 'bg-accent-green/40'
                  : 'bg-white/10 hover:bg-white/20'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Parse AI-generated flashcard text into {front, back} objects.
 */
function parseFlashcards(text) {
  if (!text) return [];

  const cards = [];
  const lines = text.split('\n');

  let currentFront = '';
  let currentBack = '';
  let readingBack = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // Detect front/question markers
    const frontMatch = trimmed.match(/^(?:📋\s*)?(?:\*\*)?Front(?:\*\*)?[:\s]*(.*)/i) ||
                       trimmed.match(/^(?:📋\s*)?(?:\*\*)?Q(?:uestion)?(?:\*\*)?[:\s]*(.*)/i);

    // Detect back/answer markers
    const backMatch = trimmed.match(/^(?:💡\s*)?(?:\*\*)?Back(?:\*\*)?[:\s]*(.*)/i) ||
                      trimmed.match(/^(?:💡\s*)?(?:\*\*)?A(?:nswer)?(?:\*\*)?[:\s]*(.*)/i);

    if (frontMatch) {
      // If we had a previous card, save it
      if (currentFront && currentBack) {
        cards.push({ front: currentFront.trim(), back: currentBack.trim() });
      }
      currentFront = frontMatch[1] || '';
      currentBack = '';
      readingBack = false;
    } else if (backMatch) {
      currentBack = backMatch[1] || '';
      readingBack = true;
    } else if (trimmed === '---' || trimmed.match(/^Card\s+\d+/i) || trimmed.match(/^\*\*Card\s+\d+\*\*/i)) {
      // Card separator — save the previous card
      if (currentFront && currentBack) {
        cards.push({ front: currentFront.trim(), back: currentBack.trim() });
        currentFront = '';
        currentBack = '';
        readingBack = false;
      }
    } else if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('*These are')) {
      // Continuation of current section
      if (readingBack) {
        currentBack += (currentBack ? ' ' : '') + trimmed;
      } else if (currentFront) {
        currentFront += (currentFront ? ' ' : '') + trimmed;
      }
    }
  }

  // Don't forget the last card
  if (currentFront && currentBack) {
    cards.push({ front: currentFront.trim(), back: currentBack.trim() });
  }

  // Strip markdown bold markers
  return cards.map(c => ({
    front: c.front.replace(/\*\*/g, '').replace(/^["']|["']$/g, ''),
    back: c.back.replace(/\*\*/g, '').replace(/^["']|["']$/g, ''),
  }));
}

export default FlashcardViewer;
