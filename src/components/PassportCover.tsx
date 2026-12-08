import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PASSPORT_BIO } from '../data/passportData';
import { Compass, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PassportCoverProps {
  onOpenPassport: () => void;
}

export const PassportCover: React.FC<PassportCoverProps> = ({ onOpenPassport }) => {
  const [isUnsealing, setIsUnsealing] = useState(false);

  const handleUnseal = () => {
    if (isUnsealing) return;
    setIsUnsealing(true);

    // Subtle champagne-gold & blush confetti burst on unsealing
    confetti({
      particleCount: 55,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#C5A059', '#E3C98B', '#D98A7C', '#FAF8F5'],
    });

    setTimeout(() => {
      onOpenPassport();
    }, 650);
  };

  return (
    <div className="min-h-screen linen-texture py-8 px-4 sm:px-6 flex flex-col items-center justify-center">
      {/* Subtle Top Archival Header */}
      <div className="text-center mb-5">
        <p className="font-mono-stamp text-[11px] uppercase tracking-[0.22em] text-[#6E6764]">
          BESPOKE 25TH BIRTHDAY GIFT FROM GANESH · LISBOA &amp; SHANGHAI EDITION · 10 DEC 2026
        </p>
      </div>

      {/* Tactile Cream & Gold-Foil Embossed 25th Birthday Passport Cover */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={
          isUnsealing
            ? {
                rotateY: -18,
                scale: 1.03,
                opacity: 0,
                transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
              }
            : { opacity: 1, y: 0, scale: 1 }
        }
        style={{ transformPerspective: 1400 }}
        className="relative w-full max-w-xl passport-cover-leather rounded-[28px] border-2 border-[#C5A059]/60 p-5 sm:p-8 md:p-10"
      >
        {/* Inner Gold Filigree Frame */}
        <div className="relative border border-[#C5A059]/50 rounded-[20px] p-6 sm:p-8 bg-[#FAF8F5]/60 backdrop-blur-xs">
          {/* 4 Embossed Gold Corner Filigree Accents */}
          <svg
            className="w-7 h-7 text-[#C5A059] absolute top-2.5 left-2.5 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            <path d="M2 12V4a2 2 0 0 1 2-2h8" />
            <path d="M6 6h4M6 6v4" />
          </svg>
          <svg
            className="w-7 h-7 text-[#C5A059] absolute top-2.5 right-2.5 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            <path d="M22 12V4a2 2 0 0 0-2-2h-8" />
            <path d="M18 6h-4M18 6v4" />
          </svg>
          <svg
            className="w-7 h-7 text-[#C5A059] absolute bottom-2.5 left-2.5 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            <path d="M2 12v8a2 2 0 0 0 2 2h8" />
            <path d="M6 18h4M6 18v-4" />
          </svg>
          <svg
            className="w-7 h-7 text-[#C5A059] absolute bottom-2.5 right-2.5 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            <path d="M22 12v8a2 2 0 0 1-2 2h-8" />
            <path d="M18 18h-4M18 18v-4" />
          </svg>

          {/* Top Title */}
          <div className="text-center border-b border-[#C5A059]/30 pb-5 mb-6">
            <p className="font-mono-stamp text-xs uppercase tracking-[0.26em] text-[#9A7432] mb-1.5">
              PASSAPORTE DE VIAGEM · EDIÇÃO DE LUXO XXV
            </p>
            <h1
              className="font-serif-luxury text-3xl sm:text-4xl md:text-[42px] font-semibold tracking-tight text-[#231F20] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Xiqui’s 25th Birthday Passport &amp; Travel Journal
            </h1>
            <p className="text-xs text-[#6E6764] mt-2 font-mono-stamp tracking-widest uppercase">
              GIFTED TO YOU BY GANESH · 54 COUNTRIES STAMPED BY 25
            </p>
          </div>

          {/* Embossed VIP Crest Emblem */}
          <div className="flex justify-center my-5">
            <div className="relative w-24 h-24 rounded-full border-2 border-[#C5A059] bg-gradient-to-br from-[#FBF8F1] via-[#F2E8D5] to-[#E5D4B3] flex flex-col items-center justify-center shadow-inner">
              <div className="w-20 h-20 rounded-full border border-dashed border-[#9A7432]/60 flex flex-col items-center justify-center">
                <Compass className="w-7 h-7 text-[#9A7432] mb-0.5" />
                <span className="font-serif-luxury text-base font-bold tracking-widest text-[#231F20]">
                  XXV
                </span>
                <span className="font-mono-stamp text-[9px] tracking-widest text-[#9A7432]">
                  54 FLAGS
                </span>
              </div>
            </div>
          </div>

          {/* Passport Bio Specifications Grid */}
          <div className="bg-white/90 border border-[#C5A059]/35 rounded-xl p-4 sm:p-5 mb-6 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-[#EAE5DC] pb-3">
              <div>
                <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#6E6764]">
                  HOLDER / TITULAR
                </p>
                <p className="font-serif-luxury text-xl font-semibold text-[#231F20]">
                  {PASSPORT_BIO.holderLine}
                </p>
              </div>
              <div>
                <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#6E6764]">
                  PASSPORT NO. / N.º DO PASSAPORTE
                </p>
                <p className="font-mono-stamp text-sm font-bold text-[#9A7432] mt-0.5">
                  {PASSPORT_BIO.passportNumber}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-[#EAE5DC] pb-3">
              <div>
                <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#6E6764]">
                  NATIONALITY / NACIONALIDADE
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#231F20] mt-0.5">
                  {PASSPORT_BIO.nationality}
                </p>
              </div>
              <div>
                <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#6E6764]">
                  CURRENT RESIDENCE / RESIDÊNCIA ATUAL
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#231F20] mt-0.5">
                  {PASSPORT_BIO.currentResidence}
                </p>
              </div>
            </div>

            <div className="border-b border-[#EAE5DC] pb-3">
              <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#6E6764]">
                DATE OF BIRTH &amp; 25TH BIRTHDAY EDITION
              </p>
              <p className="font-mono-stamp text-xs sm:text-sm text-[#231F20] font-medium mt-0.5">
                {PASSPORT_BIO.editionLabel}
              </p>
            </div>

            <div>
              <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#6E6764]">
                OFFICIAL TITLE &amp; RANK (ASSIGNED BY GANESH)
              </p>
              <p className="text-xs sm:text-sm font-medium text-[#231F20] mt-0.5 leading-snug">
                {PASSPORT_BIO.titleRank}
              </p>
            </div>
          </div>

          {/* Funny & Personal Birthday Dedication Box from Ganesh */}
          <div className="bg-[#FAF6EE] border border-[#C5A059]/40 rounded-xl p-4 sm:p-5 mb-7">
            <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#D98A7C] mb-1.5">
              25TH BIRTHDAY DEDICATION TO YOU, XIQUI · FROM GANESH
            </p>
            <p className="font-serif-luxury italic text-base sm:text-lg text-[#231F20] leading-relaxed">
              &ldquo;{PASSPORT_BIO.coverDedication}&rdquo;
            </p>
          </div>

          {/* Interactive Gold Wax Seal / Latch Button */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={handleUnseal}
              className="group relative w-full sm:w-auto min-h-[54px] px-8 py-3.5 rounded-2xl gold-shimmer-button text-[#231F20] font-semibold text-sm sm:text-base shadow-md hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-3 cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-[#231F20] text-[#E3C98B] flex items-center justify-center font-serif-luxury text-xs font-bold tracking-wider shadow-xs group-hover:rotate-12 transition-transform">
                XR
              </span>
              <span className="tracking-wide whitespace-nowrap">
                Open Your 25th Birthday Passport
              </span>
              <ArrowRight className="w-4 h-4 text-[#231F20] group-hover:translate-x-1 transition-transform" />
            </button>

            <p className="font-mono-stamp text-[11px] text-[#6E6764] mt-3 text-center">
              P&lt;PRTRITO&lt;&lt;FRANCISCA&lt;XIQUI&lt;&lt;SHANGHAI&lt;&lt;GIFT&lt;FROM&lt;GANESH&lt;25LUX54
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
