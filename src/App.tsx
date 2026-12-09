import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  firebaseSignOut,
  onAuthStateChanged,
  User,
  PassportJournalState,
  loadLocalJournal,
  saveLocalJournal,
  loadCloudJournal,
  saveCloudJournal,
} from './lib/firebase';
import {
  PASSPORT_BIO,
  REFLECTION_QUESTIONS,
  UNEXPLORED_DESTINATIONS,
} from './data/passportData';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PassportCover } from './components/PassportCover';
import { Tab1StampsAndQuiz } from './components/Tab1StampsAndQuiz';
import { Tab2WhereNextIndiaGatekeeper } from './components/Tab2WhereNextIndiaGatekeeper';
import { GoldenCatCompanion } from './components/GoldenCatCompanion';
import {
  downloadPassportAnswersPdf,
  playHappyBirthdayCatSerenade,
  playCuteCatMeow,
} from './lib/catAudioAndPdf';
import {
  Cloud,
  Check,
  Share2,
  X,
  FileDown,
  Sparkles,
  Volume2,
  PartyPopper,
} from 'lucide-react';

type ActiveStep = 'stamps' | 'quiz' | 'whereNext';

export default function App() {
  const [isPassportOpen, setIsPassportOpen] = useState(false);
  const [activeStep, setActiveStep] = useState<ActiveStep>('stamps');
  const [hasScratchedFirstCountry, setHasScratchedFirstCountry] = useState(false);
  const [journal, setJournal] = useState<PassportJournalState>(() => loadLocalJournal());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>('local');
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [hasDispatchedFinal, setHasDispatchedFinal] = useState(false);
  const [validationToast, setValidationToast] = useState<string | null>(null);
  const saveTimeoutRef = useRef<number | null>(null);

  // Subscribe to Firebase Auth state and load cloud journal if authenticated
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        try {
          setSyncStatus('syncing');
          const cloudData = await loadCloudJournal(currentUser);
          if (cloudData) {
            setJournal(cloudData);
            saveLocalJournal(cloudData);
          } else {
            const currentLocal = loadLocalJournal();
            await saveCloudJournal(currentUser, currentLocal);
          }
          setSyncStatus('synced');
        } catch (err) {
          console.error('Cloud journal sync notice:', err);
          setSyncStatus('local');
        }
      } else {
        setSyncStatus('local');
      }
    });
    return () => unsubscribe();
  }, []);

  // Scroll to top smoothly whenever switching between the 4 steps
  const handleSelectStep = (step: ActiveStep) => {
    setActiveStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Update journal in state, save immediately to localStorage, and debounce Firestore save (>= 1s)
  const handleUpdateJournal = (patch: Partial<PassportJournalState>) => {
    setJournal((prev) => {
      const next = { ...prev, ...patch };
      saveLocalJournal(next);

      if (authReady && user) {
        setSyncStatus('syncing');
        if (saveTimeoutRef.current) {
          window.clearTimeout(saveTimeoutRef.current);
        }
        saveTimeoutRef.current = window.setTimeout(async () => {
          try {
            await saveCloudJournal(user, next);
            setSyncStatus('synced');
          } catch (err) {
            console.error('Cloud save notice:', err);
            setSyncStatus('local');
          }
        }, 1100);
      }

      return next;
    });
  };

  // Format Xiqui's complete 25th Birthday Passport Dossier for easy copying/sharing with Ganesh
  const formatPassportAnswersReport = (): string => {
    const lines: string[] = [
      '============================================================',
      "✨ XIQUI'S 25TH BIRTHDAY PASSPORT ANSWERS FOR GANESH ✨",
      `Holder: ${PASSPORT_BIO.holderLine}`,
      `Nationality: ${PASSPORT_BIO.nationality} | Current Home: ${PASSPORT_BIO.currentResidence}`,
      `Passport No: ${PASSPORT_BIO.passportNumber} | Gifted by: Ganesh`,
      '============================================================',
      '',
    ];

    REFLECTION_QUESTIONS.forEach((q) => {
      const countryAns = q.countryKey ? journal[q.countryKey] : '';
      const noteAns = journal[q.noteKey] || '';
      lines.push(`${q.categoryLabel}`);
      lines.push(`Q: ${q.question}`);
      if (q.requiresCountryPicker) {
        lines.push(`   Flag Picked: ${countryAns || '(Not selected yet)'}`);
      }
      lines.push(`   Xiqui's Note: ${noteAns || '(No note added yet)'}`);
      lines.push('');
    });

    const dreamNames = (journal.dreamDestinations || []).map((code) => {
      const found = UNEXPLORED_DESTINATIONS.find((d) => d.code === code);
      return found ? `${found.flag} ${found.name}` : code;
    });

    lines.push('------------------------------------------------------------');
    lines.push('🌏 CHAPTER III: NEXT STAMP & 26TH BIRTHDAY WISH');
    lines.push(
      `India VIP Visa Status (Hosted by Ganesh): ${
        journal.indiaUnlocked ? '🇮🇳 INDIA VIP VISA APPROVED!' : 'Pending Stamp'
      }`
    );
    lines.push(
      `Top 5 Dream Destinations: ${
        dreamNames.length > 0 ? dreamNames.join(', ') : '(None selected yet)'
      }`
    );
    lines.push(
      `26th Birthday Wake-Up Wish (Dec 10, 2027): ${
        journal.birthday26Country || '(Not selected yet)'
      }`
    );
    lines.push(`26th Birthday Note for Ganesh: ${journal.birthday26Note || '(No note yet)'}`);
    lines.push('------------------------------------------------------------');
    lines.push('💌 XIQUI’S PERSONAL MESSAGE / THANK YOU NOTE FOR GANESH');
    lines.push(journal.thankYouMessageForGanesh?.trim() || '(No personal message added yet)');
    lines.push('============================================================');

    return lines.join('\n');
  };

  const openPassportDispatchModal = async () => {
    // Check mandatory reflection notes and mandatory birthday wish note
    const firstMissingQuestion = REFLECTION_QUESTIONS.find((q) => {
      const noteVal = (journal[q.noteKey] || '').trim();
      return !noteVal;
    });

    if (firstMissingQuestion) {
      playCuteCatMeow(1.05);
      setActiveStep('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setValidationToast(
        `🐱 Meow! Before dispatching your passport to Ganesh, please finish your mandatory Personal Note on "${firstMissingQuestion.categoryLabel}" in Chapter II (Reflection Journal)!`
      );
      setTimeout(() => setValidationToast(null), 6500);
      return;
    }

    if (!(journal.birthday26Note || '').trim()) {
      playCuteCatMeow(1.1);
      setActiveStep('whereNext');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setValidationToast(
        '🐱 Purr-lease wait, Xiqui! Before sending your answers to Ganesh, write your mandatory 26th Birthday Wish & VIP Itinerary Note in Chapter III!'
      );
      setTimeout(() => setValidationToast(null), 6500);
      return;
    }

    saveLocalJournal(journal);
    if (authReady && user) {
      try {
        setSyncStatus('syncing');
        await saveCloudJournal(user, journal);
        setSyncStatus('synced');
      } catch (err) {
        console.error('Immediate cloud sync error:', err);
      }
    }

    const reportText = formatPassportAnswersReport();
    try {
      await navigator.clipboard.writeText(reportText);
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 4000);
    } catch {
      // Modal allows direct copy or PDF download
    }
    setShowShareModal(true);
  };

  const handleDownloadPdfDossier = () => {
    downloadPassportAnswersPdf(journal);
    setPdfSuccess(true);
    setHasDispatchedFinal(true);
    playHappyBirthdayCatSerenade();
    setTimeout(() => setPdfSuccess(false), 4500);
  };

  const handleCopyAnswersInModal = async () => {
    const reportText = formatPassportAnswersReport();
    try {
      await navigator.clipboard.writeText(reportText);
    } catch {
      try {
        const tempArea = document.createElement('textarea');
        tempArea.value = reportText;
        tempArea.style.position = 'fixed';
        tempArea.style.opacity = '0';
        document.body.appendChild(tempArea);
        tempArea.focus();
        tempArea.select();
        document.execCommand('copy');
        document.body.removeChild(tempArea);
      } catch {
        // ignore fallback error
      }
    }
    setCopiedSuccess(true);
    setHasDispatchedFinal(true);
    playHappyBirthdayCatSerenade();
    setTimeout(() => setCopiedSuccess(false), 4000);
  };

  const handleGoogleCloudSync = async () => {
    if (user) {
      await firebaseSignOut(auth);
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google sign-in popup closed or cancelled:', err);
    }
  };

  return (
    <ErrorBoundary>
      {!isPassportOpen ? (
        <PassportCover onOpenPassport={() => setIsPassportOpen(true)} />
      ) : (
        <div className="min-h-screen linen-texture flex flex-col">
          {/* Sticky Top Bar + Mobile/iPad 3-Chapter Switcher */}
          <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#C5A059]/35 px-3 sm:px-8 py-2.5 sm:py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5 sm:gap-6">
              {/* Zone 1: Single-line Brand Wordmark with ornate gold F crest */}
              <button
                type="button"
                onClick={() => setIsPassportOpen(false)}
                className="flex items-center gap-2 font-serif-luxury text-base sm:text-xl font-semibold tracking-tight text-[#231F20] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#9A7432] transition-colors min-h-[40px]"
                title="Return to Portuguese Passport Cover"
              >
                <img
                  src={PASSPORT_BIO.crestFUrl}
                  alt="F Crest"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-[#C5A059] shadow-2xs shrink-0"
                />
                <span>Xiqui · XXV Passport</span>
              </button>

              {/* Zone 2: 3 Sequential Chapters with Smooth Sliding Indicator (Desktop) */}
              <nav className="hidden lg:flex items-center gap-6 text-xs xl:text-sm font-medium text-[#6E6764]">
                {(
                  [
                    { id: 'stamps', label: '1. Chapter I: Your 54 Stamps' },
                    { id: 'quiz', label: '2. Chapter II: Reflection Journal' },
                    { id: 'whereNext', label: '3. Chapter III: Where Next?' },
                  ] as const
                ).map((tab) => {
                  const isActive = activeStep === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectStep(tab.id)}
                      className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'text-[#231F20] font-semibold'
                          : 'text-[#6E6764] hover:text-[#231F20]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="desktopTabUnderline"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C5A059]"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Zone 3: 1 Highlighted Primary Action Button */}
              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={openPassportDispatchModal}
                  className="px-3 sm:px-4 py-2 rounded-xl gold-shimmer-button text-[#231F20] text-[11px] sm:text-xs font-bold shadow-sm border border-[#C5A059] whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#7A581B] shrink-0" />
                  <span>Send Answers to Ganesh</span>
                </button>
              </div>
            </div>

            {/* Mobile & iPad 3-Chapter Segmented Switcher (Sticky inside Header) */}
            <div className="lg:hidden max-w-7xl mx-auto pt-2.5">
              <div className="bg-white border border-[#C5A059]/45 p-1 rounded-2xl grid grid-cols-3 gap-1 shadow-2xs">
                {(
                  [
                    { id: 'stamps', shortLabel: '1. Ch. I: 54 Stamps' },
                    { id: 'quiz', shortLabel: '2. Ch. II: Reflections' },
                    { id: 'whereNext', shortLabel: '3. Ch. III: Where Next' },
                  ] as const
                ).map((tab) => {
                  const isActive = activeStep === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectStep(tab.id)}
                      className={`relative py-2 px-1.5 sm:px-2 rounded-xl text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap truncate min-h-[40px] cursor-pointer ${
                        isActive ? 'text-[#231F20] font-semibold' : 'text-[#6E6764]'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="mobileTabPill"
                          className="absolute inset-0 bg-[#FAF3E3] border border-[#C5A059]/60 rounded-xl"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{tab.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </header>

          {/* Friendly Validation Toast if Mandatory Note is Missing */}
          <AnimatePresence>
            {validationToast && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="max-w-4xl mx-auto mt-3 px-3 sm:px-4 w-full"
              >
                <div className="bg-[#FDF4F2] border-2 border-[#D98A7C] rounded-2xl p-3.5 shadow-sm flex items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm font-medium text-[#231F20]">
                    {validationToast}
                  </p>
                  <button
                    type="button"
                    onClick={() => setValidationToast(null)}
                    className="p-1.5 text-[#6E6764] hover:text-[#231F20] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Content Container */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-8 py-5 sm:py-10">
            <AnimatePresence mode="wait">
              {(activeStep === 'stamps' || activeStep === 'quiz') && (
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <Tab1StampsAndQuiz
                    subStep={activeStep === 'stamps' ? 'stamps' : 'quiz'}
                    hasScratchedFirstCountry={hasScratchedFirstCountry}
                    onFirstCountryScratched={() => setHasScratchedFirstCountry(true)}
                    journal={journal}
                    onUpdateJournal={handleUpdateJournal}
                    onProceedToQuiz={() => handleSelectStep('quiz')}
                    onProceedToChapter3={() => handleSelectStep('whereNext')}
                  />
                </motion.div>
              )}

              {activeStep === 'whereNext' && (
                <motion.div
                  key="whereNext"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <Tab2WhereNextIndiaGatekeeper
                    journal={journal}
                    onUpdateJournal={handleUpdateJournal}
                    onOpenFinalDispatch={openPassportDispatchModal}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Editorial Footer with Cute Cat Companion, Cloud Sync Option & Cover Return */}
          <footer className="border-t border-[#EAE5DC] bg-white/80 px-4 sm:px-8 py-6 mt-12">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E6764]">
              <div className="flex flex-wrap items-center gap-2.5 text-center sm:text-left">
                <img
                  src={PASSPORT_BIO.crestFUrl}
                  alt="F Crest"
                  className="w-6 h-6 rounded-full object-cover border border-[#C5A059]"
                />
                <span className="font-serif-luxury text-sm font-semibold text-[#231F20]">
                  Gifted by Ganesh to Francisca &ldquo;Xiqui&rdquo; Rito
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-stamp">🇵🇹 PORTUGAL · 🇨🇳 SHANGHAI</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-stamp">10 DEC 2001 — 10 DEC 2026</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => playHappyBirthdayCatSerenade()}
                  className="px-3.5 py-2 rounded-xl border border-[#C5A059]/50 bg-[#FAF3E3] text-xs font-medium text-[#231F20] hover:border-[#C5A059] transition-colors flex items-center gap-1.5 min-h-[38px] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#9A7432]" />
                  <span>🐱 Play Cat Birthday Song</span>
                </button>

                <button
                  type="button"
                  onClick={handleGoogleCloudSync}
                  className="px-3.5 py-2 rounded-xl border border-[#EAE5DC] bg-[#FAF8F5] text-xs font-medium text-[#231F20] hover:border-[#C5A059] transition-colors flex items-center gap-1.5 min-h-[38px] cursor-pointer"
                >
                  <Cloud className="w-3.5 h-3.5 text-[#9A7432]" />
                  <span>
                    {user
                      ? `Cloud Synced (${user.email || 'VIP'}) · Sign Out`
                      : 'Optional: Link Google for Cloud Sync'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsPassportOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-[#EAE5DC] bg-white text-xs font-medium text-[#231F20] hover:border-[#C5A059] transition-colors min-h-[38px] cursor-pointer"
                >
                  View Portuguese Passport Cover
                </button>
              </div>
            </div>
          </footer>

          {/* Save, Download .PDF & Final Birthday Blessing Modal */}
          <AnimatePresence>
            {showShareModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
              >
                <motion.div
                  initial={{ scale: 0.95, y: 12 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.95, y: 12 }}
                  className="bg-white border-2 border-[#C5A059] rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto flex flex-col"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[#EAE5DC] pb-4 mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={PASSPORT_BIO.crestFUrl}
                        alt="Francisca F Crest"
                        className="w-11 h-11 rounded-full object-cover border border-[#C5A059] shadow-xs shrink-0"
                      />
                      <div>
                        <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
                          YOUR PASSPORT DISPATCH FOR GANESH
                        </p>
                        <h3 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#231F20]">
                          Your 25th Birthday Passport Answers, Xiqui
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowShareModal(false)}
                      className="p-2 text-[#6E6764] hover:text-[#231F20] cursor-pointer"
                      aria-label="Close modal"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm text-[#6E6764] mb-3">
                    All your responses are saved! Download your official gold-bordered <strong>.PDF Passport Dossier</strong> or copy your answers below and send them straight to Ganesh on WhatsApp, WeChat, or iMessage:
                  </p>

                  <textarea
                    readOnly
                    value={formatPassportAnswersReport()}
                    rows={8}
                    className="w-full font-mono-stamp text-xs bg-[#FAF8F5] border border-[#EAE5DC] rounded-xl p-3.5 text-[#231F20] mb-5 focus:outline-none"
                  />

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 mb-4">
                    <button
                      type="button"
                      onClick={handleDownloadPdfDossier}
                      className="w-full sm:w-auto px-5 py-3 rounded-xl border-2 border-[#C5A059] bg-[#FAF3E3] text-xs sm:text-sm font-bold text-[#231F20] hover:bg-[#F3E5C8] transition-colors flex items-center justify-center gap-2 min-h-[48px] cursor-pointer shadow-xs"
                    >
                      <FileDown className="w-4 h-4 text-[#9A7432]" />
                      <span>
                        {pdfSuccess ? 'PDF Downloaded!' : 'Download Answers in .PDF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyAnswersInModal}
                      className="w-full sm:w-auto px-5 py-3 rounded-xl gold-shimmer-button text-[#231F20] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 min-h-[48px] cursor-pointer shadow-sm"
                    >
                      {copiedSuccess ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copied for Ganesh!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4" />
                          <span>Copy Your Answers for Ganesh</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Celebratory Final 25th Birthday Blessing Card from Ganesh */}
                  <div className="mt-2 bg-gradient-to-br from-[#FAF3E3] via-white to-[#FAF3E3] border-2 border-[#C5A059] rounded-2xl p-5 sm:p-6 shadow-md relative overflow-hidden">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <GoldenCatCompanion
                        mode="serenade"
                        caption="Birthday Meow!"
                      />
                      <div className="text-center sm:text-left flex-1">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#231F20] text-[#E6C98A] font-mono-stamp text-[10px] uppercase tracking-widest mb-2">
                          <PartyPopper className="w-3.5 h-3.5" />
                          <span>
                            {hasDispatchedFinal
                              ? 'PASSPORT DISPATCHED · FINAL BIRTHDAY BLESSING'
                              : 'A FINAL NOTE FROM YOUR BEST FRIEND GANESH'}
                          </span>
                        </div>
                        <h4 className="font-serif-luxury text-xl sm:text-2xl font-semibold text-[#231F20] mb-1.5">
                          Happy 25th Birthday Once Again, Xiqui (You)! 🥂🎂🇵🇹
                        </h4>
                        <p className="text-xs sm:text-sm text-[#4A4442] leading-relaxed">
                          Thank you so much for taking the time to journey through your 25th Birthday Passport and filling in all your memories and stories! Wishing you the happiest, most magical day filled with love, laughter, fine jewelry, and zero economy middle seats.
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-[#7A1C24] mt-2">
                          I’m looking forward to seeing you very soon and partying together to celebrate you properly! — With love, Ganesh 🥂✨🐾
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </ErrorBoundary>
  );
}
