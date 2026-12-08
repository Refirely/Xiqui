import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PORTUGAL_MEMORIES, PASSPORT_BIO, PortugalMemoryCard } from '../data/passportData';
import { MapPin, Sparkles, Eye, RotateCcw, Camera } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GoldScratchCardProps {
  memory: PortugalMemoryCard;
  forceRevealed: boolean;
  resetSignal: number;
  onCardRevealed: (id: string) => void;
}

const GoldScratchCard: React.FC<GoldScratchCardProps> = ({
  memory,
  forceRevealed,
  resetSignal,
  onCardRevealed,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (forceRevealed) {
      setIsRevealed(true);
    }
  }, [forceRevealed]);

  // Paint realistic champagne-gold foil onto the canvas whenever resetSignal changes
  useEffect(() => {
    if (forceRevealed) return;
    setIsRevealed(false);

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
    ctx.fillText('RUB GOLD FOIL WITH FINGER OR CURSOR TO UNSEAL', width / 2, height / 2 + 34);
  }, [memory, resetSignal, forceRevealed]);

  const checkScratchedPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const imageData = ctx.getImageData(0, 0, width, height).data;
    let transparentPixels = 0;
    let totalSampled = 0;

    // Sample every 16th pixel for fast 60fps mobile performance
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
      confetti({
        particleCount: 30,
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
        {/* High-Resolution Portugal Photo with Resilient Luxury Fallback */}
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
            {memory.caption}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#EAE5DC] flex items-center justify-between">
          <span className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#6E6764]">
            {isRevealed ? '✓ MEMORY UNSEALED' : 'SCRATCH GOLD FOIL ABOVE'}
          </span>
          {!isRevealed && (
            <button
              type="button"
              onClick={() => {
                setIsRevealed(true);
                onCardRevealed(memory.id);
              }}
              className="font-mono-stamp text-[11px] text-[#9A7432] hover:text-[#231F20] underline cursor-pointer"
            >
              Tap to Quick-Unseal
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export const Tab3PortugalMemories: React.FC = () => {
  const [forceRevealedAll, setForceRevealedAll] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const handleCardRevealed = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleToggleAll = () => {
    if (forceRevealedAll || revealedIds.length === PORTUGAL_MEMORIES.length) {
      setForceRevealedAll(false);
      setRevealedIds([]);
      setResetSignal((s) => s + 1);
    } else {
      setForceRevealedAll(true);
      setRevealedIds(PORTUGAL_MEMORIES.map((m) => m.id));
      confetti({
        particleCount: 60,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#C5A059', '#E3C98B', '#D98A7C'],
      });
    }
  };

  const allUnsealed =
    forceRevealedAll || revealedIds.length === PORTUGAL_MEMORIES.length;

  return (
    <div className="space-y-8">
      {/* Section Header with Minimalist Illustrated Map Outline of Portugal */}
      <div className="bg-white border border-[#C5A059]/35 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
              CHAPTER III · FLAG #01 &amp; OUR HOME BASE ARCHIVE
            </p>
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
          <div className="lg:col-span-4 bg-[#FAF8F5] border border-[#C5A059]/40 rounded-2xl p-4 flex items-center justify-center">
            <svg
              viewBox="0 0 220 310"
              className="w-44 h-60"
              aria-label="Illustrated map outline of Portugal highlighting Lisbon, Sintra, Cascais, and Arrábida"
            >
              {/* Stylized Iberian Coastline Silhouette of Portugal */}
              <path
                d="M78,18 L138,18 L148,45 L140,78 L146,115 L136,158 L142,195 L125,235 L118,282 L68,288 L62,255 L74,225 L54,205 L52,186 L66,172 L56,142 L68,95 L72,52 Z"
                fill="#F3EDE0"
                stroke="#C5A059"
                strokeWidth="2"
              />

              {/* Tagus River Line */}
              <path
                d="M54,195 Q95,182 138,162"
                fill="none"
                stroke="#C5A059"
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />

              {/* Sintra Pin */}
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

              {/* Cascais Pin */}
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

              {/* Lisboa Highlight Beacon */}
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

              {/* Arrábida / Comporta Pin */}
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

      {/* 6 Interactive Champagne-Gold Scratch-Off Photo Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PORTUGAL_MEMORIES.map((memory) => (
          <GoldScratchCard
            key={memory.id}
            memory={memory}
            forceRevealed={forceRevealedAll}
            resetSignal={resetSignal}
            onCardRevealed={handleCardRevealed}
          />
        ))}
      </div>

      {/* Bottom Reveal All Memories Toggle Bar */}
      <div className="bg-white border border-[#EAE5DC] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <p className="font-serif-luxury text-lg font-semibold text-[#231F20]">
            Want to admire all 6 Portugal memories at once?
          </p>
          <p className="text-xs text-[#6E6764]">
            Scratch each gold-foil card above with your finger, or use the quick toggle to reveal or re-seal the foil.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAll}
          className="px-5 py-3 rounded-xl bg-[#231F20] text-[#FAF8F5] text-xs font-medium hover:bg-[#3A3436] transition-colors flex items-center gap-2 min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {allUnsealed ? (
            <>
              <RotateCcw className="w-4 h-4 text-[#E3C98B]" />
              <span>Re-Seal Gold Foil Cards</span>
            </>
          ) : (
            <>
              <Eye className="w-4 h-4 text-[#E3C98B]" />
              <span>Reveal All Memories</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
