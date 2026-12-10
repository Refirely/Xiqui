import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VisitedCountry } from '../data/passportData';
import { CountryFlag } from './CountryFlag';
import { Plane } from 'lucide-react';

interface PassportImmigrationStampProps {
  country: VisitedCountry;
}

const STAMP_INK_THEMES = [
  {
    border: 'border-[#6E1A2B]',
    text: 'text-[#6E1A2B]',
    bg: 'bg-[#FCF8F2]/92',
    badgeBg: 'bg-[#6E1A2B]/10',
    shadow: 'shadow-[0_6px_20px_rgba(110,26,43,0.18)]',
  },
  {
    border: 'border-[#1B365D]',
    text: 'text-[#1B365D]',
    bg: 'bg-[#FCF8F2]/92',
    badgeBg: 'bg-[#1B365D]/10',
    shadow: 'shadow-[0_6px_20px_rgba(27,54,93,0.18)]',
  },
  {
    border: 'border-[#7A491C]',
    text: 'text-[#7A491C]',
    bg: 'bg-[#FCF8F2]/92',
    badgeBg: 'bg-[#7A491C]/10',
    shadow: 'shadow-[0_6px_20px_rgba(122,73,28,0.18)]',
  },
  {
    border: 'border-[#1E4B3A]',
    text: 'text-[#1E4B3A]',
    bg: 'bg-[#FCF8F2]/92',
    badgeBg: 'bg-[#1E4B3A]/10',
    shadow: 'shadow-[0_6px_20px_rgba(30,75,58,0.18)]',
  },
];

function getStampStyleForCountry(code: string) {
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = (hash * 31 + code.charCodeAt(i)) % 997;
  }
  const theme = STAMP_INK_THEMES[hash % STAMP_INK_THEMES.length];
  // Slight realistic hand-stamped angle between -6.5deg and +5.5deg (avoiding 0)
  const angles = [-6, -4.5, -3.5, 3.5, 4.5, 5.5];
  const rotate = angles[hash % angles.length];
  return { theme, rotate };
}

export const PassportImmigrationStamp: React.FC<PassportImmigrationStampProps> = ({
  country,
}) => {
  const { theme, rotate } = getStampStyleForCountry(country.code);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={country.code}
        initial={{ scale: 1.48, opacity: 0, rotate: rotate - 8 }}
        animate={{ scale: 1, opacity: 1, rotate }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{
          type: 'spring',
          stiffness: 360,
          damping: 20,
        }}
        className={`pointer-events-none select-none relative rounded-2xl border-[2.5px] ${theme.border} ${theme.bg} ${theme.text} ${theme.shadow} backdrop-blur-[2px] p-1 sm:p-1.5 w-[158px] sm:w-[210px] md:w-[228px]`}
      >
        {/* Distressed Ink Grain Overlay to mimic real physical passport ink on paper */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-20 mix-blend-multiply"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.85) 0.75px, transparent 0)',
            backgroundSize: '5px 5px',
          }}
        />

        {/* Inner Dashed Security Ring */}
        <div
          className={`relative rounded-xl border-[1.5px] border-dashed ${theme.border} px-2 py-1.5 sm:px-3 sm:py-2 flex flex-col items-center text-center`}
        >
          {/* Top Immigration Authority Arch Text */}
          <div className="w-full flex items-center justify-between gap-1 text-[7.5px] sm:text-[9px] font-mono-stamp font-bold uppercase tracking-[0.14em] opacity-90">
            <span>★ VIP ENTRY</span>
            <Plane className="w-2.5 h-2.5 sm:w-3 sm:h-3 rotate-45 shrink-0" />
            <span>ADMITTED ★</span>
          </div>

          {/* Center Date / Country Port Cartouche Box */}
          <div
            className={`w-full my-1 sm:my-1.5 py-1 sm:py-1.5 px-1.5 sm:px-2 rounded-lg border-[1.5px] ${theme.border} ${theme.badgeBg} flex flex-col items-center justify-center gap-0.5`}
          >
            <div className="flex items-center justify-center gap-1.5 max-w-full">
              <CountryFlag flag={country.flag} name={country.name} size="sm" />
              <span className="font-serif-luxury text-xs sm:text-base font-extrabold uppercase tracking-wider truncate">
                {country.name}
              </span>
            </div>

            <div className="flex items-center justify-center gap-1.5 font-mono-stamp text-[8px] sm:text-[10px] font-bold tracking-widest uppercase">
              <span>{country.stampCode}</span>
            </div>
          </div>

          {/* Bottom Holder & Passport Stamp Serial Line */}
          <div className="w-full flex items-center justify-between text-[7px] sm:text-[8.5px] font-mono-stamp font-bold uppercase tracking-wider opacity-85">
            <span>XIQUI · XXV</span>
            <span>•</span>
            <span>{country.code} · APPROVED</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
