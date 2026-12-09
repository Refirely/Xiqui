import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { PASSPORT_BIO } from '../data/passportData';
import {
  playHappyBirthdayCatSerenade,
  triggerHomeAutoPlayCatSerenadeTwice,
} from '../lib/catAudioAndPdf';
import { GoldenCatCompanion } from './GoldenCatCompanion';
import { ArrowRight, ShieldCheck, BookOpen, Volume2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PassportCoverProps {
  onOpenPassport: () => void;
}

export const PassportCover: React.FC<PassportCoverProps> = ({ onOpenPassport }) => {
  const [isUnsealing, setIsUnsealing] = useState(false);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'playing' | 'waiting_for_tap'>('idle');

  // Play the Happy Birthday cat audio automatically twice as soon as the home page loads
  useEffect(() => {
    const cleanup = triggerHomeAutoPlayCatSerenadeTwice((status) => {
      setAudioStatus(status);
      if (status === 'playing') {
        setTimeout(() => setAudioStatus('idle'), 11500);
      }
    });
    return () => cleanup();
  }, []);

  const handleUnseal = () => {
    if (isUnsealing) return;
    setIsUnsealing(true);

    // Play the Happy Birthday Cat Meow & Music-Box Serenade!
    playHappyBirthdayCatSerenade(1);

    // Champagne-gold & blush confetti burst
    confetti({
      particleCount: 70,
      spread: 80,
      origin: { y: 0.65 },
      colors: ['#C5A059', '#E3C98B', '#D98A7C', '#FAF8F5'],
    });

    setTimeout(() => {
      onOpenPassport();
    }, 850);
  };

  return (
    <div className="min-h-[100dvh] linen-texture py-4 sm:py-8 md:py-10 px-3 sm:px-6 lg:px-10 flex flex-col items-center justify-center">
      {/* Subtle Top Archival Header + Live Browser Audio Status Indicator */}
      <div className="text-center mb-3 sm:mb-4 flex flex-col items-center gap-2">
        <p className="font-mono-stamp text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#6E6764]">
          BESPOKE 25TH BIRTHDAY PASSPORT GIFT FROM GANESH · 10 DEC 2026
        </p>

        {audioStatus === 'waiting_for_tap' && (
          <button
            type="button"
            onClick={() => {
              playHappyBirthdayCatSerenade(2);
              setAudioStatus('playing');
              setTimeout(() => setAudioStatus('idle'), 11500);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF3E3] border border-[#C5A059] text-xs font-semibold text-[#5C1624] shadow-xs animate-pulse cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#9A7432]" />
            <span>🐱 Tap anywhere on your Passport to hear your 2x Birthday Cat Serenade!</span>
          </button>
        )}

        {audioStatus === 'playing' && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#231F20] border border-[#C5A059] text-[11px] font-medium text-[#E3C98B] shadow-xs">
            <Volume2 className="w-3.5 h-3.5 text-[#E3C98B] animate-bounce" />
            <span>🎵 Playing Xiqui’s 2x Happy Birthday Cat Serenade... 🐾</span>
          </div>
        )}
      </div>

      {/* Realistic Two-Page Open Portuguese Passport Spread:
          - Side 1 (Left on iPad/Desktop, Top Leaf on iPhone): Embossed Bordeaux Leather Portuguese Passport Cover
          - Center Spine: Gold-stitched passport binding crease
          - Side 2 (Right on iPad/Desktop, Bottom Leaf on iPhone): Laminated Bio Details Page & Ganesh's Birthday Wishes
      */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={
          isUnsealing
            ? {
                rotateY: -14,
                scale: 1.02,
                opacity: 0,
                transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
              }
            : { opacity: 1, y: 0, scale: 1 }
        }
        style={{ transformPerspective: 1600 }}
        className="relative w-full max-w-6xl rounded-[26px] sm:rounded-[32px] p-2 sm:p-3.5 bg-gradient-to-br from-[#3D0C16] via-[#541320] to-[#2E0810] border-2 border-[#C5A059]/85 shadow-2xl"
      >
        {/* Outer Gold Thread Passport Stitching Frame */}
        <div className="rounded-[20px] sm:rounded-[26px] border border-dashed border-[#E3C98B]/45 overflow-hidden grid grid-cols-1 md:grid-cols-12 relative">
          {/* ===================================================================
              SIDE 1: AUTHENTIC PORTUGUESE BORDEAUX PASSPORT COVER (LEFT / TOP)
             =================================================================== */}
          <div className="md:col-span-5 portugal-passport-bordeaux relative p-5 sm:p-7 lg:p-8 flex flex-col justify-between items-center text-center min-h-[370px] sm:min-h-[440px] md:min-h-[640px] select-none">
            {/* Gold Filigree Corner Accents on Cover */}
            <span className="pointer-events-none absolute top-3.5 left-3.5 w-6 h-6 border-t-2 border-l-2 border-[#E3C98B]/65 rounded-tl-md" />
            <span className="pointer-events-none absolute top-3.5 right-3.5 w-6 h-6 border-t-2 border-r-2 border-[#E3C98B]/65 rounded-tr-md" />
            <span className="pointer-events-none absolute bottom-3.5 left-3.5 w-6 h-6 border-b-2 border-l-2 border-[#E3C98B]/65 rounded-bl-md" />
            <span className="pointer-events-none absolute bottom-3.5 right-3.5 w-6 h-6 border-b-2 border-r-2 border-[#E3C98B]/65 rounded-br-md" />

            {/* Inner Gold Foil Embossed Frame Line */}
            <div className="pointer-events-none absolute inset-2.5 border border-[#E3C98B]/30 rounded-[16px]" />

            {/* Top Official Portuguese Cover Titles in Gold Foil */}
            <div className="relative z-10 pt-1 sm:pt-2 space-y-1.5">
              <p className="font-serif-luxury text-xs sm:text-sm md:text-base font-semibold tracking-[0.26em] uppercase gold-foil-embossed">
                UNIÃO EUROPEIA
              </p>
              <h1 className="font-serif-luxury text-lg sm:text-xl lg:text-2xl font-bold tracking-[0.18em] uppercase gold-foil-embossed">
                REPÚBLICA PORTUGUESA
              </h1>
              <div className="w-24 h-[1px] mx-auto bg-gradient-to-r from-transparent via-[#E3C98B]/75 to-transparent" />
            </div>

            {/* Center Gold Foil Portuguese Armillary Sphere Coat of Arms + Seamless Gold "F" Crest */}
            <div className="relative z-10 my-4 sm:my-6 flex flex-col items-center">
              <div className="relative w-36 h-36 sm:w-40 sm:h-40 lg:w-44 lg:h-44 flex items-center justify-center">
                {/* Subtle Radial Golden Glow Blending into Bordeaux Leather */}
                <div className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(227,201,139,0.22)_0%,rgba(92,22,36,0)_72%)]" />

                {/* Gold Foil Armillary Sphere & Bordeaux Escudo Shield */}
                <svg
                  viewBox="0 0 160 160"
                  className="w-full h-full text-[#E3C98B] drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]"
                  fill="none"
                >
                  <defs>
                    <linearGradient id="bordeauxGoldShield" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#651727" />
                      <stop offset="50%" stopColor="#4A101B" />
                      <stop offset="100%" stopColor="#350912" />
                    </linearGradient>
                  </defs>
                  {/* Outer Embossed Gold Ring */}
                  <circle
                    cx="80"
                    cy="80"
                    r="72"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray="3 3"
                    opacity="0.78"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="64"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  />
                  {/* Armillary Sphere Meridians & Parallels */}
                  <ellipse
                    cx="80"
                    cy="80"
                    rx="64"
                    ry="24"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    opacity="0.85"
                  />
                  <ellipse
                    cx="80"
                    cy="80"
                    rx="24"
                    ry="64"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    opacity="0.85"
                  />
                  <line
                    x1="16"
                    y1="80"
                    x2="144"
                    y2="80"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    opacity="0.75"
                  />
                  <line
                    x1="80"
                    y1="16"
                    x2="80"
                    y2="144"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    opacity="0.75"
                  />
                  {/* Diagonal Ecliptic Band of the Portuguese Armillary Sphere */}
                  <line
                    x1="26"
                    y1="115"
                    x2="134"
                    y2="45"
                    stroke="currentColor"
                    strokeWidth="3"
                    opacity="0.85"
                  />
                  {/* Portuguese Escudo Shield in Deep Bordeaux & Gold Foil Border */}
                  <path
                    d="M49 44 H111 V86 C111 109 80 124 80 124 C80 124 49 109 49 86 Z"
                    fill="url(#bordeauxGoldShield)"
                    stroke="currentColor"
                    strokeWidth="2.4"
                  />
                  <path
                    d="M53 48 H107 V85 C107 104 80 118 80 118 C80 118 53 104 53 85 Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.9"
                    strokeDasharray="2 2"
                    opacity="0.7"
                  />
                </svg>

                {/* Xiqui's Transparent Gold Filigree Letter "F" Blended Seamlessly Directly Onto the Red & Gold Shield */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <img
                    src={PASSPORT_BIO.crestFUrl}
                    alt="Francisca F Gold Foil Emblem"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 object-contain brightness-110 contrast-110 drop-shadow-[0_2px_5px_rgba(0,0,0,0.75)]"
                  />
                </div>
              </div>

              <p className="font-mono-stamp text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#E3C98B]/90 mt-2">
                EDIÇÃO XXV ANIVERSÁRIO · 54 NAÇÕES
              </p>
              <p className="font-serif-luxury italic text-sm sm:text-base text-[#FAF8F5]/90 mt-0.5">
                Francisca &ldquo;Xiqui&rdquo; Rito
              </p>
            </div>

            {/* Bottom Gold Foil PASSAPORTE Title & Biometric Chip Emblem */}
            <div className="relative z-10 pb-1 sm:pb-2 flex flex-col items-center space-y-2.5">
              <div className="w-28 h-[1px] mx-auto bg-gradient-to-r from-transparent via-[#E3C98B]/75 to-transparent" />
              <h2 className="font-serif-luxury text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.28em] uppercase gold-foil-embossed">
                PASSAPORTE
              </h2>

              {/* Official ICAO e-Passport Biometric Gold Foil Symbol */}
              <div className="flex items-center gap-2 pt-0.5">
                <svg
                  viewBox="0 0 36 22"
                  className="w-8 h-5 text-[#E3C98B]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="2" y="2" width="32" height="18" rx="2.5" />
                  <circle cx="18" cy="11" r="4.5" />
                  <line x1="2" y1="11" x2="13.5" y2="11" />
                  <line x1="22.5" y1="11" x2="34" y2="11" />
                </svg>
                <span className="font-mono-stamp text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#E3C98B]/85">
                  10 DEC 2001 — 10 DEC 2026
                </span>
              </div>
            </div>

            {/* Vertical Book Spine Crease on Right Edge of Cover (Visible on iPad & Desktop) */}
            <div className="hidden md:block pointer-events-none absolute top-0 bottom-0 right-0 w-4 passport-spine-vertical z-20" />
            {/* Horizontal Book Spine Crease on Bottom Edge of Cover (Visible on iPhone Portrait) */}
            <div className="md:hidden pointer-events-none absolute left-0 right-0 bottom-0 h-3 passport-spine-horizontal z-20" />
          </div>

          {/* ===================================================================
              SIDE 2: LAMINATED IDENTITY BIO PAGE & GANESH'S BIRTHDAY WISHES (RIGHT / BOTTOM)
             =================================================================== */}
          <div className="md:col-span-7 passport-laminated-page p-4 sm:p-6 lg:p-8 flex flex-col justify-between overflow-hidden">
            {/* Glossy Plastic Laminate Reflection Overlay */}
            <div className="passport-laminated-sheen absolute inset-0 pointer-events-none" />

            {/* Top Security Strip of the Laminated Identity Page */}
            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C5A059]/50 pb-2.5 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#5C1624] to-[#3A0C15] border border-[#C5A059] p-0.5 flex items-center justify-center shrink-0">
                    <img
                      src={PASSPORT_BIO.crestFUrl}
                      alt="Francisca F Crest"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <span className="block font-mono-stamp text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#5C1624]">
                      REPÚBLICA PORTUGUESA · PASSAPORTE N.º {PASSPORT_BIO.passportNumber}
                    </span>
                    <span className="block font-mono-stamp text-[8px] sm:text-[9px] text-[#6E6764] uppercase tracking-wider">
                      TIPO / TYPE: P · CÓDIGO / CODE: PRT · AUTORIDADE: GANESH VIP
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#5C1624]/10 border border-[#5C1624]/25">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#5C1624] shrink-0" />
                  <span className="font-mono-stamp text-[9px] sm:text-[10px] font-semibold text-[#5C1624]">
                    BIO & WISHES PAGE
                  </span>
                </div>
              </div>

              {/* Identity Bio Grid: Left Portrait Photo + Right Official Passport Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-center mb-4">
                {/* Left Column: Laminated Holder Portrait Photo + Gold F Seal */}
                <div className="sm:col-span-4 flex flex-col items-center">
                  <div className="relative w-36 sm:w-full max-w-[165px] aspect-[3/4] rounded-2xl border-2 border-[#C5A059] bg-white overflow-hidden shadow-md">
                    <img
                      src={PASSPORT_BIO.portraitUrl}
                      alt="Francisca 'Xiqui' Rito Passport Portrait"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                    {/* Laminated holographic security sheen over photo */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none" />
                    {/* Gold F Monogram Seal on bottom-right corner of photo in Bordeaux & Gold */}
                    <div className="absolute bottom-1.5 right-1.5 w-9 h-9 rounded-full bg-gradient-to-br from-[#5C1624] to-[#3A0C15] p-1 border-2 border-[#E3C98B] shadow-md flex items-center justify-center">
                      <img
                        src={PASSPORT_BIO.crestFUrl}
                        alt="F Gold Seal"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  <p className="font-mono-stamp text-[9px] sm:text-[10px] uppercase tracking-widest text-[#5C1624] font-semibold mt-1.5">
                    TITULAR: XIQUI (YOU) · 54 FLAGS
                  </p>
                </div>

                {/* Right Column: Official Portuguese Passport Data Fields */}
                <div className="sm:col-span-8 bg-white/90 border border-[#C5A059]/45 rounded-xl p-3.5 sm:p-4 space-y-2 shadow-2xs">
                  <div className="grid grid-cols-2 gap-2 border-b border-[#EAE5DC] pb-1.5">
                    <div>
                      <p className="font-mono-stamp text-[8px] sm:text-[9px] uppercase tracking-widest text-[#6E6764]">
                        1. APELIDO / SURNAME
                      </p>
                      <p className="font-serif-luxury text-base sm:text-lg font-bold text-[#231F20] leading-tight">
                        RITO
                      </p>
                    </div>
                    <div>
                      <p className="font-mono-stamp text-[8px] sm:text-[9px] uppercase tracking-widest text-[#6E6764]">
                        2. NOME PRÓPRIO / GIVEN NAME
                      </p>
                      <p className="font-serif-luxury text-base sm:text-lg font-bold text-[#231F20] leading-tight">
                        FRANCISCA (&ldquo;XIQUI&rdquo;)
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-b border-[#EAE5DC] pb-1.5">
                    <div>
                      <p className="font-mono-stamp text-[8px] sm:text-[9px] uppercase tracking-widest text-[#6E6764]">
                        3. NACIONALIDADE
                      </p>
                      <p className="text-[11px] sm:text-xs font-semibold text-[#231F20] mt-0.5">
                        PORTUGUESA 🇵🇹
                      </p>
                    </div>
                    <div>
                      <p className="font-mono-stamp text-[8px] sm:text-[9px] uppercase tracking-widest text-[#6E6764]">
                        4. RESIDÊNCIA ATUAL
                      </p>
                      <p className="text-[11px] sm:text-xs font-semibold text-[#231F20] mt-0.5">
                        {PASSPORT_BIO.currentResidence}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-b border-[#EAE5DC] pb-1.5">
                    <div>
                      <p className="font-mono-stamp text-[8px] sm:text-[9px] uppercase tracking-widest text-[#6E6764]">
                        5. DATA DE NASCIMENTO
                      </p>
                      <p className="font-mono-stamp text-[11px] sm:text-xs font-bold text-[#231F20] mt-0.5">
                        10 DEC 2001
                      </p>
                    </div>
                    <div>
                      <p className="font-mono-stamp text-[8px] sm:text-[9px] uppercase tracking-widest text-[#6E6764]">
                        6. 25TH BIRTHDAY EDITION
                      </p>
                      <p className="font-mono-stamp text-[11px] sm:text-xs font-bold text-[#5C1624] mt-0.5">
                        10 DEC 2026
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="font-mono-stamp text-[8px] sm:text-[9px] uppercase tracking-widest text-[#6E6764]">
                      7. TÍTULO OFICIAL (CONFERRED BY GANESH)
                    </p>
                    <p className="text-[11px] sm:text-xs font-medium text-[#231F20] mt-0.5 leading-snug">
                      {PASSPORT_BIO.titleRank}
                    </p>
                  </div>
                </div>
              </div>

              {/* Ganesh's Personal 25th Birthday Wishes Section on the Facing Page */}
              <div className="bg-[#FAF6EE]/95 border-2 border-[#C5A059]/55 rounded-xl p-3.5 sm:p-4 mb-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                  <p className="font-mono-stamp text-[9px] sm:text-[10px] uppercase tracking-widest text-[#5C1624] font-bold">
                    ✨ GANESH’S 25TH BIRTHDAY WISHES FOR YOU, XIQUI
                  </p>
                  <span className="font-mono-stamp text-[9px] text-[#9A7432]">
                    LISBON 🇵🇹 → SHANGHAI 🇨🇳 → WORLD
                  </span>
                </div>
                <p className="font-serif-luxury italic text-sm sm:text-base lg:text-[17px] text-[#231F20] leading-relaxed">
                  &ldquo;{PASSPORT_BIO.coverDedication}&rdquo;
                </p>
              </div>
            </div>

            {/* Bottom Interactive Controls: Cat Serenade + Open Passport Button + Two-Line MRZ */}
            <div className="relative z-10 flex flex-col items-center gap-3 pt-1">
              <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <GoldenCatCompanion
                  mode="serenade"
                  caption="Tap Xiqui’s Kitten for Birthday Meow Music!"
                  compact
                />

                <button
                  type="button"
                  onClick={handleUnseal}
                  className="group relative w-full sm:w-auto min-h-[50px] px-5 sm:px-6 py-3 rounded-2xl gold-shimmer-button text-[#231F20] font-bold text-xs sm:text-sm shadow-md hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#5C1624] to-[#3A0C15] p-0.5 border border-[#E3C98B] shadow-2xs flex items-center justify-center shrink-0">
                    <img
                      src={PASSPORT_BIO.crestFUrl}
                      alt="F Monogram Crest"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <BookOpen className="w-4 h-4 text-[#231F20] shrink-0 hidden sm:inline" />
                  <span className="tracking-wide">
                    Open Your 25th Birthday Passport
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#231F20] group-hover:translate-x-1 transition-transform shrink-0" />
                </button>
              </div>

              {/* Official ICAO Two-Line Machine Readable Zone (MRZ) — Responsive for iPhone, iPad & Desktop */}
              <div className="w-full bg-white/95 border border-[#C5A059]/40 rounded-lg py-1.5 px-2.5 text-center overflow-hidden">
                <p className="font-mono-stamp text-[8.5px] sm:text-[10.5px] tracking-wider text-[#231F20]/85 break-all leading-relaxed select-all">
                  P&lt;PRTRITO&lt;&lt;FRANCISCA&lt;XIQUI&lt;&lt;SHANGHAI&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
                </p>
                <p className="font-mono-stamp text-[8.5px] sm:text-[10.5px] tracking-wider text-[#231F20]/85 break-all leading-relaxed select-all">
                  XIQUI25LUX54&lt;0PRT0112102F2612106GANESH&lt;&lt;&lt;&lt;25
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
