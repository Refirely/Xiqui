import React, { useEffect, useRef, useState } from 'react';
import { PORTUGAL_MEMORIES, PASSPORT_BIO, PortugalMemoryCard } from '../data/passportData';
import { playCuteCatMeow } from '../lib/catAudioAndPdf';
import { GoldenCatCompanion } from './GoldenCatCompanion';
import { Camera, ArrowRight, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PuzzleScratchTileProps {
  memory: PortugalMemoryCard;
  index: number;
  onTileRevealed: (id: string) => void;
}

/**
 * Helper to wrap canvas text cleanly inside each puzzle tile on iPhone, iPad, and Desktop
 */
function drawWrappedCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  const lines: string[] = [];

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      lines.push(line.trim());
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    lines.push(line.trim());
  }

  const totalBlockHeight = lines.length * lineHeight;
  let currentY = startY - totalBlockHeight / 2 + lineHeight / 2;

  for (const l of lines) {
    ctx.fillText(l, centerX, currentY);
    currentY += lineHeight;
  }
}

const PuzzleScratchTile: React.FC<PuzzleScratchTileProps> = ({
  memory,
  index,
  onTileRevealed,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Paint metallic champagne-gold puzzle foil with general & funny scratch text on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(Math.floor(rect.width), 240);
    const height = Math.max(Math.floor(rect.height), 180);

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';

    // Alternating subtle champagne-gold puzzle tones so adjacent tiles look like an interlocking gold puzzle
    const isEven = index % 2 === 0;
    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (isEven) {
      grad.addColorStop(0, '#B89043');
      grad.addColorStop(0.3, '#DFC484');
      grad.addColorStop(0.55, '#F4E3B6');
      grad.addColorStop(0.8, '#C5A059');
      grad.addColorStop(1, '#9A7432');
    } else {
      grad.addColorStop(0, '#C5A059');
      grad.addColorStop(0.35, '#EDD7A1');
      grad.addColorStop(0.65, '#D4B26A');
      grad.addColorStop(1, '#A47D38');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal foil sheen lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    for (let x = -height; x < width + height; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - height * 0.6, height);
      ctx.stroke();
    }

    // Inner puzzle tile filigree border
    ctx.strokeStyle = 'rgba(35, 31, 32, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    // Puzzle Piece Number Badge at top
    ctx.fillStyle = 'rgba(92, 22, 36, 0.9)';
    ctx.textAlign = 'center';
    ctx.font = 'bold 10px "Space Mono", monospace';
    ctx.fillText(
      `PUZZLE TILE #${String(index + 1).padStart(2, '0')} / 20`,
      width / 2,
      26
    );

    // General & funny scratch text wrapped cleanly in the center of the tile
    ctx.fillStyle = '#231F20';
    ctx.font = 'italic 600 15px "Cormorant Garamond", Georgia, serif';
    drawWrappedCanvasText(
      ctx,
      memory.scratchHint,
      width / 2,
      height / 2 + 2,
      width - 28,
      18
    );

    // Bottom scratch prompt
    ctx.font = '9px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(35, 31, 32, 0.72)';
    ctx.fillText('SCRATCH FOIL TO REVEAL PHOTO', width / 2, height - 14);
  }, [memory, index]);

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
    if (ratio > 0.38) {
      setIsRevealed(true);
      onTileRevealed(memory.id);
      playCuteCatMeow(0.96 + (index % 5) * 0.05);
      confetti({
        particleCount: 22,
        spread: 48,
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
    ctx.arc(x, y, 26, 0, Math.PI * 2);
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
    <div
      ref={containerRef}
      className="relative w-full aspect-[4/3] bg-[#F3EDE0] overflow-hidden select-none group"
    >
      {!imageError ? (
        <img
          src={memory.photoUrl}
          alt={`Portugal Puzzle Memory #${index + 1}`}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          style={{ objectPosition: memory.objectPosition || 'center center' }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#FBF8F1] via-[#F2E8D5] to-[#E6D4B2] flex flex-col items-center justify-center p-3 text-center">
          <Camera className="w-6 h-6 text-[#9A7432] mb-1" />
          <p className="font-mono-stamp text-[10px] text-[#6E6764]">
            {memory.placeholderTag}
          </p>
        </div>
      )}

      {/* HTML5 Canvas Champagne-Gold Foil Overlay (No description text underneath once scratched) */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        style={{ touchAction: 'none' }}
        className={`absolute inset-0 w-full h-full cursor-crosshair transition-opacity duration-500 ${
          isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      />
    </div>
  );
};

interface Tab3PortugalMemoriesProps {
  onProceedToChapter3: () => void;
}

export const Tab3PortugalMemories: React.FC<Tab3PortugalMemoriesProps> = ({
  onProceedToChapter3,
}) => {
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const handleTileRevealed = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Section Header with Updated Illustrated Map of Portugal (Lisboa, Óbidos, Vila Real, Cascais, Arrábida — Sintra removed) */}
      <div className="bg-white border border-[#C5A059]/35 rounded-2xl p-5 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
                CHAPTER II · FLAG #01 &amp; OUR HOME BASE ARCHIVE
              </p>
              <span className="font-mono-stamp text-xs font-bold text-[#5C1624]">
                {revealedIds.length} / {PORTUGAL_MEMORIES.length} PUZZLE PHOTOS SCRATCHED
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
            <div className="pt-2 flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs font-mono-stamp text-[#9A7432]">
              <span>LISBOA MIRADOUROS</span>
              <span aria-hidden="true">·</span>
              <span>ÓBIDOS CASTLE WALLS</span>
              <span aria-hidden="true">·</span>
              <span>VILA REAL</span>
              <span aria-hidden="true">·</span>
              <span>CASCAIS CLIFFS</span>
              <span aria-hidden="true">·</span>
              <span>ARRÁBIDA COVES</span>
            </div>
          </div>

          {/* Minimalist Illustrated Vector Map Outline of Portugal with Vila Real & Óbidos (Sintra removed) */}
          <div className="lg:col-span-4 bg-[#FAF8F5] border border-[#C5A059]/40 rounded-2xl p-4 flex flex-col items-center justify-center gap-2">
            <svg
              viewBox="0 0 220 310"
              className="w-44 h-60"
              aria-label="Illustrated map outline of Portugal highlighting Vila Real, Óbidos, Lisboa, Cascais, and Arrábida"
            >
              {/* Portugal Mainland Silhouette */}
              <path
                d="M78,18 L138,18 L148,45 L140,78 L146,115 L136,158 L142,195 L125,235 L118,282 L68,288 L62,255 L74,225 L54,205 L52,186 L66,172 L56,142 L68,95 L72,52 Z"
                fill="#F3EDE0"
                stroke="#C5A059"
                strokeWidth="2"
              />

              {/* Golden Friendship Route connecting Vila Real -> Óbidos -> Lisboa -> Cascais -> Arrábida */}
              <path
                d="M112,64 Q82,115 62,158 L64,195 L51,193 M64,195 L71,214"
                fill="none"
                stroke="#C5A059"
                strokeWidth="1.4"
                strokeDasharray="3 2"
              />

              {/* VILA REAL (Northern Interior / Trás-os-Montes) */}
              <circle cx="112" cy="64" r="6.5" fill="rgba(197, 160, 89, 0.25)" />
              <circle cx="112" cy="64" r="4" fill="#5C1624" />
              <text
                x="122"
                y="67"
                fontSize="9"
                fontWeight="bold"
                fontFamily="Space Mono, monospace"
                fill="#5C1624"
              >
                VILA REAL
              </text>

              {/* ÓBIDOS (Central West Coast north of Lisboa) */}
              <circle cx="62" cy="158" r="6.5" fill="rgba(197, 160, 89, 0.25)" />
              <circle cx="62" cy="158" r="4" fill="#9A7432" />
              <text
                x="72"
                y="161"
                fontSize="9"
                fontWeight="bold"
                fontFamily="Space Mono, monospace"
                fill="#231F20"
              >
                ÓBIDOS
              </text>

              {/* CASCAIS */}
              <circle cx="51" cy="193" r="4" fill="#D98A7C" />
              <text
                x="6"
                y="196"
                fontSize="8.5"
                fontFamily="Space Mono, monospace"
                fill="#6E6764"
              >
                CASCAIS
              </text>

              {/* LISBOA ★ */}
              <circle cx="64" cy="195" r="8" fill="rgba(197, 160, 89, 0.3)" />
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

              {/* ARRÁBIDA */}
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

      {/* General & Funny Scratch Banner Instructing Xiqui on the 20-Photo Puzzle Collage */}
      <div className="bg-[#FAF3E3] border border-[#C5A059]/60 rounded-2xl px-4 py-3.5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-center sm:text-left">
          <Sparkles className="w-5 h-5 text-[#9A7432] shrink-0 hidden sm:inline" />
          <p className="text-xs sm:text-sm font-medium text-[#231F20]">
            🧩 <strong>Our 20-Photo Portugal Puzzle Collage:</strong> No long descriptions, no &ldquo;Reveal All&rdquo; cheat button—just 20 memories waiting under gold foil! Rub each tile below with your finger or cursor to piece together the full collage, Xiqui (You)!
          </p>
        </div>
        <span className="font-mono-stamp text-[11px] font-bold text-[#5C1624] bg-white/90 px-3 py-1 rounded-lg border border-[#C5A059]/40 whitespace-nowrap shrink-0">
          {revealedIds.length} / 20 UNSEALED
        </span>
      </div>

      {/* 20-Photo Collage / Puzzle Grid: Adjacent Vertically & Horizontally with Zero Description Cards */}
      <div className="bg-[#C5A059] p-[2px] rounded-2xl overflow-hidden shadow-md border-2 border-[#C5A059]">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-[2px] bg-[#C5A059]">
          {PORTUGAL_MEMORIES.map((memory, index) => (
            <PuzzleScratchTile
              key={memory.id}
              memory={memory}
              index={index}
              onTileRevealed={handleTileRevealed}
            />
          ))}
        </div>
      </div>

      {/* Sequential Footer Bar to Proceed to Chapter III */}
      <div className="bg-white border-2 border-[#C5A059] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <GoldenCatCompanion
            mode="meow"
            caption="Scratch all 20 puzzle tiles above with your finger!"
            compact
          />
          <div>
            <p className="font-serif-luxury text-xl font-semibold text-[#231F20]">
              Ready for Chapter III: Your Next Stamps &amp; 26th Birthday Wish?
            </p>
            <p className="text-xs text-[#6E6764]">
              Take your time scratching the 20-photo Portugal puzzle collage above, then continue to Chapter III whenever you’re ready!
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
