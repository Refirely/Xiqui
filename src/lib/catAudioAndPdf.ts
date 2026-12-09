import { jsPDF } from 'jspdf';
import { PassportJournalState } from './firebase';
import {
  PASSPORT_BIO,
  REFLECTION_QUESTIONS,
  UNEXPLORED_DESTINATIONS,
} from '../data/passportData';

let sharedAudioCtx: AudioContext | null = null;
let activeSerenadeNodes: Array<{ stop: () => void }> = [];
let hasAutoPlayedTwiceSession = false;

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

    // Formant-like meow pitch contour: rises quickly then glides down warmly ("Meee-oww")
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

/**
 * Plays the "Happy Birthday to You" melody performed as a charming Cat Meow & Music-Box Chime Serenade!
 * @param repeatCount Number of times to play the melody back-to-back (default 1 for manual click, 2 for initial homepage load)
 */
export function playHappyBirthdayCatSerenade(repeatCount = 1): boolean {
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // Stop any previous serenade so manual clicks never overlap
    stopActiveSerenade();

    const now = ctx.currentTime + 0.05;

    // Happy Birthday phrase + cute meow flourish (~5.65s per loop):
    // G4, G4, A4, G4, C5, B4 | G4, G4, A4, G4, D5, C5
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

    const loopCycleSeconds = 5.85;
    const newNodes: Array<{ stop: () => void }> = [];

    for (let loop = 0; loop < repeatCount; loop++) {
      const loopOffset = loop * loopCycleSeconds;

      baseNotes.forEach((n) => {
        const t = now + loopOffset + n.start;

        // 1. Music-box golden bell tone
        const bellOsc = ctx.createOscillator();
        const bellGain = ctx.createGain();
        bellOsc.type = 'sine';
        bellOsc.frequency.setValueAtTime(n.freq * 2, t);
        bellGain.gain.setValueAtTime(0.001, t);
        bellGain.gain.linearRampToValueAtTime(0.11, t + 0.02);
        bellGain.gain.exponentialRampToValueAtTime(0.001, t + n.dur);
        bellOsc.connect(bellGain);
        bellGain.connect(ctx.destination);
        bellOsc.start(t);
        bellOsc.stop(t + n.dur + 0.05);
        newNodes.push(bellOsc);

        // 2. Cute "Meow" vocal formant glide on each note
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
    return ctx.state === 'running';
  } catch {
    return false;
  }
}

/**
 * Automatically plays the Happy Birthday Cat Serenade TWICE as soon as the home page loads.
 * If browser autoplay rules suspend the AudioContext until the first touch/tap,
 * it seamlessly triggers the 2x serenade on the very first touch/interaction and then detaches.
 */
export function triggerHomeAutoPlayCatSerenadeTwice(): () => void {
  if (hasAutoPlayedTwiceSession) {
    return () => {};
  }

  const ctx = getOrCreateAudioContext();
  if (!ctx) return () => {};

  let cleanedUp = false;

  const removeListeners = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    window.removeEventListener('pointerdown', onFirstInteraction);
    window.removeEventListener('touchstart', onFirstInteraction);
    window.removeEventListener('keydown', onFirstInteraction);
  };

  const onFirstInteraction = () => {
    if (hasAutoPlayedTwiceSession) {
      removeListeners();
      return;
    }
    hasAutoPlayedTwiceSession = true;
    removeListeners();
    playHappyBirthdayCatSerenade(2);
  };

  // Attempt immediate automatic playback of 2x serenade on page load
  ctx
    .resume()
    .then(() => {
      if (ctx.state === 'running' && !hasAutoPlayedTwiceSession) {
        hasAutoPlayedTwiceSession = true;
        removeListeners();
        playHappyBirthdayCatSerenade(2);
      }
    })
    .catch(() => {
      // Wait for first touch/tap on iOS Safari if blocked
    });

  // Fallback if browser starts in 'suspended' state until first touch
  if (!hasAutoPlayedTwiceSession) {
    window.addEventListener('pointerdown', onFirstInteraction, { passive: true });
    window.addEventListener('touchstart', onFirstInteraction, { passive: true });
    window.addEventListener('keydown', onFirstInteraction, { passive: true });
  }

  return removeListeners;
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
  doc.text('Chapter I: Your 54-Country Reflection Journal Answers for Ganesh', margin, y);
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
  y += wishLines.length * 5 + 8;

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
