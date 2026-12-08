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
import { Tab3PortugalMemories } from './components/Tab3PortugalMemories';
import {
  Cloud,
  Check,
  Share2,
  X,
  Download,
} from 'lucide-react';

type ActiveTab = 'tab1' | 'tab2' | 'tab3';

export default function App() {
  const [isPassportOpen, setIsPassportOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('tab1');
  const [journal, setJournal] = useState<PassportJournalState>(() => loadLocalJournal());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>('local');
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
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
    lines.push('🌏 CHAPTER II: NEXT STAMP & 26TH BIRTHDAY WISH');
    lines.push(
      `India VIP Visa Status (Hosted by Ganesh): ${
        journal.indiaUnlocked ? '🇮🇳 INDIA VIP VISA APPROVED!' : 'Pending Stamp'
      }`
    );
    lines.push(
      `Top 3 Dream Destinations: ${
        dreamNames.length > 0 ? dreamNames.join(', ') : '(None selected yet)'
      }`
    );
    lines.push(
      `26th Birthday Wake-Up Wish (Dec 10, 2027): ${
        journal.birthday26Country || '(Not selected yet)'
      }`
    );
    lines.push(`26th Birthday Note for Ganesh: ${journal.birthday26Note || '(No note yet)'}`);
    lines.push('============================================================');

    return lines.join('\n');
  };

  const handleSaveAndShareAnswers = async () => {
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
      // Fallback modal will let her copy or download directly
    }
    setShowShareModal(true);
  };

  const handleDownloadDossier = () => {
    const reportText = formatPassportAnswersReport();
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Xiqui-25th-Birthday-Passport-Answers-For-Ganesh.txt';
    a.click();
    URL.revokeObjectURL(url);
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
          {/* Top Bar Contract: 3 Clean Zones separated by gap-8 */}
          <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#C5A059]/30 px-4 sm:px-8 py-3.5">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 sm:gap-8">
              {/* Zone 1: Single-line Brand Wordmark */}
              <button
                type="button"
                onClick={() => setIsPassportOpen(false)}
                className="font-serif-luxury text-xl sm:text-2xl font-semibold tracking-tight text-[#231F20] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#9A7432] transition-colors"
                title="Return to Embossed Passport Cover"
              >
                Xiqui · XXV Birthday Passport
              </button>

              {/* Zone 2: 3 Clean Tabs with Smooth Sliding Indicator (Desktop) */}
              <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6E6764]">
                {(
                  [
                    { id: 'tab1', label: '54 Stamps & Your Reflections' },
                    { id: 'tab2', label: 'Next Chapter & Birthday Wish' },
                    { id: 'tab3', label: 'Our Portugal Memories' },
                  ] as const
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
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

              {/* Zone 3: 1 Primary Action Button */}
              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={handleSaveAndShareAnswers}
                  className="px-4 py-2 rounded-xl bg-[#231F20] text-[#FAF8F5] text-xs font-medium hover:bg-[#3A3436] transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
                >
                  Send Answers to Ganesh
                </button>
              </div>
            </div>
          </header>

          {/* Mobile 3-Tab Segmented Switcher with Smooth Sliding Indicator */}
          <div className="md:hidden px-4 pt-4">
            <div className="bg-white border border-[#C5A059]/35 p-1 rounded-2xl grid grid-cols-3 gap-1 shadow-2xs">
              {(
                [
                  { id: 'tab1', shortLabel: '54 Stamps & Quiz' },
                  { id: 'tab2', shortLabel: 'Next & India VIP' },
                  { id: 'tab3', shortLabel: 'Portugal Memories' },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative py-2.5 px-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap truncate min-h-[44px] ${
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

          {/* Main Content Container */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10">
            <AnimatePresence mode="wait">
              {activeTab === 'tab1' && (
                <motion.div
                  key="tab1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <Tab1StampsAndQuiz
                    journal={journal}
                    onUpdateJournal={handleUpdateJournal}
                    onTriggerSaveShare={handleSaveAndShareAnswers}
                    copiedSuccess={copiedSuccess}
                  />
                </motion.div>
              )}

              {activeTab === 'tab2' && (
                <motion.div
                  key="tab2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <Tab2WhereNextIndiaGatekeeper
                    journal={journal}
                    onUpdateJournal={handleUpdateJournal}
                  />
                </motion.div>
              )}

              {activeTab === 'tab3' && (
                <motion.div
                  key="tab3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <Tab3PortugalMemories />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Editorial Footer with Cloud Sync Option & Cover Return */}
          <footer className="border-t border-[#EAE5DC] bg-white/80 px-4 sm:px-8 py-6 mt-12">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E6764]">
              <div className="flex flex-wrap items-center gap-2 text-center sm:text-left">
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
                  View Embossed Cover
                </button>
              </div>
            </div>
          </footer>

          {/* Save & Share Passport Dossier Modal */}
          <AnimatePresence>
            {showShareModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.95, y: 12 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.95, y: 12 }}
                  className="bg-white border-2 border-[#C5A059] rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-xl max-h-[88vh] flex flex-col"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[#EAE5DC] pb-4 mb-4">
                    <div>
                      <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
                        YOUR PASSPORT DISPATCH FOR GANESH
                      </p>
                      <h3 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#231F20]">
                        Your 25th Birthday Passport Answers, Xiqui
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowShareModal(false)}
                      className="p-2 text-[#6E6764] hover:text-[#231F20]"
                      aria-label="Close modal"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm text-[#6E6764] mb-3">
                    All your responses are saved! Copy your formatted passport answers below and send them straight to Ganesh on WhatsApp, WeChat, or iMessage:
                  </p>

                  <textarea
                    readOnly
                    value={formatPassportAnswersReport()}
                    rows={10}
                    className="w-full font-mono-stamp text-xs bg-[#FAF8F5] border border-[#EAE5DC] rounded-xl p-3.5 text-[#231F20] mb-5 focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleDownloadDossier}
                      className="px-4 py-2.5 rounded-xl border border-[#EAE5DC] bg-[#FAF8F5] text-xs font-medium text-[#231F20] hover:border-[#C5A059] transition-colors flex items-center gap-1.5 min-h-[44px] cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#9A7432]" />
                      <span>Download .TXT Dossier</span>
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(formatPassportAnswersReport());
                        setCopiedSuccess(true);
                        setTimeout(() => setCopiedSuccess(false), 3500);
                      }}
                      className="px-5 py-2.5 rounded-xl gold-shimmer-button text-[#231F20] text-xs font-semibold flex items-center gap-2 min-h-[44px] cursor-pointer"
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
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </ErrorBoundary>
  );
}
