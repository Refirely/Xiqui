import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  VISITED_COUNTRIES,
  REFLECTION_QUESTIONS,
  PASSPORT_BIO,
  VisitedCountry,
} from '../data/passportData';
import { PassportJournalState, BLUEPRINT_LIMITS } from '../lib/firebase';
import { WorldMapVector } from './WorldMapVector';
import {
  Gem,
  Landmark,
  Search,
  ChevronLeft,
  ChevronRight,
  Check,
  Copy,
  Share2,
  Layers,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Tab1StampsAndQuizProps {
  journal: PassportJournalState;
  onUpdateJournal: (patch: Partial<PassportJournalState>) => void;
  onTriggerSaveShare: () => void;
  copiedSuccess: boolean;
}

export const Tab1StampsAndQuiz: React.FC<Tab1StampsAndQuizProps> = ({
  journal,
  onUpdateJournal,
  onTriggerSaveShare,
  copiedSuccess,
}) => {
  const [selectedCountry, setSelectedCountry] = useState<VisitedCountry>(VISITED_COUNTRIES[0]);
  const [regionFilter, setRegionFilter] = useState<
    'ALL' | 'Europe' | 'Asia, Middle East, Africa & Caribbean'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [viewAllQuestions, setViewAllQuestions] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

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

  // Calculate how many of the 10 questions Xiqui has answered
  const answeredCount = useMemo(() => {
    return REFLECTION_QUESTIONS.filter((q) => {
      const hasCountry = q.countryKey ? Boolean(journal[q.countryKey]?.trim()) : false;
      const hasNote = Boolean(journal[q.noteKey]?.trim());
      return hasCountry || hasNote;
    }).length;
  }, [journal]);

  const currentQuestion = REFLECTION_QUESTIONS[activeQuestionIdx];

  const handleSelectQuizCountry = (
    countryKey: NonNullable<(typeof REFLECTION_QUESTIONS)[number]['countryKey']>,
    country: VisitedCountry
  ) => {
    const formatted = `${country.flag} ${country.name}`;
    onUpdateJournal({ [countryKey]: formatted });
  };

  return (
    <div className="space-y-10">
      {/* Warm Witty Tribute Banner from Ganesh to Xiqui */}
      <div className="bg-white border border-[#C5A059]/35 rounded-2xl p-6 sm:p-8 shadow-xs">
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
      </div>

      {/* Section 1: Interactive Pre-Scratched 54-Country Map + Curated Luxury Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <WorldMapVector
            mode="visited54"
            selectedVisitedCode={selectedCountry.code}
            onSelectVisited={(country) => setSelectedCountry(country)}
          />
        </div>

        {/* Curated Art, Jewelry & Luxury Note Spotlight Card */}
        <div className="lg:col-span-4 bg-white border border-[#C5A059]/45 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EAE5DC] pb-4 mb-4">
            <div className="flex items-center gap-3">
              <span className="text-4xl" role="img" aria-label={selectedCountry.name}>
                {selectedCountry.flag}
              </span>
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
        </div>
      </div>

      {/* 54-Country Interactive Stamp Gallery Grid */}
      <div className="bg-white border border-[#EAE5DC] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-serif-luxury text-2xl font-semibold text-[#231F20]">
              Your 54 Gold Passport Stamps, Xiqui (You)
            </h3>
            <p className="text-xs text-[#6E6764] mt-0.5">
              Tap any country below to open its curated Art, Fine Jewelry &amp; Luxury note above.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Region Filter Segmented Control */}
            <div className="flex items-center bg-[#FAF8F5] p-1 rounded-xl border border-[#EAE5DC]">
              {(
                [
                  { id: 'ALL', label: 'All 54' },
                  { id: 'Europe', label: 'Europe' },
                  { id: 'Asia, Middle East, Africa & Caribbean', label: 'Beyond Europe' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRegionFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                    regionFilter === tab.id
                      ? 'bg-[#231F20] text-[#FAF8F5]'
                      : 'text-[#6E6764] hover:text-[#231F20]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Filter */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6E6764] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find a stamp..."
                className="pl-8 pr-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#EAE5DC] rounded-xl text-[#231F20] placeholder:text-[#6E6764] focus:outline-none focus:border-[#C5A059] min-h-[36px]"
              />
            </div>
          </div>
        </div>

        {/* Responsive Country Stamp Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {filteredCountries.map((country) => {
            const active = selectedCountry.code === country.code;
            return (
              <button
                key={country.code}
                type="button"
                onClick={() => setSelectedCountry(country)}
                className={`text-left px-3 py-2.5 rounded-xl border transition-all flex items-center gap-2.5 min-h-[48px] cursor-pointer ${
                  active
                    ? 'bg-[#FAF3E3] border-[#C5A059] shadow-xs'
                    : 'bg-[#FAF8F5]/70 border-[#EAE5DC] hover:border-[#C5A059]/60 hover:bg-white'
                }`}
              >
                <span className="text-xl shrink-0">{country.flag}</span>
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

      {/* Section 2: 10-Question Personal Reflection Quiz (Asked by Ganesh to Xiqui) */}
      <div className="bg-white border-2 border-[#C5A059]/45 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE5DC] pb-5 mb-6">
          <div>
            <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
              GANESH’S 25TH BIRTHDAY INTERVIEW FOR YOU · {answeredCount} OF 10 STAMPED
            </p>
            <h3 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#231F20] mt-1">
              Your 54-Country Reflection Journal, Xiqui (You)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setViewAllQuestions((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl border border-[#EAE5DC] bg-[#FAF8F5] text-xs font-medium text-[#231F20] hover:border-[#C5A059] transition-colors flex items-center gap-1.5 min-h-[42px] whitespace-nowrap shrink-0"
            >
              <Layers className="w-3.5 h-3.5 text-[#9A7432]" />
              <span>{viewAllQuestions ? 'Card Deck Mode' : 'View All 10 Questions'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                confetti({
                  particleCount: 45,
                  spread: 60,
                  origin: { y: 0.7 },
                  colors: ['#C5A059', '#D98A7C', '#E3C98B'],
                });
                onTriggerSaveShare();
              }}
              className="px-4 py-2 rounded-xl gold-shimmer-button text-xs font-semibold text-[#231F20] shadow-xs hover:opacity-95 transition-all flex items-center gap-2 min-h-[42px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Answers Copied for Ganesh!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Save &amp; Send Your Answers to Ganesh</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Question Number Progress Bar */}
        {!viewAllQuestions && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-6">
            {REFLECTION_QUESTIONS.map((q, idx) => {
              const isCurrent = idx === activeQuestionIdx;
              const isDone =
                (q.countryKey && Boolean(journal[q.countryKey]?.trim())) ||
                Boolean(journal[q.noteKey]?.trim());
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setActiveQuestionIdx(idx)}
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
        )}

        {/* Step-by-Step Deck View OR All 10 Questions List View */}
        {!viewAllQuestions ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="bg-[#FAF8F5] border border-[#EAE5DC] rounded-2xl p-5 sm:p-7"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
                  {currentQuestion.categoryLabel}
                </span>
                <span className="font-mono-stamp text-xs text-[#6E6764] tabular-nums">
                  QUESTION {currentQuestion.id} / 10
                </span>
              </div>

              <h4 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#231F20] mb-6 leading-snug">
                {currentQuestion.question}
              </h4>

              {/* Country Flag Picker (if required by question) */}
              {currentQuestion.requiresCountryPicker && currentQuestion.countryKey && (
                <div className="mb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <label className="font-mono-stamp text-xs uppercase tracking-wider text-[#6E6764]">
                      SELECT FROM YOUR 54 COUNTRIES, XIQUI:
                    </label>
                    <input
                      type="text"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      placeholder="Filter 54 flags..."
                      className="px-3 py-1 text-xs bg-white border border-[#EAE5DC] rounded-lg text-[#231F20] placeholder:text-[#6E6764] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  {/* Currently Selected Country Indicator */}
                  {journal[currentQuestion.countryKey] && (
                    <div className="mb-3 inline-flex items-center gap-2 bg-[#FAF3E3] border border-[#C5A059] px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#231F20]">
                      <span>Your Stamped Choice: {journal[currentQuestion.countryKey]}</span>
                    </div>
                  )}

                  <div className="max-h-44 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 bg-white p-3 rounded-xl border border-[#EAE5DC]">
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
                          className={`px-2.5 py-2 rounded-lg text-left text-xs font-medium transition-all flex items-center gap-2 min-h-[40px] cursor-pointer ${
                            isChosen
                              ? 'bg-[#231F20] text-[#FAF8F5] shadow-xs'
                              : 'bg-[#FAF8F5] text-[#231F20] hover:bg-[#FAF3E3] border border-transparent hover:border-[#C5A059]/40'
                          }`}
                        >
                          <span className="text-base shrink-0">{country.flag}</span>
                          <span className="truncate">{country.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Reflection Text Input */}
              <div>
                <label className="block font-mono-stamp text-xs uppercase tracking-wider text-[#6E6764] mb-2">
                  YOUR PERSONAL NOTE / STORY FOR GANESH:
                </label>
                <textarea
                  rows={3}
                  maxLength={BLUEPRINT_LIMITS.NOTE_MAX}
                  value={journal[currentQuestion.noteKey] || ''}
                  onChange={(e) =>
                    onUpdateJournal({
                      [currentQuestion.noteKey]: e.target.value.slice(
                        0,
                        BLUEPRINT_LIMITS.NOTE_MAX
                      ),
                    })
                  }
                  placeholder={currentQuestion.notePlaceholder}
                  className="w-full rounded-xl bg-white border border-[#EAE5DC] p-3.5 text-sm text-[#231F20] placeholder:text-[#6E6764]/70 focus:outline-none focus:border-[#C5A059] transition-colors"
                />
              </div>

              {/* Card Deck Navigation Footer */}
              <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-[#EAE5DC]">
                <button
                  type="button"
                  disabled={activeQuestionIdx === 0}
                  onClick={() => setActiveQuestionIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2.5 rounded-xl border border-[#EAE5DC] bg-white text-xs font-medium text-[#231F20] disabled:opacity-40 hover:border-[#C5A059] transition-colors flex items-center gap-1.5 min-h-[44px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <span className="font-mono-stamp text-[11px] text-[#6E6764]">
                  Auto-saved in Your Passport Journal
                </span>

                {activeQuestionIdx < REFLECTION_QUESTIONS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveQuestionIdx((i) =>
                        Math.min(REFLECTION_QUESTIONS.length - 1, i + 1)
                      )
                    }
                    className="px-5 py-2.5 rounded-xl bg-[#231F20] text-[#FAF8F5] text-xs font-medium hover:bg-[#3A3436] transition-colors flex items-center gap-1.5 min-h-[44px] cursor-pointer"
                  >
                    <span>Next Question</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onTriggerSaveShare}
                    className="px-5 py-2.5 rounded-xl gold-shimmer-button text-[#231F20] text-xs font-semibold flex items-center gap-1.5 min-h-[44px] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Save &amp; Copy Answers for Ganesh</span>
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          /* All 10 Questions Overview Grid */
          <div className="space-y-4">
            {REFLECTION_QUESTIONS.map((q) => (
              <div
                key={q.id}
                className="bg-[#FAF8F5] border border-[#EAE5DC] rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432]">
                    {q.categoryLabel}
                  </span>
                </div>
                <h4 className="font-serif-luxury text-xl font-semibold text-[#231F20]">
                  {q.question}
                </h4>

                {q.requiresCountryPicker && q.countryKey && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={journal[q.countryKey] || ''}
                      onChange={(e) =>
                        onUpdateJournal({
                          [q.countryKey!]: e.target.value.slice(
                            0,
                            BLUEPRINT_LIMITS.COUNTRY_MAX
                          ),
                        })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE5DC] text-xs font-medium text-[#231F20] focus:outline-none focus:border-[#C5A059] min-h-[44px]"
                    >
                      <option value="">Select from your 54 flags, Xiqui...</option>
                      {VISITED_COUNTRIES.map((c) => (
                        <option key={c.code} value={`${c.flag} ${c.name}`}>
                          {c.flag} {c.name} ({c.code})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <textarea
                  rows={2}
                  maxLength={BLUEPRINT_LIMITS.NOTE_MAX}
                  value={journal[q.noteKey] || ''}
                  onChange={(e) =>
                    onUpdateJournal({
                      [q.noteKey]: e.target.value.slice(0, BLUEPRINT_LIMITS.NOTE_MAX),
                    })
                  }
                  placeholder={q.notePlaceholder}
                  className="w-full rounded-xl bg-white border border-[#EAE5DC] p-3 text-sm text-[#231F20] placeholder:text-[#6E6764]/70 focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
