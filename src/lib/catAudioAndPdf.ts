import { jsPDF } from 'jspdf';
import { PassportJournalState } from './firebase';
import {
  PASSPORT_BIO,
  REFLECTION_QUESTIONS,
  UNEXPLORED_DESTINATIONS,
} from '../data/passportData';

let sharedAudioCtx: AudioContext | null = null;
let activeSerenadeNodes: Array<{ stop: () => void }> = [];
let activeHtmlAudio: HTMLAudioElement | null = null;
let hasAutoPlayedTwiceSession = false;
let cachedSerenadeWavUrl1x: string | null = null;
let cachedSerenadeWavUrl2x: string | null = null;

function getOrCreateAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function stopActiveSerenade(): void {
  activeSerenadeNodes.forEach((node) => {
    try {
      node.stop();
    } catch {
      // ignore already stopped oscillator
    }
  });
  activeSerenadeNodes = [];
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeHtmlAudio = null;
  }
}

/**
 * Builds an in-memory 16-bit PCM WAV data URL of the Happy Birthday Cat Meow & Music-Box Serenade.
 * Using an HTML5 Audio element with a real WAV blob URL gives 100% accurate autoplay Promise detection
 * on standalone live websites (Chrome, Safari, iOS Safari) and plays through the media audio channel.
 */
function buildSerenadeWavDataUrl(repeatCount: number): string {
  if (repeatCount === 2 && cachedSerenadeWavUrl2x) return cachedSerenadeWavUrl2x;
  if (repeatCount === 1 && cachedSerenadeWavUrl1x) return cachedSerenadeWavUrl1x;

  const sampleRate = 22050;
  const baseNotes: Array<{ freq: number; start: number; dur: number }> = [
    { freq: 392.0, start: 0.0, dur: 0.24 },  // Hap-
    { freq: 392.0, start: 0.27, dur: 0.22 }, // py
    { freq: 440.0, start: 0.52, dur: 0.42 }, // Birth-
    { freq: 392.0, start: 0.98, dur: 0.42 }, // day
    { freq: 523.25, start: 1.44, dur: 0.44 }, // to
    { freq: 493.88, start: 1.92, dur: 0.72 }, // Xiqui (Meow!)
    { freq: 392.0, start: 2.75, dur: 0.24 },  // Hap-
    { freq: 392.0, start: 3.02, dur: 0.22 }, // py
    { freq: 440.0, start: 3.27, dur: 0.42 }, // Birth-
    { freq: 392.0, start: 3.73, dur: 0.42 }, // day
    { freq: 587.33, start: 4.19, dur: 0.45 }, // to
    { freq: 523.25, start: 4.68, dur: 0.85 }, // You! (Purr-Meow!)
  ];

  const loopCycleSeconds = 5.75;
  const totalDuration = loopCycleSeconds * repeatCount;
  const numSamples = Math.ceil(sampleRate * totalDuration);
  const samples = new Float32Array(numSamples);

  for (let loop = 0; loop < repeatCount; loop++) {
    const loopOffset = loop * loopCycleSeconds;
    for (const n of baseNotes) {
      const startSample = Math.floor((loopOffset + n.start) * sampleRate);
      const durSamples = Math.floor(n.dur * sampleRate);
      let phaseMeow = 0;
      let phaseHarmonic = 0;
      let phaseBell = 0;

      for (let i = 0; i < durSamples; i++) {
        const idx = startSample + i;
        if (idx >= numSamples) break;
        const progress = i / durSamples;
        const timeSec = i / sampleRate;

        // Cat meow pitch contour: rises rapidly to 1.13x at 32% of the note, then glides warmly to 0.96x
        let pitchMult = 1.0;
        if (progress < 0.32) {
          const p = progress / 0.32;
          pitchMult = 0.9 + (1.13 - 0.9) * p;
        } else {
          const p = (progress - 0.32) / 0.68;
          pitchMult = 1.13 - (1.13 - 0.96) * p;
        }

        const instFreq = n.freq * pitchMult;
        phaseMeow += (2 * Math.PI * instFreq) / sampleRate;
        phaseHarmonic += (2 * Math.PI * instFreq * 2) / sampleRate;
        phaseBell += (2 * Math.PI * n.freq * 2) / sampleRate;

        // Envelope with soft attack and warm decay
        const attack = Math.min(1, timeSec / 0.035);
        const decay = Math.pow(1 - progress, 1.35);
        const env = attack * decay;

        // Triangle-like cat vocal wave + 2nd formant harmonic + music-box bell chime
        const tri = (2 / Math.PI) * Math.asin(Math.sin(phaseMeow));
        const formant = Math.sin(phaseHarmonic) * 0.45;
        const bell = Math.sin(phaseBell) * Math.exp(-timeSec * 5.5) * 0.35;

        samples[idx] += (tri * 0.55 + formant + bell) * env * 0.38;
      }
    }
  }

  // Encode 16-bit mono WAV into a Blob URL
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true);  // PCM format
  view.setUint16(22, 1, true);  // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  if (repeatCount === 2) cachedSerenadeWavUrl2x = url;
  if (repeatCount === 1) cachedSerenadeWavUrl1x = url;
  return url;
}

/**
 * Plays a cute synthesized cat "Meow!" + warm harmonic chime using Web Audio API.
 */
export function playCuteCatMeow(pitchMultiplier = 1): void {
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const baseFreq = 520 * pitchMultiplier;
    osc.frequency.setValueAtTime(baseFreq * 0.82, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.42);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(1850, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(800, now + 0.42);
    filter.Q.value = 3.2;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.46);
  } catch {
    // Ignore if audio context is blocked
  }
}

let last2xAutoStartTimeMs = 0;

/**
 * Plays the "Happy Birthday to You" melody performed as a charming Cat Meow & Music-Box Chime Serenade!
 * @param repeatCount Number of times to play the melody back-to-back (default 1 for manual click, 2 for initial homepage load)
 */
export function playHappyBirthdayCatSerenade(repeatCount = 1): Promise<boolean> {
  // If the 2x auto-serenade just started within the last 900ms (e.g. from the same first tap that clicked a button), let the 2x serenade play out!
  if (repeatCount === 1 && Date.now() - last2xAutoStartTimeMs < 900) {
    return Promise.resolve(true);
  }
  if (repeatCount === 2) {
    last2xAutoStartTimeMs = Date.now();
  }

  stopActiveSerenade();

  try {
    const wavUrl = buildSerenadeWavDataUrl(repeatCount);
    const audio = new Audio(wavUrl);
    audio.volume = 0.9;
    activeHtmlAudio = audio;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      return playPromise
        .then(() => true)
        .catch(() => {
          if (repeatCount === 2) {
            last2xAutoStartTimeMs = 0;
          }
          // Fallback to Web Audio API if HTMLAudioElement is restricted
          return playWebAudioFallbackSerenade(repeatCount);
        });
    }
    return Promise.resolve(true);
  } catch {
    return Promise.resolve(playWebAudioFallbackSerenade(repeatCount));
  }
}

function playWebAudioFallbackSerenade(repeatCount = 1): boolean {
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (ctx.state !== 'running') return false;

    const now = ctx.currentTime + 0.05;
    const baseNotes: Array<{ freq: number; start: number; dur: number }> = [
      { freq: 392.0, start: 0.0, dur: 0.24 },
      { freq: 392.0, start: 0.27, dur: 0.22 },
      { freq: 440.0, start: 0.52, dur: 0.42 },
      { freq: 392.0, start: 0.98, dur: 0.42 },
      { freq: 523.25, start: 1.44, dur: 0.44 },
      { freq: 493.88, start: 1.92, dur: 0.72 },
      { freq: 392.0, start: 2.75, dur: 0.24 },
      { freq: 392.0, start: 3.02, dur: 0.22 },
      { freq: 440.0, start: 3.27, dur: 0.42 },
      { freq: 392.0, start: 3.73, dur: 0.42 },
      { freq: 587.33, start: 4.19, dur: 0.45 },
      { freq: 523.25, start: 4.68, dur: 0.85 },
    ];

    const loopCycleSeconds = 5.85;
    const newNodes: Array<{ stop: () => void }> = [];

    for (let loop = 0; loop < repeatCount; loop++) {
      const loopOffset = loop * loopCycleSeconds;
      baseNotes.forEach((n) => {
        const t = now + loopOffset + n.start;
        const meowOsc = ctx.createOscillator();
        const meowFilter = ctx.createBiquadFilter();
        const meowGain = ctx.createGain();

        meowOsc.type = 'triangle';
        meowOsc.frequency.setValueAtTime(n.freq * 0.91, t);
        meowOsc.frequency.exponentialRampToValueAtTime(n.freq * 1.12, t + n.dur * 0.35);
        meowOsc.frequency.exponentialRampToValueAtTime(n.freq * 0.96, t + n.dur);

        meowFilter.type = 'bandpass';
        meowFilter.frequency.setValueAtTime(1250, t);
        meowFilter.frequency.exponentialRampToValueAtTime(1750, t + n.dur * 0.35);
        meowFilter.frequency.exponentialRampToValueAtTime(950, t + n.dur);
        meowFilter.Q.value = 2.6;

        meowGain.gain.setValueAtTime(0.001, t);
        meowGain.gain.linearRampToValueAtTime(0.18, t + 0.04);
        meowGain.gain.exponentialRampToValueAtTime(0.001, t + n.dur);

        meowOsc.connect(meowFilter);
        meowFilter.connect(meowGain);
        meowGain.connect(ctx.destination);

        meowOsc.start(t);
        meowOsc.stop(t + n.dur + 0.04);
        newNodes.push(meowOsc);
      });
    }

    activeSerenadeNodes = newNodes;
    return true;
  } catch {
    return false;
  }
}

/**
 * Automatically plays the Happy Birthday Cat Serenade TWICE as soon as the home page loads.
 * Uses real HTML5 WAV audio Promise detection so that if a standalone live browser (e.g. xiqui.world on iPhone/Chrome)
 * blocks unprompted autoplay until the first touch/click, it keeps listening and triggers the 2x serenade
 * the very instant the user touches or clicks anywhere on the page!
 */
export function triggerHomeAutoPlayCatSerenadeTwice(
  onStatusChange?: (status: 'playing' | 'waiting_for_tap') => void
): () => void {
  if (hasAutoPlayedTwiceSession) {
    return () => {};
  }

  let cleanedUp = false;
  const interactionEvents = [
    'click',
    'touchend',
    'pointerup',
    'pointerdown',
    'touchstart',
    'keydown',
  ] as const;

  const removeListeners = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    interactionEvents.forEach((evt) => {
      window.removeEventListener(evt, onFirstInteraction, true);
      document.removeEventListener(evt, onFirstInteraction, true);
    });
  };

  const onFirstInteraction = () => {
    if (hasAutoPlayedTwiceSession) {
      removeListeners();
      return;
    }
    playHappyBirthdayCatSerenade(2).then((played) => {
      if (played) {
        hasAutoPlayedTwiceSession = true;
        onStatusChange?.('playing');
        removeListeners();
      }
    });
  };

  // Attach capture-phase listeners immediately so any touch/click anywhere on the live page unlocks 2x playback
  interactionEvents.forEach((evt) => {
    window.addEventListener(evt, onFirstInteraction, { capture: true, passive: true });
    document.addEventListener(evt, onFirstInteraction, { capture: true, passive: true });
  });

  // Attempt immediate automatic playback of 2x serenade right when the home page loads
  playHappyBirthdayCatSerenade(2).then((playedImmediately) => {
    if (playedImmediately) {
      hasAutoPlayedTwiceSession = true;
      onStatusChange?.('playing');
      removeListeners();
    } else {
      onStatusChange?.('waiting_for_tap');
    }
  });

  return removeListeners;
}

export function hasCompletedInitial2xSerenade(): boolean {
  return hasAutoPlayedTwiceSession;
}

export function markInitial2xSerenadeCompleted(): void {
  hasAutoPlayedTwiceSession = true;
}

/**
 * Generates and downloads a bespoke, luxury multi-page PDF Dossier of Xiqui's 25th Birthday Passport Answers for Ganesh.
 */
export function downloadPassportAnswersPdf(journal: PassportJournalState): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 22;

  const drawPageFrame = () => {
    // Warm ivory background
    doc.setFillColor(250, 248, 245);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    // Outer and inner champagne-gold borders
    doc.setDrawColor(197, 160, 89);
    doc.setLineWidth(0.6);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
    doc.setLineWidth(0.2);
    doc.rect(12, 12, pageWidth - 24, pageHeight - 24);
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 20) {
      doc.addPage();
      drawPageFrame();
      y = 22;
    }
  };

  drawPageFrame();

  // Header Crest & Title
  doc.setFont('times', 'bold');
  doc.setTextColor(154, 116, 50);
  doc.setFontSize(10);
  doc.text(
    'REPÚBLICA PORTUGUESA · PASSAPORTE DE ANIVERSÁRIO XXV · GIFTED BY GANESH',
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 8;

  doc.setTextColor(35, 31, 32);
  doc.setFontSize(20);
  doc.text("Xiqui's 25th Birthday Travel Passport Dossier", pageWidth / 2, y, {
    align: 'center',
  });
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(110, 103, 100);
  doc.text(
    `Holder: ${PASSPORT_BIO.holderLine}  |  Nationality: Portuguese  |  Current Residence: Shanghai, China`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 5;
  doc.text(
    `Date of Birth: 10 DEC 2001 — 25th Birthday Edition (10 DEC 2026)  |  Passport No: ${PASSPORT_BIO.passportNumber}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 8;

  // Divider line
  doc.setDrawColor(197, 160, 89);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Section 1: 10 Reflection Answers
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(35, 31, 32);
  doc.text('Chapter II: Your 54-Country Reflection Journal Answers for Ganesh', margin, y);
  y += 7;

  REFLECTION_QUESTIONS.forEach((q) => {
    const countryAns = q.countryKey ? journal[q.countryKey] || '(Not selected)' : null;
    const noteAns = journal[q.noteKey] || '(No note entered)';

    const qLines = doc.splitTextToSize(`${q.id}. ${q.question}`, contentWidth);
    const noteLines = doc.splitTextToSize(`Xiqui's Story for Ganesh: ${noteAns}`, contentWidth - 4);
    const blockHeight = qLines.length * 5 + (countryAns ? 5 : 0) + noteLines.length * 4.8 + 7;

    ensureSpace(blockHeight);

    doc.setFont('times', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(35, 31, 32);
    doc.text(qLines, margin, y);
    y += qLines.length * 4.8;

    if (countryAns) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(154, 116, 50);
      // Strip emoji characters that standard PDF fonts cannot render cleanly
      const cleanCountry = countryAns.replace(/[^\x20-\x7E\xA0-\xFF]/g, '').trim();
      doc.text(`Stamped Country Choice: ${cleanCountry || countryAns}`, margin + 3, y);
      y += 4.8;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(70, 65, 63);
    doc.text(noteLines, margin + 3, y);
    y += noteLines.length * 4.6 + 4.5;
  });

  // Section 2: Next Chapter, India VIP Visa & 26th Birthday Wish
  ensureSpace(52);
  doc.setDrawColor(197, 160, 89);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(35, 31, 32);
  doc.text('Chapter III: India VIP Visa, Top 5 Dream Stamps & 26th Birthday Wish', margin, y);
  y += 7;

  const dreamNames = (journal.dreamDestinations || []).map((code) => {
    const found = UNEXPLORED_DESTINATIONS.find((d) => d.code === code);
    return found ? found.name : code;
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(154, 116, 50);
  doc.text(
    `India VIP Visa Status (Hosted by Ganesh): ${
      journal.indiaUnlocked ? 'APPROVED & STAMPED (IND-GANESH-XIQUI-55)' : 'Pending'
    }`,
    margin,
    y
  );
  y += 6;

  doc.setTextColor(35, 31, 32);
  doc.text(
    `Your Top Dream Destinations (Up to 5): ${
      dreamNames.length > 0 ? dreamNames.join(', ') : 'None selected'
    }`,
    margin,
    y
  );
  y += 6;

  const cleanBirthdayCountry = (journal.birthday26Country || 'Not selected')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .trim();
  doc.text(
    `26th Birthday Wake-Up Wish (Dec 10, 2027): ${cleanBirthdayCountry}`,
    margin,
    y
  );
  y += 6;

  const wishLines = doc.splitTextToSize(
    `Your Birthday Wish & VIP Itinerary Note for Ganesh: ${journal.birthday26Note || ''}`,
    contentWidth
  );
  doc.setFont('helvetica', 'normal');
  doc.text(wishLines, margin, y);
  y += wishLines.length * 5 + 6;

  // Personal Message / Thank You Note from Xiqui to Ganesh
  const thankYouText = (journal.thankYouMessageForGanesh || '').trim();
  const thankYouDisplay = thankYouText || '(No personal message entered)';
  const thankYouLines = doc.splitTextToSize(thankYouDisplay, contentWidth - 8);
  const thankYouBoxHeight = Math.max(18, thankYouLines.length * 5 + 12);

  ensureSpace(thankYouBoxHeight + 8);
  doc.setFillColor(253, 249, 240);
  doc.setDrawColor(197, 160, 89);
  doc.roundedRect(margin, y, contentWidth, thankYouBoxHeight, 2.5, 2.5, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(154, 116, 50);
  doc.text("Xiqui's Personal Message / Thank You Note for Ganesh:", margin + 4, y + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(35, 31, 32);
  doc.text(thankYouLines, margin + 4, y + 12.5);
  y += thankYouBoxHeight + 6;

  // Final Warm Birthday Blessing from Ganesh
  ensureSpace(28);
  doc.setFillColor(246, 240, 226);
  doc.setDrawColor(197, 160, 89);
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, 'FD');

  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(35, 31, 32);
  const closingLines = doc.splitTextToSize(
    'Happy 25th Birthday once again, Xiqui! Thank you for taking the time to fill out your birthday passport. Have the most wonderful day—I (Ganesh) am looking forward to seeing you very soon and partying together!',
    contentWidth - 10
  );
  doc.text(closingLines, margin + 5, y + 8);

  doc.save('Xiqui-25th-Birthday-Passport-Answers-For-Ganesh.pdf');
}
