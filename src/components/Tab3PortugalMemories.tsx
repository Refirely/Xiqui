import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PORTUGAL_MEMORIES, PASSPORT_BIO, PortugalMemoryCard } from '../data/passportData';
import { playCuteCatMeow } from '../lib/catAudioAndPdf';
import { GoldenCatCompanion } from './GoldenCatCompanion';
import { MapPin, Camera, ArrowRight, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GoldScratchCardProps {
  memory: PortugalMemoryCard;
  onCardRevealed: (id: string) => void;
}

const GoldScratchCard: React.FC<GoldScratchCardProps> = ({
  memory,
  onCardRevealed,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Paint realistic champagne-gold foil onto the canvas on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(Math.floor(rect.width), 320);
    const height = Math.max(Math.floor(rect.height), 240);

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';

    // Metallic Champagne-Gold Foil Gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#B89043');
    grad.addColorStop(0.28, '#DFC484');
    grad.addColorStop(0.5, '#F2E0B2');
    grad.addColorStop(0.72, '#C5A059');
    grad.addColorStop(1, '#9A7432');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal foil sheen lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    for (let x = -height; x < width + height; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - height * 0.6, height);
      ctx.stroke();
    }

    // Inner filigree border on foil
    ctx.strokeStyle = 'rgba(35, 31, 32, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(14, 14, width - 28, height - 28);

    // Stamped Location Pin & Playful Scratch Hint Text on Foil
    ctx.fillStyle = '#231F20';
    ctx.textAlign = 'center';

    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.fillText(`📍 ${memory.locationPin.toUpperCase()}`, width / 2, height / 2 - 22);

    ctx.font = 'italic 600 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(memory.scratchHint, width / 2, height / 2 + 8);

    ctx.font = '10px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(35, 31, 32, 0.72)';
    ctx.fillText('SCRATCH GOLD FOIL WITH YOUR FINGER OR CURSOR', width / 2, height / 2 + 34);
  }, [memory]);

  const checkScratchedPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const imageData = ctx.getImageData(0, 0, width, height).data;
    let transparentPixels = 0;
    let totalSampled = 0;

    for (let i = 3; i < imageData.length; i += 64) {
      totalSampled++;
      if (imageData[i] < 128) {
        transparentPixels++;
      }
    }

    const ratio = transparentPixels / Math.max(totalSampled, 1);
    if (ratio > 0.45) {
      setIsRevealed(true);
      onCardRevealed(memory.id);
      playCuteCatMeow(1.06);
      confetti({
        particleCount: 35,
        spread: 55,
        origin: { y: 0.7 },
        colors: ['#C5A059', '#E3C98B', '#D98A7C'],
      });
    }
  };

  const scratchAtPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isRevealed) return;
    isDrawingRef.current = true;
    scratchAtPoint(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || isRevealed) return;
    scratchAtPoint(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    checkScratchedPercentage();
  };

  return (
    <motion.div
      layout
      className="bg-white border border-[#C5A059]/40 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
    >
      {/* Top Photo / Gold Foil Scratch Viewport */}
      <div
        ref={containerRef}
        className="relative w-full aspect-[4/3] bg-[#F3EDE0] overflow-hidden select-none"
      >
        {!imageError ? (
          <img
            src={memory.photoUrl}
            alt={`${memory.title} — ${memory.locationPin}`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#FBF8F1] via-[#F2E8D5] to-[#E6D4B2] flex flex-col items-center justify-center p-6 text-center">
            <Camera className="w-8 h-8 text-[#9A7432] mb-2" />
            <p className="font-serif-luxury text-xl font-semibold text-[#231F20]">
              {memory.title}
            </p>
            <p className="font-mono-stamp text-xs text-[#6E6764] mt-1">
              {memory.placeholderTag} · {memory.locationPin}
            </p>
          </div>
        )}

        {/* Top-Left Date & Stamp Overlay on Revealed Photo */}
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs border border-[#C5A059]/40 px-3 py-1 rounded-lg shadow-2xs">
          <span className="font-mono-stamp text-[10px] font-bold tracking-wider text-[#231F20]">
            {memory.dateStamp}
          </span>
        </div>

        {/* HTML5 Canvas Champagne-Gold Foil Overlay */}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{ touchAction: 'none' }}
          className={`
            absolute inset-0 w-full h-full cursor-crosshair transition-opacity duration-700
            ${isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'}
          `}
        />
      </div>

      {/* Card Editorial Caption Footer */}
      <div className="p-5 flex-1 flex flex-col justify-between bg-white">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#6E6764] mb-1.5">
            <span className="inline-flex items-center gap-1 font-mono-stamp text-[11px] text-[#9A7432]">
              <MapPin className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
              <span className="truncate">{memory.locationPin}</span>
            </span>
            <span className="font-mono-stamp text-[10px] text-[#6E6764] shrink-0">
              {memory.coordinates}
            </span>
          </div>

          <h4 className="font-serif-luxury text-xl font-semibold text-[#231F20] mb-1.5">
            {memory.title}
          </h4>

          <p className="text-xs sm:text-sm text-[#6E6764] leading-relaxed">
            {isRevealed
              ? memory.caption
              : 'Scratch away the champagne-gold foil above with your finger or cursor to unseal this Portugal memory with Ganesh!'}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#EAE5DC] flex items-center justify-between">
          <span className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#9A7432]">
            {isRevealed ? '✓ PORTUGAL MEMORY UNSEALED' : '✨ RUB GOLD FOIL ABOVE TO REVEAL'}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

interface Tab3PortugalMemoriesProps {
  onProceedToChapter3: () => void;
}

export const Tab3PortugalMemories: React.FC<Tab3PortugalMemoriesProps> = ({
  onProceedToChapter3,
}) => {
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const handleCardRevealed = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="space-y-8">
      {/* Section Header with Minimalist Illustrated Map Outline of Portugal */}
      <div className="bg-white border border-[#C5A059]/35 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
                CHAPTER II · FLAG #01 &amp; OUR HOME BASE ARCHIVE
              </p>
              <span className="font-mono-stamp text-xs font-bold text-[#5C1624]">
                {revealedIds.length} / {PORTUGAL_MEMORIES.length} MEMORIES SCRATCHED
              </span>
            </div>
            <h2
              className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#231F20] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Where Our Favorite Memories Are Stamped — Portugal
            </h2>
            <p className="text-sm sm:text-base text-[#6E6764] leading-relaxed max-w-2xl">
              {PASSPORT_BIO.portugalFriendshipNote}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-mono-stamp text-[#9A7432]">
              <span>LISBOA MIRADOUROS</span>
              <span aria-hidden="true">·</span>
              <span>SINTRA PALACES</span>
              <span aria-hidden="true">·</span>
              <span>CASCAIS CLIFFS</span>
              <span aria-hidden="true">·</span>
              <span>ARRÁBIDA COVES</span>
            </div>
          </div>

          {/* Minimalist Illustrated Vector Map Outline of Portugal */}
          <div className="lg:col-span-4 bg-[#FAF8F5] border border-[#C5A059]/40 rounded-2xl p-4 flex flex-col items-center justify-center gap-2">
            <svg
              viewBox="0 0 220 310"
              className="w-40 h-56"
              aria-label="Illustrated map outline of Portugal highlighting Lisbon, Sintra, Cascais, and Arrábida"
            >
              <path
                d="M78,18 L138,18 L148,45 L140,78 L146,115 L136,158 L142,195 L125,235 L118,282 L68,288 L62,255 L74,225 L54,205 L52,186 L66,172 L56,142 L68,95 L72,52 Z"
                fill="#F3EDE0"
                stroke="#C5A059"
                strokeWidth="2"
              />
              <path
                d="M54,195 Q95,182 138,162"
                fill="none"
                stroke="#C5A059"
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />
              <circle cx="54" cy="184" r="4" fill="#9A7432" />
              <text
                x="63"
                y="181"
                fontSize="9"
                fontFamily="Space Mono, monospace"
                fill="#231F20"
              >
                SINTRA
              </text>
              <circle cx="51" cy="193" r="4" fill="#D98A7C" />
              <text
                x="10"
                y="196"
                fontSize="8.5"
                fontFamily="Space Mono, monospace"
                fill="#6E6764"
              >
                CASCAIS
              </text>
              <circle cx="64" cy="195" r="8" fill="rgba(197, 160, 89, 0.28)" />
              <circle cx="64" cy="195" r="4.5" fill="#231F20" />
              <text
                x="75"
                y="198"
                fontSize="10"
                fontWeight="bold"
                fontFamily="Space Mono, monospace"
                fill="#231F20"
              >
                LISBOA ★
              </text>
              <circle cx="71" cy="214" r="4" fill="#C5A059" />
              <text
                x="80"
                y="218"
                fontSize="9"
                fontFamily="Space Mono, monospace"
                fill="#231F20"
              >
                ARRÁBIDA
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* 6 Interactive Champagne-Gold Scratch-Off Photo Cards (No "Reveal All" shortcut so she enjoys scratching!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PORTUGAL_MEMORIES.map((memory) => (
          <GoldScratchCard
            key={memory.id}
            memory={memory}
            onCardRevealed={handleCardRevealed}
          />
        ))}
      </div>

      {/* Sequential Footer Bar to Proceed to Chapter III */}
      <div className="bg-white border-2 border-[#C5A059] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <GoldenCatCompanion
            mode="meow"
            caption="Scratch each card above with your finger!"
            compact
          />
          <div>
            <p className="font-serif-luxury text-xl font-semibold text-[#231F20]">
              Ready for Chapter III: Your Next Stamps &amp; 26th Birthday Wish?
            </p>
            <p className="text-xs text-[#6E6764]">
              Take your time scratching all 6 gold-foil memories above, then continue to Chapter III whenever you’re ready!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onProceedToChapter3}
          className="px-6 py-3.5 rounded-xl gold-shimmer-button text-[#231F20] text-sm font-semibold shadow-sm hover:shadow-md transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer min-h-[48px]"
        >
          <span>Continue to Chapter III: Where Next?</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
