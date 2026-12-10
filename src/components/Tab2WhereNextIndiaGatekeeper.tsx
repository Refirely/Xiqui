import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  UNEXPLORED_DESTINATIONS,
  INDIA_GATEKEEPER_MESSAGES,
  INDIA_VIP_CARD,
  VISITED_COUNTRIES,
  UnexploredDestination,
} from '../data/passportData';
import { PassportJournalState, BLUEPRINT_LIMITS } from '../lib/firebase';
import { playCuteCatMeow } from '../lib/catAudioAndPdf';
import { WorldMapVector } from './WorldMapVector';
import { GoldenCatCompanion } from './GoldenCatCompanion';
import { CountryFlag } from './CountryFlag';
import {
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  CalendarHeart,
  X,
  Send,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Tab2WhereNextProps {
  journal: PassportJournalState;
  onUpdateJournal: (patch: Partial<PassportJournalState>) => void;
  onOpenFinalDispatch: () => void;
}

export const Tab2WhereNextIndiaGatekeeper: React.FC<Tab2WhereNextProps> = ({
  journal,
  onUpdateJournal,
  onOpenFinalDispatch,
}) => {
  const [rejectionIndex, setRejectionIndex] = useState(0);
  const [blockedModal, setBlockedModal] = useState<{
    attemptedCountry: string;
    message: string;
  } | null>(null);
  const [wishValidationAlert, setWishValidationAlert] = useState<string | null>(null);
  const blockedBannerRef = useRef<HTMLDivElement | null>(null);
  const indiaVipCardRef = useRef<HTMLDivElement | null>(null);

  const handleSelectDestination = (dest: UnexploredDestination) => {
    // Case 1: Clicking INDIA (IND)
    if (dest.isIndia || dest.code === 'IND') {
      if (!journal.indiaUnlocked) {
        playCuteCatMeow(1.12);
        confetti({
          particleCount: 100,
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
        setTimeout(() => {
          indiaVipCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 140);
      }
      return;
    }

    // Case 2: Trying to click ANY unvisited country before India is selected!
    if (!journal.indiaUnlocked) {
      playCuteCatMeow(0.88);
      const msg =
        INDIA_GATEKEEPER_MESSAGES[rejectionIndex % INDIA_GATEKEEPER_MESSAGES.length];
      setRejectionIndex((prev) => prev + 1);
      setBlockedModal({
        attemptedCountry: `${dest.flag} ${dest.name}`,
        message: msg,
      });
      setTimeout(() => {
        blockedBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 90);
      return;
    }

    // Case 3: India IS unlocked -> Toggle up to 5 dream destinations
    const currentList = journal.dreamDestinations || [];
    const exists = currentList.includes(dest.code);
    if (exists) {
      onUpdateJournal({
        dreamDestinations: currentList.filter((c) => c !== dest.code),
      });
    } else if (currentList.length < BLUEPRINT_LIMITS.DREAM_DESTINATIONS_MAX_ITEMS) {
      playCuteCatMeow(1.05);
      onUpdateJournal({
        dreamDestinations: [...currentList, dest.code],
      });
    }
  };

  const handleValidateAndSendToGanesh = () => {
    if (!journal.indiaUnlocked) {
      playCuteCatMeow(1.15);
      setWishValidationAlert(
        '🐱 Meow! Before sending your passport to Ganesh, tap your next destination on the map or cards above to unlock your Stamp #55 (hint: Ganesh is waiting to host you in India!)!'
      );
      return;
    }

    if (!journal.birthday26Country.trim()) {
      playCuteCatMeow(1.15);
      setWishValidationAlert(
        '🐾 Paws right there, Xiqui! Please select where you want to wake up on your 26th birthday (December 10, 2027) in the selector below!'
      );
      return;
    }

    if (!journal.birthday26Note.trim()) {
      playCuteCatMeow(1.15);
      setWishValidationAlert(
        '🥂 No skipping allowed, Xiqui! "YOUR BIRTHDAY WISH & VIP ITINERARY NOTE FOR GANESH" is mandatory—write your birthday wish in the box above before sending your answers to Ganesh!'
      );
      return;
    }

    setWishValidationAlert(null);
    onOpenFinalDispatch();
  };

  return (
    <div className="space-y-8">
      {/* Header Prompt from Ganesh to Xiqui (You) — Chapter III */}
      <div className="bg-white border border-[#C5A059]/35 rounded-2xl p-5 sm:p-8 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432] mb-1.5">
            CHAPTER III · YOUR UNEXPLORED TERRITORIES &amp; NEXT BIRTHDAY HORIZON
          </p>
          <h2
            className="font-serif-luxury text-2xl sm:text-3xl md:text-4xl font-semibold text-[#231F20] leading-tight"
            style={{ textWrap: 'balance' }}
          >
            54 flags conquered by 25. Where should your (Xiqui’s) next stamp—and next birthday—be?
          </h2>
          <p className="text-sm text-[#6E6764] mt-2 leading-relaxed">
            {journal.indiaUnlocked
              ? 'Your India VIP Visa with Ganesh is approved! International airspace is now open for you—select up to 5 additional dream destinations below.'
              : 'Tap any unexplored destination on the world map or destination cards below to choose where you want to travel next!'}
          </p>
        </div>

        <div className="shrink-0">
          <GoldenCatCompanion
            mode="meow"
            caption={
              journal.indiaUnlocked
                ? `Pick up to 5 dream stamps (${journal.dreamDestinations.length}/5)!`
                : 'Pick any country below for Stamp #55!'
            }
            compact
          />
        </div>
      </div>

      {/* Playful Passport-Control Rejection Modal / Alert from Ganesh */}
      <div ref={blockedBannerRef} className="scroll-mt-24">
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
                        onClick={() => setBlockedModal(null)}
                        className="px-4 py-2.5 rounded-xl gold-shimmer-button text-[#231F20] text-xs font-semibold shadow-xs hover:opacity-95 transition-opacity cursor-pointer min-h-[42px]"
                      >
                        Got It! Let Me Find That Country Below
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setBlockedModal(null)}
                  className="p-2 text-[#EAE5DC] hover:text-white cursor-pointer"
                  aria-label="Close passport control alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Interactive World Map in "Where Next?" Mode (Stealth: India looks like all other unexplored countries until clicked!) */}
      <WorldMapVector
        mode="whereNext"
        indiaUnlocked={journal.indiaUnlocked}
        dreamDestinations={journal.dreamDestinations}
        onSelectUnexplored={handleSelectDestination}
      />

      {/* Celebratory India VIP Visa Card (Revealed ONLY after she selects India!) */}
      <div ref={indiaVipCardRef} className="scroll-mt-24">
        <AnimatePresence>
          {journal.indiaUnlocked && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="relative bg-white border-2 border-[#C5A059] rounded-2xl p-5 sm:p-8 shadow-md overflow-hidden"
            >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EAE5DC] pb-6 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432] mb-2">
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <span>STAMP #55 UNLOCKED · OFFICIAL VIP CLEARANCE FROM GANESH</span>
                </div>
                <h3 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#231F20] flex items-center gap-3">
                  <CountryFlag flag={INDIA_VIP_CARD.flag} name="India" size="xl" />
                  <span>{INDIA_VIP_CARD.headline}</span>
                </h3>
                <p className="text-sm text-[#6E6764] mt-1">{INDIA_VIP_CARD.subtitle}</p>
              </div>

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
      </div>

      {/* Unexplored Territory Destination Cards Grid (Stealth: India is NOT highlighted before selection!) */}
      <div className="bg-white border border-[#EAE5DC] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="font-serif-luxury text-2xl font-semibold text-[#231F20]">
              Your Unexplored Territory Dossier, Xiqui
            </h3>
            <p className="text-xs text-[#6E6764] mt-0.5">
              {journal.indiaUnlocked
                ? `Select up to 5 dream destinations to pair with your India VIP stamp (${journal.dreamDestinations.length}/5 selected).`
                : 'Choose any destination below that excites you most for your next adventure from Shanghai!'}
            </p>
          </div>
          {journal.indiaUnlocked && (
            <span className="font-mono-stamp text-xs text-[#9A7432] font-semibold">
              {journal.dreamDestinations.length} / 5 DREAM STAMPS CHOSEN
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {UNEXPLORED_DESTINATIONS.map((dest) => {
            const isIndia = Boolean(dest.isIndia);
            const isSelected = journal.dreamDestinations.includes(dest.code);

            // Before India is unlocked, style EVERY country identically so there is zero spoiler!
            const cardClasses =
              isIndia && journal.indiaUnlocked
                ? 'bg-[#FAF3E3] border-2 border-[#C5A059] shadow-xs'
                : isSelected
                ? 'bg-[#231F20] text-[#FAF8F5] border-[#231F20] shadow-xs'
                : 'bg-[#FAF8F5] border-[#EAE5DC] hover:border-[#C5A059]/60 hover:bg-white';

            return (
              <button
                key={dest.code}
                type="button"
                onClick={() => handleSelectDestination(dest)}
                className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between gap-3 cursor-pointer ${cardClasses}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <CountryFlag flag={dest.flag} name={dest.name} size="lg" />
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

                    {isIndia && journal.indiaUnlocked ? (
                      <span className="font-mono-stamp text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg bg-[#231F20] text-[#E3C98B]">
                        VIP STAMPED
                      </span>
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
                    {isIndia && journal.indiaUnlocked
                      ? '✓ Official Stamp #55 with Ganesh'
                      : isSelected
                      ? '✓ Added to Your Top 5 Next Stamps'
                      : 'Tap to Select Destination'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mandatory 26th Birthday Wish Selector & Note */}
      <div className="bg-white border-2 border-[#C5A059] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <div className="flex items-center gap-2 font-mono-stamp text-xs uppercase tracking-widest text-[#9A7432] mb-2">
            <CalendarHeart className="w-4 h-4 text-[#D98A7C]" />
            <span>YOUR 26TH BIRTHDAY WISH · DECEMBER 10, 2027 (MANDATORY *)</span>
          </div>
          <h3 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#231F20] mb-1">
            Where do you (Xiqui) want to wake up on December 10, 2027?
          </h3>
          <p className="text-xs sm:text-sm text-[#6E6764]">
            Both your 26th birthday wake-up destination and your personal birthday wish note for Ganesh are required before sending your completed passport!
          </p>
        </div>

        {/* Friendly Validation Alert if Mandatory Birthday Wish Note is Empty */}
        <AnimatePresence>
          {wishValidationAlert && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="bg-[#FDF4F2] border-2 border-[#D98A7C] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5"
            >
              <AlertCircle className="w-5 h-5 text-[#5C1624] shrink-0 mt-0.5" />
              <p className="font-serif-luxury text-lg sm:text-xl font-semibold text-[#231F20] leading-snug">
                {wishValidationAlert}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block font-mono-stamp text-xs uppercase tracking-wider text-[#231F20] font-semibold mb-2">
              1. YOUR 26TH BIRTHDAY WAKE-UP DESTINATION (REQUIRED *):
            </label>
            <select
              value={journal.birthday26Country}
              onChange={(e) => {
                if (wishValidationAlert) setWishValidationAlert(null);
                onUpdateJournal({
                  birthday26Country: e.target.value.slice(
                    0,
                    BLUEPRINT_LIMITS.BIRTHDAY_COUNTRY_MAX
                  ),
                });
              }}
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border-2 border-[#EAE5DC] text-sm font-medium text-[#231F20] focus:outline-none focus:border-[#C5A059] min-h-[48px]"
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
            <label className="block font-mono-stamp text-xs uppercase tracking-wider text-[#231F20] font-semibold mb-2">
              2. YOUR BIRTHDAY WISH &amp; VIP ITINERARY NOTE FOR GANESH (REQUIRED *):
            </label>
            <input
              type="text"
              maxLength={BLUEPRINT_LIMITS.NOTE_MAX}
              value={journal.birthday26Note}
              onChange={(e) => {
                if (wishValidationAlert) setWishValidationAlert(null);
                onUpdateJournal({
                  birthday26Note: e.target.value.slice(0, BLUEPRINT_LIMITS.NOTE_MAX),
                });
              }}
              placeholder="Write your mandatory birthday wish & itinerary note for Ganesh..."
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border-2 border-[#EAE5DC] text-sm text-[#231F20] placeholder:text-[#6E6764]/70 focus:outline-none focus:border-[#C5A059] min-h-[48px]"
            />
          </div>
        </div>

        {/* 3. Personal Message / Thank You Note for Ganesh */}
        <div className="pt-2 border-t border-[#EAE5DC]">
          <label className="block font-mono-stamp text-xs uppercase tracking-wider text-[#231F20] font-semibold mb-1.5">
            3. YOUR PERSONAL MESSAGE / THANK YOU NOTE FOR GANESH:
          </label>
          <p className="text-xs text-[#6E6764] mb-2.5">
            Leave a personal birthday thank-you message or note for Ganesh—it will be included directly in your PDF Passport Dossier and copied answers!
          </p>
          <textarea
            rows={3}
            maxLength={BLUEPRINT_LIMITS.NOTE_MAX}
            value={journal.thankYouMessageForGanesh || ''}
            onChange={(e) => {
              onUpdateJournal({
                thankYouMessageForGanesh: e.target.value.slice(0, BLUEPRINT_LIMITS.NOTE_MAX),
              });
            }}
            placeholder="Write your personal message or thank you note for Ganesh here..."
            className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border-2 border-[#EAE5DC] text-sm text-[#231F20] placeholder:text-[#6E6764]/70 focus:outline-none focus:border-[#C5A059]"
          />
        </div>

        {/* Highlighted Final "Send Answers to Ganesh" CTA Bar */}
        <div className="pt-4 border-t border-[#EAE5DC] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-serif-luxury text-xl font-semibold text-[#231F20]">
              Ready to seal your 25th Birthday Passport for Ganesh?
            </p>
            <p className="text-xs text-[#6E6764]">
              Click the golden button to generate your official PDF Passport Dossier &amp; copy your answers for Ganesh!
            </p>
          </div>

          <button
            type="button"
            onClick={handleValidateAndSendToGanesh}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl gold-shimmer-button text-[#231F20] font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer border border-[#8C6625]/40"
          >
            <Send className="w-4 h-4 text-[#231F20]" />
            <span>Send Answers to Ganesh</span>
          </button>
        </div>
      </div>
    </div>
  );
};
