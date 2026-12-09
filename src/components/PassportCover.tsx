import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PASSPORT_BIO } from '../data/passportData';
import { playHappyBirthdayCatSerenade } from '../lib/catAudioAndPdf';
import { GoldenCatCompanion } from './GoldenCatCompanion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PassportCoverProps {
  onOpenPassport: () => void;
}

export const PassportCover: React.FC<PassportCoverProps> = ({ onOpenPassport }) => {
  const [isUnsealing, setIsUnsealing] = useState(false);

  const handleUnseal = () => {
    if (isUnsealing) return;
    setIsUnsealing(true);

    // Play the Happy Birthday Cat Meow & Music-Box Serenade!
    playHappyBirthdayCatSerenade();

    // Champagne-gold & blush confetti burst
    confetti({
      particleCount: 65,
      spread: 75,
      origin: { y: 0.65 },
      colors: ['#C5A059', '#E3C98B', '#D98A7C', '#FAF8F5'],
    });

    setTimeout(() => {
      onOpenPassport();
    }, 850);
  };

  return (
    <div className="min-h-screen linen-texture py-6 sm:py-10 px-3 sm:px-6 flex flex-col items-center justify-center">
      {/* Subtle Top Archival Header */}
      <div className="text-center mb-4">
        <p className="font-mono-stamp text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#6E6764]">
          BESPOKE 25TH BIRTHDAY GIFT FROM GANESH · 10 DEC 2026
        </p>
      </div>

      {/* Authentic Portuguese Bordeaux Passport Outer Jacket + Laminated Identity Bio Page */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={
          isUnsealing
            ? {
                rotateY: -18,
                scale: 1.03,
                opacity: 0,
                transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
              }
            : { opacity: 1, y: 0, scale: 1 }
        }
        style={{ transformPerspective: 1400 }}
        className="relative w-full max-w-2xl portugal-passport-bordeaux rounded-[28px] border-2 border-[#C5A059]/80 p-3.5 sm:p-6 md:p-8"
      >
        {/* Top Gold Foil Embossed Portuguese Passport Header on the Bordeaux Cover */}
        <div className="text-center pb-4 sm:pb-5">
          <div className="flex items-center justify-center gap-3 mb-2">
            {/* Official Armillary Sphere & Portuguese Escudo Emblem SVG in Gold Foil */}
            <svg
              viewBox="0 0 48 48"
              className="w-8 h-8 text-[#E3C98B] shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="24" cy="24" r="18" />
              <ellipse cx="24" cy="24" rx="18" ry="7" />
              <ellipse cx="24" cy="24" rx="7" ry="18" />
              <line x1="6" y1="24" x2="42" y2="24" />
              <line x1="24" y1="6" x2="24" y2="42" />
              <path
                d="M19 18h10v10c0 3.5-5 6-5 6s-5-2.5-5-6V18z"
                fill="#5C1624"
                stroke="#E3C98B"
                strokeWidth="1.6"
              />
            </svg>
            <div className="text-left">
              <p className="font-mono-stamp text-[10px] sm:text-xs uppercase tracking-[0.26em] text-[#E3C98B]">
                UNIÃO EUROPEIA · REPÚBLICA PORTUGUESA
              </p>
              <p className="font-serif-luxury text-lg sm:text-xl font-semibold tracking-wider text-[#FAF8F5]">
                PASSAPORTE · 25TH BIRTHDAY LUXURY EDITION
              </p>
            </div>
          </div>
        </div>

        {/* Inner Laminated Portuguese Passport Bio Page */}
        <div className="passport-laminated-page rounded-[20px] border-2 border-[#C5A059]/70 p-4 sm:p-7 overflow-hidden">
          {/* Glossy Plastic Laminate Reflection Overlay */}
          <div className="passport-laminated-sheen absolute inset-0 pointer-events-none" />

          {/* Laminated Page Top Security Strip */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#C5A059]/45 pb-3 mb-5">
            <div className="flex items-center gap-2">
              <img
                src={PASSPORT_BIO.crestFUrl}
                alt="Francisca F Crest"
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover border border-[#C5A059]"
              />
              <span className="font-mono-stamp text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#5C1624]">
                PORTUGAL · PASSAPORTE N.º {PASSPORT_BIO.passportNumber}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#5C1624]/10 border border-[#5C1624]/25">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5C1624]" />
              <span className="font-mono-stamp text-[10px] font-semibold text-[#5C1624]">
                LAMINATED VIP BIO PAGE
              </span>
            </div>
          </div>

          {/* Main Laminated Identity Bio Grid: Left Photo + Right Details */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center mb-6">
            {/* Left Column: Laminated Passport Holder Portrait Photo + F Crest Seal */}
            <div className="sm:col-span-5 flex flex-col items-center">
              <div className="relative w-44 sm:w-full max-w-[195px] aspect-[3/4] rounded-2xl border-2 border-[#C5A059] bg-gradient-to-b from-[#F5EFE2] to-[#E8DEC8] overflow-hidden shadow-md">
                <img
                  src={PASSPORT_BIO.portraitUrl}
                  alt="Francisca 'Xiqui' Rito Passport Portrait"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                {/* Laminated holographic corner foil over photo */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none" />
                <img
                  src={PASSPORT_BIO.crestFUrl}
                  alt="F Gold Seal"
                  referrerPolicy="no-referrer"
                  className="absolute bottom-2 right-2 w-10 h-10 rounded-full object-cover border-2 border-[#C5A059] shadow-sm"
                />
              </div>
              <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#6E6764] mt-2">
                TITULAR: XIQUI (YOU) · 54 FLAGS
              </p>
            </div>

            {/* Right Column: Official Portuguese Passport Bio Fields */}
            <div className="sm:col-span-7 bg-white/85 border border-[#C5A059]/40 rounded-xl p-4 space-y-2.5 shadow-2xs">
              <div className="grid grid-cols-2 gap-2 border-b border-[#EAE5DC] pb-2">
                <div>
                  <p className="font-mono-stamp text-[9px] uppercase tracking-widest text-[#6E6764]">
                    APELIDO / SURNAME
                  </p>
                  <p className="font-serif-luxury text-lg font-bold text-[#231F20]">
                    RITO
                  </p>
                </div>
                <div>
                  <p className="font-mono-stamp text-[9px] uppercase tracking-widest text-[#6E6764]">
                    NOME PRÓPRIO / GIVEN NAME
                  </p>
                  <p className="font-serif-luxury text-lg font-bold text-[#231F20]">
                    FRANCISCA (&ldquo;XIQUI&rdquo;)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-b border-[#EAE5DC] pb-2">
                <div>
                  <p className="font-mono-stamp text-[9px] uppercase tracking-widest text-[#6E6764]">
                    NACIONALIDADE / NATIONALITY
                  </p>
                  <p className="text-xs font-semibold text-[#231F20] mt-0.5">
                    {PASSPORT_BIO.nationality}
                  </p>
                </div>
                <div>
                  <p className="font-mono-stamp text-[9px] uppercase tracking-widest text-[#6E6764]">
                    RESIDÊNCIA / RESIDENCE
                  </p>
                  <p className="text-xs font-semibold text-[#231F20] mt-0.5">
                    {PASSPORT_BIO.currentResidence}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-b border-[#EAE5DC] pb-2">
                <div>
                  <p className="font-mono-stamp text-[9px] uppercase tracking-widest text-[#6E6764]">
                    DATA DE NASCIMENTO / DOB
                  </p>
                  <p className="font-mono-stamp text-xs font-bold text-[#231F20] mt-0.5">
                    10 DEC 2001
                  </p>
                </div>
                <div>
                  <p className="font-mono-stamp text-[9px] uppercase tracking-widest text-[#6E6764]">
                    25TH ANNIVERSARY ISSUE
                  </p>
                  <p className="font-mono-stamp text-xs font-bold text-[#5C1624] mt-0.5">
                    10 DEC 2026
                  </p>
                </div>
              </div>

              <div>
                <p className="font-mono-stamp text-[9px] uppercase tracking-widest text-[#6E6764]">
                  SPECIAL HONORS (ISSUED BY GANESH)
                </p>
                <p className="text-xs font-medium text-[#231F20] mt-0.5 leading-snug">
                  {PASSPORT_BIO.titleRank}
                </p>
              </div>
            </div>
          </div>

          {/* Personal 25th Birthday Dedication from Ganesh */}
          <div className="relative z-10 bg-[#FAF6EE]/95 border border-[#C5A059]/45 rounded-xl p-4 sm:p-5 mb-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#5C1624] font-semibold">
                25TH BIRTHDAY DEDICATION TO YOU, XIQUI · FROM GANESH
              </p>
            </div>
            <p className="font-serif-luxury italic text-base sm:text-lg text-[#231F20] leading-relaxed">
              &ldquo;{PASSPORT_BIO.coverDedication}&rdquo;
            </p>
          </div>

          {/* Interactive Cat Birthday Serenade + Open Passport Button */}
          <div className="relative z-10 flex flex-col items-center gap-3.5">
            <GoldenCatCompanion
              mode="serenade"
              caption="Tap Xiqui’s Birthday Kitten for a Meow Serenade!"
              compact
            />

            <button
              type="button"
              onClick={handleUnseal}
              className="group relative w-full sm:w-auto min-h-[54px] px-7 py-3.5 rounded-2xl gold-shimmer-button text-[#231F20] font-semibold text-sm sm:text-base shadow-md hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-3 cursor-pointer"
            >
              <img
                src={PASSPORT_BIO.crestFUrl}
                alt="F Monogram Crest"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-[#231F20]/30 shadow-xs group-hover:scale-105 transition-transform shrink-0"
              />
              <span className="tracking-wide">
                Open Your 25th Birthday Passport
              </span>
              <ArrowRight className="w-4 h-4 text-[#231F20] group-hover:translate-x-1 transition-transform shrink-0" />
            </button>

            {/* Responsive Two-Line Machine Readable Zone (MRZ) that never overflows on mobile */}
            <div className="w-full bg-white/90 border border-[#C5A059]/35 rounded-lg py-2 px-3 mt-1 text-center overflow-hidden">
              <p className="font-mono-stamp text-[9px] sm:text-[11px] tracking-wider text-[#231F20]/85 break-all leading-relaxed select-all">
                P&lt;PRTRITO&lt;&lt;FRANCISCA&lt;XIQUI&lt;&lt;SHANGHAI&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
              </p>
              <p className="font-mono-stamp text-[9px] sm:text-[11px] tracking-wider text-[#231F20]/85 break-all leading-relaxed select-all">
                XIQUI25LUX54&lt;0PRT0112102F2612106GANESH&lt;&lt;&lt;&lt;25
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
