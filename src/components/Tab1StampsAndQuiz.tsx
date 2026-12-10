import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  VISITED_COUNTRIES,
  REFLECTION_QUESTIONS,
  PASSPORT_BIO,
  VisitedCountry,
} from '../data/passportData';
import { PassportJournalState, BLUEPRINT_LIMITS } from '../lib/firebase';
import { playCuteCatMeow } from '../lib/catAudioAndPdf';
import { WorldMapVector } from './WorldMapVector';
import { GoldenCatCompanion } from './GoldenCatCompanion';
import { CountryFlag } from './CountryFlag';
import {
  Gem,
  Landmark,
  Search,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Tab1StampsAndQuizProps {
  subStep: 'stamps' | 'quiz';
  hasScratchedFirstCountry: boolean;
  onFirstCountryScratched: (country: VisitedCountry) => void;
  journal: PassportJournalState;
  onUpdateJournal: (patch: Partial<PassportJournalState>) => void;
  onProceedToQuiz: () => void;
  onProceedToChapter3: () => void;
}

const FUNNY_MANDATORY_NOTE_ALERTS = [
  "🐱 Meow! Paws right there, Xiqui! Ganesh didn't build you a whole luxury birthday passport just for a blank text box—spill at least one sentence of tea before jumping ahead!",
  '🐾 Nice try skipping, Queen of Networking! Even a 5-word memory counts—write a quick story for Ganesh in the box below so he can read your thoughts!',
  '🥂 VIP Passport Control says: No blank pages allowed at age 25! Drop a quick note for Ganesh before unlocking the next question.',
  '😸 The birthday kitten refuses to turn the page until you write a little something for Ganesh! Don’t be shy, Xiqui!',
];

export const Tab1StampsAndQuiz: React.FC<Tab1StampsAndQuizProps> = ({
  subStep,
  hasScratchedFirstCountry,
  onFirstCountryScratched,
  journal,
  onUpdateJournal,
  onProceedToQuiz,
  onProceedToChapter3,
}) => {
  const [selectedCountry, setSelectedCountry] = useState<VisitedCountry>(VISITED_COUNTRIES[0]);
  const [regionFilter, setRegionFilter] = useState<
    'ALL' | 'Europe' | 'Asia, Middle East, Africa & Caribbean'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [pickerSearch, setPickerSearch] = useState('');
  const [mandatoryWarning, setMandatoryWarning] = useState<string | null>(null);
  const [warningCounter, setWarningCounter] = useState(0);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const questionTopRef = useRef<HTMLDivElement | null>(null);

  const filteredCountries = useMemo(() => {
    return VISITED_COUNTRIES.filter((c) => {
      const matchesRegion = regionFilter === 'ALL' || c.region === regionFilter;
      const matchesSearch =
        !searchQuery.trim() ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.code.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesRegion && matchesSearch;
    });
  }, [regionFilter, searchQuery]);

  const pickerCountries = useMemo(() => {
    if (!pickerSearch.trim()) return VISITED_COUNTRIES;
    return VISITED_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(pickerSearch.toLowerCase()) ||
        c.code.toLowerCase().includes(pickerSearch.toLowerCase())
    );
  }, [pickerSearch]);

  // Count how many of the 10 questions have their mandatory personal note filled
  const answeredCount = useMemo(() => {
    return REFLECTION_QUESTIONS.filter((q) => {
      const hasNote = Boolean(journal[q.noteKey]?.trim());
      const hasCountry = q.requiresCountryPicker && q.countryKey
        ? Boolean(journal[q.countryKey]?.trim())
        : true;
      return hasNote && hasCountry;
    }).length;
  }, [journal]);

  const currentQuestion = REFLECTION_QUESTIONS[activeQuestionIdx];

  const handleMapSelectCountry = (country: VisitedCountry) => {
    setSelectedCountry(country);
    if (!hasScratchedFirstCountry) {
      playCuteCatMeow(1.08);
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.55 },
        colors: ['#C5A059', '#E3C98B', '#D98A7C', '#FAF8F5'],
      });
      onFirstCountryScratched(country);
    }
  };

  const handleSelectQuizCountry = (
    countryKey: NonNullable<(typeof REFLECTION_QUESTIONS)[number]['countryKey']>,
    country: VisitedCountry
  ) => {
    const formatted = `${country.flag} ${country.name}`;
    onUpdateJournal({ [countryKey]: formatted });
    if (mandatoryWarning) setMandatoryWarning(null);
  };

  const validateCurrentQuestionBeforeAdvance = (targetIdx?: number): boolean => {
    // Allow going backward freely
    if (typeof targetIdx === 'number' && targetIdx < activeQuestionIdx) {
      setMandatoryWarning(null);
      return true;
    }

    const noteVal = (journal[currentQuestion.noteKey] || '').trim();
    const countryVal =
      currentQuestion.requiresCountryPicker && currentQuestion.countryKey
        ? (journal[currentQuestion.countryKey] || '').trim()
        : 'ok';

    if (!countryVal) {
      playCuteCatMeow(1.15);
      setMandatoryWarning(
        `🐱 Meow! Don't forget to tap one of your 54 country flags above for Question #${currentQuestion.id} AND write a quick note for Ganesh!`
      );
      questionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return false;
    }

    if (!noteVal) {
      playCuteCatMeow(1.15);
      const msg =
        FUNNY_MANDATORY_NOTE_ALERTS[
          warningCounter % FUNNY_MANDATORY_NOTE_ALERTS.length
        ];
      setWarningCounter((c) => c + 1);
      setMandatoryWarning(msg);
      questionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return false;
    }

    setMandatoryWarning(null);
    return true;
  };

  const handleNextQuestion = () => {
    if (!validateCurrentQuestionBeforeAdvance()) return;
    playCuteCatMeow(1.02);
    if (activeQuestionIdx < REFLECTION_QUESTIONS.length - 1) {
      setActiveQuestionIdx((i) => i + 1);
      questionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#C5A059', '#E3C98B', '#D98A7C'],
      });
      onProceedToChapter3();
    }
  };

  // ============================================================================
  // CHAPTER I: YOUR 54 GOLD-STAMPED COUNTRIES (SCRATCH FIRST COUNTRY ON MAP)
  // ============================================================================
  if (subStep === 'stamps') {
    return (
      <div className="space-y-8">
        {/* Initial Interactive Prompt Before First Scratch */}
        {!hasScratchedFirstCountry ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border-2 border-[#C5A059] rounded-2xl p-6 sm:p-8 shadow-sm text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432] mb-2">
              <Sparkles className="w-4 h-4 text-[#C5A059]" />
              <span>CHAPTER I · UNSEAL YOUR 54 GOLD STAMPS</span>
            </div>
            <h2
              className="font-serif-luxury text-2xl sm:text-3xl md:text-4xl font-semibold text-[#231F20] leading-snug mb-3"
              style={{ textWrap: 'balance' }}
            >
              Xiqui, zoom in on the world map below and scratch the FIRST country outside Portugal you ever visited (or your most unforgettable visited country)!
            </h2>
            <p className="text-sm text-[#6E6764] max-w-xl mx-auto">
              Use the <strong>Zoom In / Zoom Out</strong> or region buttons below, then tap that special country on the map to reveal all 54 of your conquered flags and Ganesh’s birthday tribute.
            </p>
          </motion.div>
        ) : (
          /* Revealed After First Scratch: Ganesh's Tribute Banner */
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="bg-white border-2 border-[#C5A059]/60 rounded-2xl p-6 sm:p-8 shadow-xs"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-3xl">
                <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432] mb-2">
                  YOUR 25TH BIRTHDAY TRAVEL RECORD · 🇵🇹 PORTUGUESE IN SHANGHAI 🇨🇳 · 54 FLAGS
                </p>
                <h2
                  className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#231F20] leading-snug"
                  style={{ textWrap: 'balance' }}
                >
                  &ldquo;{PASSPORT_BIO.tab1BannerQuote}&rdquo;
                </h2>
              </div>

              <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 lg:border-l border-[#EAE5DC] pt-4 lg:pt-0 lg:pl-8">
                <div>
                  <p className="font-mono-stamp text-[11px] uppercase tracking-widest text-[#6E6764]">
                    EUROPE
                  </p>
                  <p className="font-serif-luxury text-3xl font-bold text-[#231F20] tabular-nums">
                    38
                  </p>
                </div>
                <div className="h-8 w-px bg-[#EAE5DC]" />
                <div>
                  <p className="font-mono-stamp text-[11px] uppercase tracking-widest text-[#6E6764]">
                    ASIA · MENA · AFRICA · CARIBBEAN
                  </p>
                  <p className="font-serif-luxury text-3xl font-bold text-[#231F20] tabular-nums">
                    16
                  </p>
                </div>
                <div className="h-8 w-px bg-[#EAE5DC]" />
                <div>
                  <p className="font-mono-stamp text-[11px] uppercase tracking-widest text-[#9A7432]">
                    YOUR STAMPS
                  </p>
                  <p className="font-serif-luxury text-3xl font-bold text-[#C5A059] tabular-nums">
                    54
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Map + (Revealed once scratched) Curated Luxury Spotlight */}
        <div
          className={`grid grid-cols-1 ${
            hasScratchedFirstCountry ? 'lg:grid-cols-12' : ''
          } gap-6 items-start`}
        >
          <div className={hasScratchedFirstCountry ? 'lg:col-span-8' : 'w-full'}>
            <WorldMapVector
              mode="visited54"
              hasScratchedFirstCountry={hasScratchedFirstCountry}
              selectedVisitedCode={selectedCountry.code}
              onSelectVisited={handleMapSelectCountry}
            />
          </div>

          {hasScratchedFirstCountry && (
            <motion.div
              ref={spotlightRef}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-4 bg-white border border-[#C5A059]/45 rounded-2xl p-5 sm:p-6 shadow-xs scroll-mt-20"
            >
              <div className="flex items-center justify-between border-b border-[#EAE5DC] pb-4 mb-4">
                <div className="flex items-center gap-3">
                  <CountryFlag
                    flag={selectedCountry.flag}
                    name={selectedCountry.name}
                    size="xl"
                  />
                  <div>
                    <p className="font-mono-stamp text-[11px] uppercase tracking-widest text-[#9A7432]">
                      STAMP {selectedCountry.stampCode}
                    </p>
                    <h3 className="font-serif-luxury text-2xl font-semibold text-[#231F20]">
                      {selectedCountry.name}
                    </h3>
                  </div>
                </div>
                <span className="font-mono-stamp text-xs text-[#6E6764] uppercase">
                  {selectedCountry.code}
                </span>
              </div>

              <div className="space-y-4">
                <div className="bg-[#FAF8F5] border border-[#EAE5DC] rounded-xl p-4">
                  <div className="flex items-center gap-2 text-xs font-mono-stamp uppercase tracking-wider text-[#9A7432] mb-1.5">
                    <Landmark className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Art &amp; Architecture Dossier</span>
                  </div>
                  <p className="text-sm text-[#231F20] leading-relaxed">
                    {selectedCountry.artNote}
                  </p>
                </div>

                <div className="bg-[#FAF8F5] border border-[#EAE5DC] rounded-xl p-4">
                  <div className="flex items-center gap-2 text-xs font-mono-stamp uppercase tracking-wider text-[#9A7432] mb-1.5">
                    <Gem className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Haute Joaillerie &amp; Craft</span>
                  </div>
                  <p className="text-sm text-[#231F20] leading-relaxed">
                    {selectedCountry.jewelryLuxuryNote}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#EAE5DC]">
                  <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#D98A7C] mb-1">
                    GANESH’S NOTE ON YOUR VIBE HERE
                  </p>
                  <p className="font-serif-luxury italic text-base text-[#231F20] leading-snug">
                    &ldquo;{selectedCountry.xiquiVibe}&rdquo;
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Full 54-Country Gallery + Next Step CTA (Revealed after first scratch) */}
        <AnimatePresence>
          {hasScratchedFirstCountry && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-8"
            >
              <div className="bg-white border border-[#EAE5DC] rounded-2xl p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                  <div>
                    <h3 className="font-serif-luxury text-2xl font-semibold text-[#231F20]">
                      Your Complete 54 Gold Passport Stamps, Xiqui (You)
                    </h3>
                    <p className="text-xs text-[#6E6764] mt-0.5">
                      Tap any of your 54 flags below to read its curated Art, Fine Jewelry &amp; Luxury note above.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="grid grid-cols-3 sm:flex items-center bg-[#FAF8F5] p-1 rounded-xl border border-[#EAE5DC]">
                      {(
                        [
                          { id: 'ALL', label: 'All 54' },
                          { id: 'Europe', label: 'Europe' },
                          {
                            id: 'Asia, Middle East, Africa & Caribbean',
                            label: 'Beyond Europe',
                          },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setRegionFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer ${
                            regionFilter === tab.id
                              ? 'bg-[#231F20] text-[#FAF8F5]'
                              : 'text-[#6E6764] hover:text-[#231F20]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-auto">
                      <Search className="w-3.5 h-3.5 text-[#6E6764] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Find a stamp..."
                        className="w-full sm:w-auto pl-8 pr-3 py-2 text-xs bg-[#FAF8F5] border border-[#EAE5DC] rounded-xl text-[#231F20] placeholder:text-[#6E6764] focus:outline-none focus:border-[#C5A059] min-h-[40px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                  {filteredCountries.map((country) => {
                    const active = selectedCountry.code === country.code;
                    return (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => {
                          setSelectedCountry(country);
                          if (window.innerWidth < 1024) {
                            spotlightRef.current?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'nearest',
                            });
                          }
                        }}
                        className={`text-left px-3 py-2.5 rounded-xl border transition-all flex items-center gap-2.5 min-h-[48px] cursor-pointer ${
                          active
                            ? 'bg-[#FAF3E3] border-[#C5A059] shadow-xs'
                            : 'bg-[#FAF8F5]/70 border-[#EAE5DC] hover:border-[#C5A059]/60 hover:bg-white'
                        }`}
                      >
                        <CountryFlag
                          flag={country.flag}
                          name={country.name}
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#231F20] truncate">
                            {country.name}
                          </p>
                          <p className="font-mono-stamp text-[10px] text-[#9A7432] truncate">
                            {country.code}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Next Step Sequential Banner */}
              <div className="bg-white border-2 border-[#C5A059] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-xs">
                <div>
                  <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
                    CHAPTER I COMPLETE · 54 FLAGS UNSEALED
                  </p>
                  <h4 className="font-serif-luxury text-2xl font-semibold text-[#231F20]">
                    Ready for Chapter II: Your 54-Country Reflection Journal?
                  </h4>
                  <p className="text-xs text-[#6E6764]">
                    Answer Ganesh’s 10 personal reflection questions about your favorite adventures across all 54 countries.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onProceedToQuiz}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl gold-shimmer-button text-[#231F20] text-sm font-semibold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer min-h-[50px]"
                >
                  <span>Continue to Chapter II: Reflection Journal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ============================================================================
  // CHAPTER II: YOUR 54-COUNTRY REFLECTION JOURNAL (MANDATORY NOTES)
  // ============================================================================
  return (
    <div className="space-y-8">
      <div className="bg-white border-2 border-[#C5A059]/45 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE5DC] pb-5 mb-6">
          <div>
            <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
              CHAPTER II · GANESH’S 25TH BIRTHDAY INTERVIEW · {answeredCount} OF 10 COMPLETED
            </p>
            <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#231F20] mt-1">
              Your 54-Country Reflection Journal, Xiqui (You)
            </h2>
            <p className="text-xs text-[#6E6764] mt-1">
              Every personal note for Ganesh is mandatory before turning to the next question!
            </p>
          </div>

          <GoldenCatCompanion
            mode="meow"
            caption="Birthday Kitten is reading your stories!"
            compact
          />
        </div>

        {/* Question Number Progress Bar */}
        <div
          ref={questionTopRef}
          className="flex items-center gap-1.5 overflow-x-auto ios-scroll pb-3 mb-6 scroll-mt-24"
        >
          {REFLECTION_QUESTIONS.map((q, idx) => {
            const isCurrent = idx === activeQuestionIdx;
            const isDone =
              Boolean(journal[q.noteKey]?.trim()) &&
              (!q.requiresCountryPicker || !q.countryKey || Boolean(journal[q.countryKey]?.trim()));
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  if (idx <= activeQuestionIdx || validateCurrentQuestionBeforeAdvance(idx)) {
                    setActiveQuestionIdx(idx);
                  }
                }}
                className={`min-w-[44px] h-11 rounded-xl font-mono-stamp text-xs font-bold transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                  isCurrent
                    ? 'bg-[#231F20] text-[#FAF8F5] shadow-xs'
                    : isDone
                    ? 'bg-[#FAF3E3] text-[#9A7432] border border-[#C5A059]'
                    : 'bg-[#FAF8F5] text-[#6E6764] border border-[#EAE5DC] hover:border-[#C5A059]/50'
                }`}
              >
                {String(q.id).padStart(2, '0')}
              </button>
            );
          })}
        </div>

        {/* Funny Friendly Encouragement Alert if Mandatory Note is Empty */}
        <AnimatePresence>
          {mandatoryWarning && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="mb-6 bg-[#FDF4F2] border-2 border-[#D98A7C] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs"
            >
              <AlertCircle className="w-5 h-5 text-[#5C1624] shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#5C1624] font-bold mb-1">
                  FRIENDLY REMINDER FROM GANESH &amp; THE BIRTHDAY KITTEN
                </p>
                <p className="font-serif-luxury text-lg sm:text-xl font-semibold text-[#231F20] leading-snug">
                  {mandatoryWarning}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step-by-Step Card Deck */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="bg-[#FAF8F5] border border-[#EAE5DC] rounded-2xl p-4 sm:p-7"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
                {currentQuestion.categoryLabel}
              </span>
              <span className="font-mono-stamp text-xs text-[#6E6764] tabular-nums">
                QUESTION {currentQuestion.id} / 10
              </span>
            </div>

            <h4 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#231F20] mb-5 sm:mb-6 leading-snug">
              {currentQuestion.question}
            </h4>

            {/* Country Flag Picker (if required by question) */}
            {currentQuestion.requiresCountryPicker && currentQuestion.countryKey && (
              <div className="mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <label className="font-mono-stamp text-xs uppercase tracking-wider text-[#231F20] font-semibold">
                    1. SELECT FROM YOUR 54 COUNTRIES, XIQUI (REQUIRED *):
                  </label>
                  <input
                    type="text"
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    placeholder="Filter 54 flags..."
                    className="w-full sm:w-auto px-3 py-1.5 text-xs bg-white border border-[#EAE5DC] rounded-lg text-[#231F20] placeholder:text-[#6E6764] focus:outline-none focus:border-[#C5A059] min-h-[38px]"
                  />
                </div>

                {journal[currentQuestion.countryKey] && (
                  <div className="mb-3 inline-flex items-center gap-2 bg-[#FAF3E3] border border-[#C5A059] px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#231F20]">
                    <span>Your Stamped Choice:</span>
                    <CountryFlag
                      flag={journal[currentQuestion.countryKey].split(' ')[0] || ''}
                      size="sm"
                    />
                    <span>
                      {journal[currentQuestion.countryKey]
                        .split(' ')
                        .slice(1)
                        .join(' ') || journal[currentQuestion.countryKey]}
                    </span>
                  </div>
                )}

                <div className="max-h-48 overflow-y-auto ios-scroll pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 bg-white p-2.5 sm:p-3 rounded-xl border border-[#EAE5DC]">
                  {pickerCountries.map((country) => {
                    const formatted = `${country.flag} ${country.name}`;
                    const isChosen =
                      journal[currentQuestion.countryKey!] === formatted;
                    return (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() =>
                          handleSelectQuizCountry(
                            currentQuestion.countryKey!,
                            country
                          )
                        }
                        className={`px-2.5 py-2 rounded-lg text-left text-xs font-medium transition-all flex items-center gap-2 min-h-[42px] cursor-pointer ${
                          isChosen
                            ? 'bg-[#231F20] text-[#FAF8F5] shadow-xs'
                            : 'bg-[#FAF8F5] text-[#231F20] hover:bg-[#FAF3E3] border border-transparent hover:border-[#C5A059]/40'
                        }`}
                      >
                        <CountryFlag
                          flag={country.flag}
                          name={country.name}
                          size="sm"
                        />
                        <span className="truncate">{country.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mandatory Reflection Text Input */}
            <div>
              <label className="block font-mono-stamp text-xs uppercase tracking-wider text-[#231F20] font-semibold mb-2">
                YOUR PERSONAL NOTE / STORY FOR GANESH (REQUIRED *):
              </label>
              <textarea
                rows={3}
                maxLength={BLUEPRINT_LIMITS.NOTE_MAX}
                value={journal[currentQuestion.noteKey] || ''}
                onChange={(e) => {
                  if (mandatoryWarning) setMandatoryWarning(null);
                  onUpdateJournal({
                    [currentQuestion.noteKey]: e.target.value.slice(
                      0,
                      BLUEPRINT_LIMITS.NOTE_MAX
                    ),
                  });
                }}
                placeholder={currentQuestion.notePlaceholder}
                className="w-full rounded-xl bg-white border-2 border-[#EAE5DC] p-3.5 text-sm text-[#231F20] placeholder:text-[#6E6764]/70 focus:outline-none focus:border-[#C5A059] transition-colors"
              />
            </div>

            {/* Card Deck Navigation Footer — Thumb-friendly on iPhone & iPad */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-6 pt-4 border-t border-[#EAE5DC]">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <button
                  type="button"
                  disabled={activeQuestionIdx === 0}
                  onClick={() => {
                    setMandatoryWarning(null);
                    setActiveQuestionIdx((i) => Math.max(0, i - 1));
                    questionTopRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'nearest',
                    });
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE5DC] bg-white text-xs font-medium text-[#231F20] disabled:opacity-40 hover:border-[#C5A059] transition-colors flex items-center gap-1.5 min-h-[44px] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <span className="font-mono-stamp text-[11px] text-[#6E6764] sm:hidden">
                  Auto-saved
                </span>
              </div>

              <span className="hidden sm:inline font-mono-stamp text-[11px] text-[#6E6764]">
                Auto-saved in Your Passport Journal
              </span>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="w-full sm:w-auto px-5 py-3 rounded-xl gold-shimmer-button text-[#231F20] text-xs sm:text-sm font-semibold hover:opacity-95 transition-all flex items-center justify-center gap-1.5 min-h-[48px] cursor-pointer shadow-xs"
              >
                <span>
                  {activeQuestionIdx < REFLECTION_QUESTIONS.length - 1
                    ? 'Save & Next Question'
                    : 'Continue to Chapter III: Where Next?'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
