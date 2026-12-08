import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  UNEXPLORED_DESTINATIONS,
  INDIA_GATEKEEPER_MESSAGES,
  INDIA_VIP_CARD,
  VISITED_COUNTRIES,
  UnexploredDestination,
} from '../data/passportData';
import { PassportJournalState, BLUEPRINT_LIMITS } from '../lib/firebase';
import { WorldMapVector } from './WorldMapVector';
import {
  ShieldAlert,
  Lock,
  Unlock,
  Sparkles,
  CheckCircle2,
  CalendarHeart,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Tab2WhereNextProps {
  journal: PassportJournalState;
  onUpdateJournal: (patch: Partial<PassportJournalState>) => void;
}

export const Tab2WhereNextIndiaGatekeeper: React.FC<Tab2WhereNextProps> = ({
  journal,
  onUpdateJournal,
}) => {
  const [rejectionIndex, setRejectionIndex] = useState(0);
  const [blockedModal, setBlockedModal] = useState<{
    attemptedCountry: string;
    message: string;
  } | null>(null);

  const handleSelectDestination = (dest: UnexploredDestination) => {
    // Case 1: Clicking INDIA (IND)
    if (dest.isIndia || dest.code === 'IND') {
      if (!journal.indiaUnlocked) {
        // Trigger champagne-gold and terracotta confetti celebration!
        confetti({
          particleCount: 95,
          spread: 85,
          origin: { y: 0.55 },
          colors: ['#C5A059', '#D98A7C', '#E3C98B', '#231F20'],
        });
        onUpdateJournal({
          indiaUnlocked: true,
          birthday26Country:
            journal.birthday26Country || '🇮🇳 India (VIP Royal Tour Hosted by Ganesh)',
        });
        setBlockedModal(null);
      }
      return;
    }

    // Case 2: Trying to click ANY unvisited country before India is unlocked!
    if (!journal.indiaUnlocked) {
      const msg =
        INDIA_GATEKEEPER_MESSAGES[rejectionIndex % INDIA_GATEKEEPER_MESSAGES.length];
      setRejectionIndex((prev) => prev + 1);
      setBlockedModal({
        attemptedCountry: `${dest.flag} ${dest.name}`,
        message: msg,
      });
      return;
    }

    // Case 3: India IS unlocked -> Toggle up to 3 dream destinations
    const currentList = journal.dreamDestinations || [];
    const exists = currentList.includes(dest.code);
    if (exists) {
      onUpdateJournal({
        dreamDestinations: currentList.filter((c) => c !== dest.code),
      });
    } else if (currentList.length < BLUEPRINT_LIMITS.DREAM_DESTINATIONS_MAX_ITEMS) {
      onUpdateJournal({
        dreamDestinations: [...currentList, dest.code],
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Prompt from Ganesh to Xiqui (You) */}
      <div className="bg-white border border-[#C5A059]/35 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432] mb-1.5">
            CHAPTER II · YOUR UNEXPLORED TERRITORIES &amp; NEXT BIRTHDAY HORIZON
          </p>
          <h2
            className="font-serif-luxury text-2xl sm:text-3xl md:text-4xl font-semibold text-[#231F20] leading-tight"
            style={{ textWrap: 'balance' }}
          >
            54 flags conquered by 25. Where should your (Xiqui’s) next stamp—and next birthday—be?
          </h2>
          <p className="text-sm text-[#6E6764] mt-2 leading-relaxed">
            {journal.indiaUnlocked
              ? 'Your India VIP Visa with Ganesh is approved! International airspace is now open for you—select up to 3 additional dream destinations below.'
              : 'Tap any unexplored destination on the world map or destination cards below to request clearance for your Stamp #55.'}
          </p>
        </div>

        {/* Airspace Status Stamp */}
        <div
          className={`px-5 py-4 rounded-2xl border-2 shrink-0 flex items-center gap-3.5 ${
            journal.indiaUnlocked
              ? 'bg-[#FAF3E3] border-[#C5A059] text-[#231F20]'
              : 'bg-[#FDF4F2] border-[#D98A7C] text-[#231F20]'
          }`}
        >
          {journal.indiaUnlocked ? (
            <Unlock className="w-6 h-6 text-[#9A7432] shrink-0" />
          ) : (
            <Lock className="w-6 h-6 text-[#D98A7C] shrink-0" />
          )}
          <div>
            <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#6E6764]">
              GANESH’S VIP AIRSPACE GATEKEEPER
            </p>
            <p className="font-mono-stamp text-xs sm:text-sm font-bold">
              {journal.indiaUnlocked
                ? 'INDIA VIP STAMPED · ALL SKIES OPEN'
                : 'GATEKEEPER ACTIVE · STAMP #55 PENDING'}
            </p>
          </div>
        </div>
      </div>

      {/* Playful Passport-Control Rejection Modal / Alert from Ganesh */}
      <AnimatePresence>
        {blockedModal && !journal.indiaUnlocked && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="bg-[#231F20] text-[#FAF8F5] border-2 border-[#D98A7C] rounded-2xl p-5 sm:p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#D98A7C]/20 border border-[#D98A7C] flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldAlert className="w-5 h-5 text-[#D98A7C]" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-mono-stamp text-xs uppercase tracking-widest text-[#D98A7C]">
                      VISA REQUEST INTERCEPTED BY GANESH · {blockedModal.attemptedCountry}
                    </span>
                  </div>
                  <p className="font-serif-luxury text-xl sm:text-2xl font-medium text-[#FAF8F5] leading-snug">
                    {blockedModal.message}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectDestination(UNEXPLORED_DESTINATIONS[0])
                      }
                      className="px-4 py-2.5 rounded-xl gold-shimmer-button text-[#231F20] text-xs font-semibold shadow-xs hover:opacity-95 transition-opacity cursor-pointer min-h-[42px]"
                    >
                      🇮🇳 Stamp Your INDIA VIP Visa with Ganesh Now
                    </button>
                    <button
                      type="button"
                      onClick={() => setBlockedModal(null)}
                      className="px-3.5 py-2 rounded-xl border border-[#6E6764] text-xs text-[#EAE5DC] hover:bg-white/10 transition-colors min-h-[42px]"
                    >
                      Dismiss Notice
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBlockedModal(null)}
                className="p-2 text-[#EAE5DC] hover:text-white"
                aria-label="Close passport control alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive World Map in "Where Next?" Mode */}
      <WorldMapVector
        mode="whereNext"
        indiaUnlocked={journal.indiaUnlocked}
        dreamDestinations={journal.dreamDestinations}
        onSelectUnexplored={handleSelectDestination}
      />

      {/* Celebratory India VIP Visa Card (Revealed once India is stamped) */}
      <AnimatePresence>
        {journal.indiaUnlocked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="relative bg-white border-2 border-[#C5A059] rounded-2xl p-6 sm:p-8 shadow-md overflow-hidden"
          >
            {/* Official Ink-Stamp Drop Badge */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EAE5DC] pb-6 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432] mb-2">
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <span>STAMP #55 UNLOCKED · OFFICIAL VIP CLEARANCE FROM GANESH</span>
                </div>
                <h3 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#231F20]">
                  {INDIA_VIP_CARD.flag} {INDIA_VIP_CARD.headline}
                </h3>
                <p className="text-sm text-[#6E6764] mt-1">{INDIA_VIP_CARD.subtitle}</p>
              </div>

              {/* Ink Stamp Emblem */}
              <motion.div
                initial={{ scale: 1.7, rotate: -15, opacity: 0 }}
                animate={{ scale: 1, rotate: -6, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                className="self-start md:self-center border-2 border-dashed border-[#9A7432] bg-[#FAF3E3] px-4 py-2.5 rounded-xl text-center shrink-0"
              >
                <p className="font-mono-stamp text-xs font-bold tracking-wider text-[#9A7432]">
                  {INDIA_VIP_CARD.stampTitle}
                </p>
                <p className="font-mono-stamp text-[10px] text-[#231F20] mt-0.5">
                  VISA NO. {INDIA_VIP_CARD.stampNumber} · HOST: GANESH
                </p>
              </motion.div>
            </div>

            {/* 4 Luxury India Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {INDIA_VIP_CARD.highlights.map((item) => (
                <div
                  key={item.title}
                  className="bg-[#FAF8F5] border border-[#C5A059]/30 rounded-xl p-4 sm:p-5"
                >
                  <p className="font-mono-stamp text-[10px] uppercase tracking-widest text-[#D98A7C] mb-1">
                    {item.category}
                  </p>
                  <h4 className="font-serif-luxury text-xl font-semibold text-[#231F20] mb-1.5">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#6E6764] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unexplored Territory Destination Cards Grid */}
      <div className="bg-white border border-[#EAE5DC] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="font-serif-luxury text-2xl font-semibold text-[#231F20]">
              Your Unexplored Territory Dossier, Xiqui
            </h3>
            <p className="text-xs text-[#6E6764] mt-0.5">
              {journal.indiaUnlocked
                ? `Select up to 3 dream destinations to pair with your India VIP stamp (${journal.dreamDestinations.length}/3 selected).`
                : 'Try tapping any destination below—remember that Ganesh’s VIP Passport Control has strict priorities!'}
            </p>
          </div>
          {journal.indiaUnlocked && (
            <span className="font-mono-stamp text-xs text-[#9A7432] font-semibold">
              {journal.dreamDestinations.length} / 3 DREAM STAMPS CHOSEN
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {UNEXPLORED_DESTINATIONS.map((dest) => {
            const isIndia = Boolean(dest.isIndia);
            const isSelected = journal.dreamDestinations.includes(dest.code);

            return (
              <button
                key={dest.code}
                type="button"
                onClick={() => handleSelectDestination(dest)}
                className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                  isIndia
                    ? journal.indiaUnlocked
                      ? 'bg-[#FAF3E3] border-2 border-[#C5A059] shadow-xs'
                      : 'bg-[#FDF4F2] border-2 border-[#D98A7C] hover:shadow-md'
                    : isSelected
                    ? 'bg-[#231F20] text-[#FAF8F5] border-[#231F20] shadow-xs'
                    : 'bg-[#FAF8F5] border-[#EAE5DC] hover:border-[#C5A059]/60 hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{dest.flag}</span>
                      <div>
                        <h4
                          className={`font-serif-luxury text-xl font-semibold ${
                            isSelected && !isIndia ? 'text-[#FAF8F5]' : 'text-[#231F20]'
                          }`}
                        >
                          {dest.name}
                        </h4>
                        <p
                          className={`font-mono-stamp text-[10px] uppercase tracking-widest ${
                            isSelected && !isIndia ? 'text-[#E3C98B]' : 'text-[#9A7432]'
                          }`}
                        >
                          {dest.region} · {dest.code}
                        </p>
                      </div>
                    </div>

                    {isIndia ? (
                      <span className="font-mono-stamp text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg bg-[#231F20] text-[#E3C98B]">
                        {journal.indiaUnlocked ? 'VIP STAMPED' : 'STAMP FIRST'}
                      </span>
                    ) : !journal.indiaUnlocked ? (
                      <Lock className="w-4 h-4 text-[#6E6764] shrink-0" />
                    ) : isSelected ? (
                      <CheckCircle2 className="w-5 h-5 text-[#E3C98B] shrink-0" />
                    ) : null}
                  </div>

                  <p
                    className={`text-xs leading-relaxed ${
                      isSelected && !isIndia ? 'text-[#EAE5DC]' : 'text-[#6E6764]'
                    }`}
                  >
                    {dest.luxuryTeaser}
                  </p>
                </div>

                <div className="pt-2 border-t border-current/10 flex items-center justify-between text-[11px] font-mono-stamp">
                  <span>
                    {isIndia
                      ? journal.indiaUnlocked
                        ? '✓ Official Stamp #55 with Ganesh'
                        : 'Tap to Unlock VIP Visa with Ganesh'
                      : !journal.indiaUnlocked
                      ? 'Requires India Clearance'
                      : isSelected
                      ? '✓ Added to Your Next Chapter'
                      : 'Tap to Add Dream Stamp'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 26th Birthday Wish Selector */}
      <div className="bg-white border-2 border-[#C5A059]/45 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432] mb-2">
          <CalendarHeart className="w-4 h-4 text-[#D98A7C]" />
          <span>YOUR 26TH BIRTHDAY WISH · DECEMBER 10, 2027</span>
        </div>
        <h3 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#231F20] mb-2">
          Where do you (Xiqui) want to wake up on December 10, 2027?
        </h3>
        <p className="text-xs sm:text-sm text-[#6E6764] mb-6">
          Lock in your official 26th birthday wish so I (Ganesh) know exactly what you’re manifesting next!
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block font-mono-stamp text-xs uppercase tracking-wider text-[#6E6764] mb-2">
              YOUR 26TH BIRTHDAY WAKE-UP DESTINATION:
            </label>
            <select
              value={journal.birthday26Country}
              onChange={(e) =>
                onUpdateJournal({
                  birthday26Country: e.target.value.slice(
                    0,
                    BLUEPRINT_LIMITS.BIRTHDAY_COUNTRY_MAX
                  ),
                })
              }
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#EAE5DC] text-sm font-medium text-[#231F20] focus:outline-none focus:border-[#C5A059] min-h-[48px]"
            >
              <option value="">Choose your December 10, 2027 destination...</option>
              <option value="🇮🇳 India (VIP Royal Tour Hosted by Ganesh)">
                🇮🇳 India (VIP Royal Tour Hosted by Ganesh)
              </option>
              {UNEXPLORED_DESTINATIONS.filter((d) => !d.isIndia).map((d) => (
                <option key={d.code} value={`${d.flag} ${d.name}`}>
                  {d.flag} {d.name} (New Stamp)
                </option>
              ))}
              {VISITED_COUNTRIES.map((c) => (
                <option key={c.code} value={`${c.flag} ${c.name} (Return Encore)`}>
                  {c.flag} {c.name} (Return Encore)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono-stamp text-xs uppercase tracking-wider text-[#6E6764] mb-2">
              YOUR BIRTHDAY WISH &amp; VIP ITINERARY NOTE FOR GANESH:
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.NOTE_MAX}
              value={journal.birthday26Note}
              onChange={(e) =>
                onUpdateJournal({
                  birthday26Note: e.target.value.slice(0, BLUEPRINT_LIMITS.NOTE_MAX),
                })
              }
              placeholder="Champagne breakfast view, jewelry shopping stop, or who’s invited..."
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#EAE5DC] text-sm text-[#231F20] placeholder:text-[#6E6764]/70 focus:outline-none focus:border-[#C5A059] min-h-[48px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
