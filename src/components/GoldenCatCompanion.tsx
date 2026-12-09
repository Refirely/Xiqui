import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playCuteCatMeow, playHappyBirthdayCatSerenade } from '../lib/catAudioAndPdf';
import { Music } from 'lucide-react';

interface GoldenCatCompanionProps {
  caption?: string;
  mode?: 'serenade' | 'meow';
  compact?: boolean;
}

export const GoldenCatCompanion: React.FC<GoldenCatCompanionProps> = ({
  caption = 'Tap the birthday kitten for a meow serenade!',
  mode = 'meow',
  compact = false,
}) => {
  const [purring, setPurring] = useState(false);
  const [meowBubble, setMeowBubble] = useState<string | null>(null);

  const meowPhrases = [
    'Meow! Happy 25th, Xiqui! 🐾',
    'Purrrr... 54 flags & counting! ✨',
    'Meow from Ganesh! Party soon! 🥂',
    'Paws up for the Queen of Shanghai & Lisbon! 🐱',
  ];

  const handleCatClick = () => {
    setPurring(true);
    if (mode === 'serenade') {
      playHappyBirthdayCatSerenade();
      setMeowBubble('🎵 Meow-Meow Happy Birthday to Xiqui! 🎵');
    } else {
      playCuteCatMeow(0.95 + Math.random() * 0.2);
      const randomPhrase = meowPhrases[Math.floor(Math.random() * meowPhrases.length)];
      setMeowBubble(randomPhrase);
    }

    setTimeout(() => {
      setPurring(false);
    }, 1400);

    setTimeout(() => {
      setMeowBubble(null);
    }, 3200);
  };

  return (
    <div className="inline-flex flex-col items-center">
      <div className="relative">
        <AnimatePresence>
          {meowBubble && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: -4, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.9 }}
              className="absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#231F20] text-[#FAF8F5] border border-[#C5A059] px-3 py-1 rounded-xl text-[11px] font-medium shadow-md z-20"
            >
              {meowBubble}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={handleCatClick}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          animate={
            purring
              ? { rotate: [0, -5, 5, -4, 4, 0], y: [0, -3, 0] }
              : { y: [0, -1.5, 0] }
          }
          transition={
            purring
              ? { duration: 0.6 }
              : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
          }
          className={`group flex items-center gap-2.5 rounded-2xl border border-[#C5A059]/50 bg-[#FAF6EE]/95 hover:bg-[#FAF3E3] transition-colors cursor-pointer shadow-2xs ${
            compact ? 'px-3 py-1.5' : 'px-4 py-2'
          }`}
          title="Click for a cute cat meow birthday serenade!"
        >
          {/* Minimalist Luxury Champagne-Gold Cat SVG */}
          <svg
            viewBox="0 0 64 56"
            className={`${compact ? 'w-7 h-7' : 'w-9 h-9'} shrink-0`}
            aria-label="Xiqui's Golden Birthday Cat"
          >
            {/* Wagging Cat Tail */}
            <motion.path
              d="M48 42 C58 40, 61 28, 55 23"
              fill="none"
              stroke="#C5A059"
              strokeWidth="3.5"
              strokeLinecap="round"
              animate={{
                d: [
                  'M48 42 C58 40, 61 28, 55 23',
                  'M48 42 C60 44, 62 33, 57 26',
                  'M48 42 C58 40, 61 28, 55 23',
                ],
              }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Cat Body */}
            <ellipse
              cx="34"
              cy="40"
              rx="15"
              ry="11"
              fill="#F3E5C8"
              stroke="#9A7432"
              strokeWidth="1.8"
            />
            {/* Gold Collar with Diamond Tag */}
            <path
              d="M23 32 Q32 36 41 32"
              fill="none"
              stroke="#C5A059"
              strokeWidth="2.4"
            />
            <circle cx="32" cy="35.5" r="2.2" fill="#D98A7C" stroke="#9A7432" strokeWidth="0.8" />
            {/* Cat Head */}
            <circle
              cx="32"
              cy="22"
              r="12"
              fill="#FAF3E3"
              stroke="#9A7432"
              strokeWidth="1.8"
            />
            {/* Left & Right Cat Ears */}
            <polygon
              points="21,16 19,5 28,11"
              fill="#FAF3E3"
              stroke="#9A7432"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon points="21.5,14 20.5,7.5 26.5,11.5" fill="#D98A7C" opacity="0.65" />
            <polygon
              points="43,16 45,5 36,11"
              fill="#FAF3E3"
              stroke="#9A7432"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon points="42.5,14 43.5,7.5 37.5,11.5" fill="#D98A7C" opacity="0.65" />
            {/* Tiny Golden Crown on Cat */}
            <polygon
              points="27,10 29,4 32,8 35,4 37,10"
              fill="#C5A059"
              stroke="#8C6625"
              strokeWidth="1"
            />
            {/* Eyes */}
            <circle cx="27.5" cy="21" r="1.7" fill="#231F20" />
            <circle cx="36.5" cy="21" r="1.7" fill="#231F20" />
            {/* Pink Nose & Whiskers */}
            <polygon points="30.5,24 33.5,24 32,26" fill="#D98A7C" />
            <path
              d="M29 27 Q32 29 35 27"
              fill="none"
              stroke="#231F20"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <line x1="16" y1="22" x2="23" y2="23" stroke="#9A7432" strokeWidth="1" />
            <line x1="16" y1="25" x2="23" y2="25" stroke="#9A7432" strokeWidth="1" />
            <line x1="41" y1="23" x2="48" y2="22" stroke="#9A7432" strokeWidth="1" />
            <line x1="41" y1="25" x2="48" y2="25" stroke="#9A7432" strokeWidth="1" />
            {/* Front Paws */}
            <ellipse cx="27" cy="49" rx="3.5" ry="2.2" fill="#FAF3E3" stroke="#9A7432" strokeWidth="1.4" />
            <ellipse cx="37" cy="49" rx="3.5" ry="2.2" fill="#FAF3E3" stroke="#9A7432" strokeWidth="1.4" />
          </svg>

          <div className="text-left">
            <span className="block text-xs font-semibold text-[#231F20] group-hover:text-[#9A7432] transition-colors">
              {caption}
            </span>
            <span className="inline-flex items-center gap-1 font-mono-stamp text-[10px] text-[#9A7432]">
              <Music className="w-3 h-3 text-[#C5A059]" />
              <span>{mode === 'serenade' ? 'Happy Birthday Cat Audio' : 'Tap to Purr & Meow'}</span>
            </span>
          </div>
        </motion.button>
      </div>
    </div>
  );
};
