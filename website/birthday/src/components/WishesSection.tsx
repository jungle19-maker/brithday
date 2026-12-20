import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Copy,
  FlipHorizontal,
  Heart,
  MailOpen,
  Sparkles,
  Ticket,
  Wand2,
} from 'lucide-react';
import { WISH_FLIP_DECK } from '../data/celebrationData';
import { TiltCard3D } from './shared/TiltCard3D';
import { MaskRevealText, SparkleStarButton } from './shared/AnimatedTypography';
import { burstAtScreenPoint, launchSurpriseExplosion } from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

type WishTone = 'heartfelt' | 'adventure' | 'funny' | 'poetic';

const GENERATED_WISHES: Record<WishTone, string[]> = {
  heartfelt: [
    'Happy 3 January, Swapnil! May your life always overflow with loyal friends, quiet peace, and unforgettable victories.',
    'Wishing you a radiant year ahead where every dream you worked hard for blossoms right on time!',
  ],
  adventure: [
    'Pack your bags for an epic 3 January year — more mountain roads, wild river rapids, and golden sunset horizons await!',
    'Here is to chasing fearless adventures, turning detours into memories, and making every mile count!',
  ],
  funny: [
    'Happy 3 January! Officially one year wiser, cooler, and still refusing to pay full price for birthday cake calories!',
    'May your battery stay at 100%, your rides stay pothole-free, and your celebrations stay legendary!',
  ],
  poetic: [
    'On 3 January the stars align bright, painting your skies with wonder and light. Walk bold, dream deep, shine forever true!',
    'Like lanterns rising in midnight air, may joy follow every step you dare.',
  ],
};

export const WishesSection: React.FC = () => {
  // Interactive 3D Envelope
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  // Animated Birthday Ticket
  const [ticketValidated, setTicketValidated] = useState(false);

  // Wish Generator
  const [tone, setTone] = useState<WishTone>('heartfelt');
  const [wishIndex, setWishIndex] = useState(0);
  const [wishText, setWishText] = useState(GENERATED_WISHES.heartfelt[0]);
  const [copied, setCopied] = useState(false);

  // Flip deck
  const [flippedWishes, setFlippedWishes] = useState<Record<string, boolean>>({});

  const toggleEnvelope = (e: React.MouseEvent) => {
    const next = !envelopeOpen;
    setEnvelopeOpen(next);
    if (next) {
      soundEngine.playUnwrap();
      burstAtScreenPoint(e.clientX, e.clientY);
    } else {
      soundEngine.playSparkle(0);
    }
  };

  const handleValidateTicket = (e: React.MouseEvent) => {
    setTicketValidated(true);
    soundEngine.playUnwrap();
    burstAtScreenPoint(e.clientX, e.clientY);
  };

  const handleGenerateWish = (e: React.MouseEvent) => {
    const pool = GENERATED_WISHES[tone];
    const nextIdx = (wishIndex + 1) % pool.length;
    setWishIndex(nextIdx);
    setWishText(pool[nextIdx]);
    setCopied(false);
    soundEngine.playSparkle(2);
    burstAtScreenPoint(e.clientX, e.clientY);
  };

  const handleCopyWish = () => {
    navigator.clipboard?.writeText(wishText).catch(() => {});
    setCopied(true);
    soundEngine.playSparkle(3);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="wishes"
      className="relative overflow-hidden bg-[linear-gradient(155deg,#f5e8ff_0%,#ffe4f3_45%,#e0e7ff_100%)] py-20 sm:py-28 text-slate-900"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-8 h-80 w-80 rounded-full bg-fuchsia-300/35 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-8 h-80 w-80 rounded-full bg-indigo-300/35 blur-[100px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold text-purple-700 shadow border border-purple-200">
            <Heart className="h-4 w-4 text-pink-500 fill-current" />
            <span>Section B • Birthday Wishes & 3 January Keepsakes</span>
            <SparkleStarButton size={22} color="#a855f7" pitch={2} />
          </div>

          <MaskRevealText>
            <h2 className="mt-4 font-pacifico text-4xl sm:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500">
              Birthday Wishes
            </h2>
          </MaskRevealText>
          <p className="mt-3 font-poppins text-sm sm:text-base text-slate-700">
            Open the wax-sealed 3D birthday envelope, validate your holographic 3 January VIP ticket, generate custom wishes, and flip wish cards!
          </p>
        </div>

        {/* Row 1: 3D Envelope + Holographic 3 January Ticket */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* 1. Interactive 3D Birthday Envelope (6 cols) */}
          <div className="lg:col-span-6 glass-light rounded-[2rem] p-6 sm:p-8 shadow-2xl border border-white flex flex-col items-center justify-between">
            <div className="text-center">
              <span className="font-fredoka text-xs uppercase tracking-widest text-pink-600">
                Interactive 3D Envelope
              </span>
              <h3 className="mt-1 font-playfair text-2xl sm:text-3xl font-bold text-slate-900">
                Sealed With Love for 3 January
              </h3>
            </div>

            <div className="relative my-8 w-full max-w-sm perspective-1200">
              {/* Sliding Letter Card inside envelope */}
              <AnimatePresence>
                {envelopeOpen && (
                  <motion.div
                    initial={{ y: 40, opacity: 0, scale: 0.92 }}
                    animate={{ y: -26, opacity: 1, scale: 1 }}
                    exit={{ y: 35, opacity: 0, scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 210, damping: 18 }}
                    className="relative z-20 mx-auto mb-3 rounded-2xl bg-white p-5 shadow-2xl border-2 border-amber-300 text-center"
                  >
                    <p className="font-vibes text-3xl text-pink-600">Dear Swapnil,</p>
                    <p className="mt-2 font-dancing text-xl sm:text-2xl text-purple-950 leading-snug">
                      “On this radiant 3 January, may every smile you share come back multiplied in joy, wonder, and lifelong triumphs!”
                    </p>
                    <span className="mt-2 inline-block font-fredoka text-xs text-amber-600">
                      — Signed with Birthday Magic ✨
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Envelope Body */}
              <div
                onClick={toggleEnvelope}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setEnvelopeOpen((v) => !v);
                  }
                }}
                aria-label={envelopeOpen ? 'Close birthday envelope' : 'Open birthday envelope'}
                className="relative mx-auto h-48 w-full cursor-pointer overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600 shadow-[0_22px_50px_rgba(236,72,153,0.35)] border-2 border-white/70 flex flex-col items-center justify-center text-white select-none"
              >
                {/* Top 3D Envelope Flap */}
                <motion.div
                  animate={{ rotateX: envelopeOpen ? 165 : 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                  className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-pink-400 to-rose-600 clip-envelope-flap shadow-lg border-b-2 border-white/40 flex items-end justify-center pb-2"
                />

                {/* Wax Seal Stamp */}
                <motion.div
                  animate={{ scale: envelopeOpen ? 0.85 : 1, y: envelopeOpen ? 18 : 0 }}
                  className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 text-purple-950 font-baloo font-extrabold text-sm shadow-xl border-2 border-amber-100"
                >
                  3 JAN
                </motion.div>

                <p className="mt-3 font-fredoka text-xs tracking-wider uppercase text-pink-100">
                  {envelopeOpen ? 'Tap Envelope to Seal' : 'Tap Wax Seal to Open Letter'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleEnvelope}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-2.5 text-xs sm:text-sm font-fredoka font-semibold text-white shadow-lg hover:scale-105 transition"
            >
              <MailOpen className="h-4 w-4" />
              <span>{envelopeOpen ? 'Close Envelope' : 'Open Birthday Envelope'}</span>
            </button>
          </div>

          {/* 2. Animated Holographic 3 January Birthday Ticket (6 cols) */}
          <div className="lg:col-span-6 glass-light rounded-[2rem] p-6 sm:p-8 shadow-2xl border border-white flex flex-col items-center justify-between">
            <div className="text-center">
              <span className="font-fredoka text-xs uppercase tracking-widest text-indigo-600">
                Animated Holographic Pass
              </span>
              <h3 className="mt-1 font-playfair text-2xl sm:text-3xl font-bold text-slate-900">
                3 January VIP Celebration Ticket
              </h3>
            </div>

            <TiltCard3D intensity={14} className="my-8 w-full max-w-md">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#2e1065] via-[#831843] to-[#be123c] p-5 sm:p-6 text-white shadow-[0_24px_60px_rgba(109,40,217,0.38)] border-2 border-amber-300/70">
                {/* Side ticket notches */}
                <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#f8ecff]" />
                <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[#eef0ff]" />

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/20 px-2.5 py-0.5 text-[10px] font-fredoka uppercase tracking-widest text-amber-200 border border-amber-300/40">
                      <Ticket className="h-3 w-3" />
                      ADMIT ONE • VIP
                    </span>
                    <h4 className="mt-2 font-pacifico text-2xl sm:text-3xl text-amber-200">
                      Swapnil Yadav
                    </h4>
                  </div>
                  <div className="text-right">
                    <p className="font-baloo text-2xl font-extrabold text-white leading-none">
                      03 JAN
                    </p>
                    <p className="font-fredoka text-[11px] text-pink-200">SPECIAL EDITION</p>
                  </div>
                </div>

                {/* Perforated dashed line */}
                <div className="my-4 border-t-2 border-dashed border-amber-200/40" />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-poppins text-xs text-pink-100">
                      UNLIMITED CAKE, JOY &amp; ADVENTURE
                    </p>
                    <p className="font-dancing text-lg text-amber-200">
                      Gate 03 • Celebration Hall
                    </p>
                  </div>
                  <motion.div
                    animate={ticketValidated ? { scale: [1, 1.15, 1], rotate: [-4, 0] } : undefined}
                    className={`rounded-xl px-3 py-1.5 font-baloo text-xs font-extrabold tracking-wider ${
                      ticketValidated
                        ? 'bg-emerald-400 text-slate-950 shadow-lg'
                        : 'bg-white/15 text-amber-200 border border-white/25'
                    }`}
                  >
                    {ticketValidated ? 'VALIDATED ✓' : 'READY TO SCAN'}
                  </motion.div>
                </div>
              </div>
            </TiltCard3D>

            <button
              type="button"
              onClick={handleValidateTicket}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600 px-6 py-2.5 text-xs sm:text-sm font-fredoka font-semibold text-white shadow-lg hover:scale-105 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>{ticketValidated ? 'Ticket Validated — Celebrate!' : 'Validate 3 Jan Ticket'}</span>
            </button>
          </div>
        </div>

        {/* Row 2: Interactive Birthday Wish Generator */}
        <div className="mt-10 glass-light rounded-[2rem] p-6 sm:p-8 shadow-2xl border border-white max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 font-fredoka text-xs uppercase tracking-widest text-rose-600">
            <Wand2 className="h-4 w-4" />
            <span>Interactive Birthday Wish Generator</span>
          </div>
          <h3 className="mt-1 font-pacifico text-3xl text-slate-900">
            Craft a 3 January Birthday Wish
          </h3>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {(
              [
                { id: 'heartfelt', label: 'Heartfelt' },
                { id: 'adventure', label: 'Adventure' },
                { id: 'funny', label: 'Funny & Epic' },
                { id: 'poetic', label: 'Poetic' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTone(opt.id);
                  setWishText(GENERATED_WISHES[opt.id][0]);
                  setCopied(false);
                  soundEngine.playSparkle(1);
                }}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold transition ${
                  tone === opt.id
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow'
                    : 'bg-white text-slate-700 hover:bg-pink-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <motion.div
            key={wishText}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 rounded-2xl bg-white/90 p-5 sm:p-6 shadow-inner border border-pink-100"
          >
            <p className="font-dancing text-2xl sm:text-3xl text-purple-950 leading-relaxed">
              “{wishText}”
            </p>
          </motion.div>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleGenerateWish}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 px-6 py-2.5 text-xs sm:text-sm font-baloo font-bold text-white shadow-lg hover:scale-105 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>Generate New Wish</span>
            </button>
            <button
              type="button"
              onClick={handleCopyWish}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs sm:text-sm font-fredoka font-semibold text-purple-900 shadow hover:bg-purple-50 transition"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Copied!' : 'Copy Wish'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playUnwrap();
                launchSurpriseExplosion();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-5 py-2.5 text-xs sm:text-sm font-fredoka font-semibold text-purple-900 hover:bg-purple-200 transition"
            >
              <span>Send With Confetti 🎉</span>
            </button>
          </div>
        </div>

        {/* Row 3: Colorful Spinning / Flipping Wish Message Cards */}
        <div className="mt-14">
          <div className="text-center mb-7">
            <span className="font-fredoka text-xs uppercase tracking-widest text-purple-700">
              Tap Any Message Card to Spin &amp; Flip in 3D
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WISH_FLIP_DECK.map((item) => {
              const isFlipped = Boolean(flippedWishes[item.id]);
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setFlippedWishes((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                    soundEngine.playSparkle(isFlipped ? 0 : 2);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFlippedWishes((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                    }
                  }}
                  className="perspective-1200 cursor-pointer"
                >
                  <TiltCard3D intensity={10} glare={false}>
                    <div
                      style={{
                        transformStyle: 'preserve-3d',
                        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                        transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                      className="relative h-64 w-full rounded-3xl"
                    >
                      <div
                        className={`backface-hidden absolute inset-0 flex flex-col items-center justify-between rounded-3xl bg-gradient-to-br ${item.gradient} p-6 text-center text-white shadow-xl border-2 border-white/60`}
                      >
                        <span className="text-4xl">{item.emoji}</span>
                        <div>
                          <p className="font-fredoka text-xs uppercase tracking-widest text-white/80">
                            {item.role}
                          </p>
                          <h4 className="mt-1 font-pacifico text-2xl">{item.from}</h4>
                          <p className="mt-2 font-dancing text-xl text-white/95">
                            “{item.frontQuote}”
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-fredoka">
                          <FlipHorizontal className="h-3.5 w-3.5" />
                          <span>Tap to Flip</span>
                        </span>
                      </div>

                      <div
                        style={{ transform: 'rotateY(180deg)' }}
                        className="backface-hidden absolute inset-0 flex flex-col items-center justify-between rounded-3xl bg-white p-6 text-center text-slate-900 shadow-xl border-2 border-pink-200"
                      >
                        <span className="font-fredoka text-xs uppercase tracking-widest text-pink-600">
                          From {item.from}
                        </span>
                        <p className="font-dancing text-2xl leading-snug text-purple-900">
                          “{item.backMessage}”
                        </p>
                        <span className="inline-flex items-center gap-1 text-xs font-fredoka text-slate-500">
                          <FlipHorizontal className="h-3.5 w-3.5" />
                          <span>Tap to Flip Back</span>
                        </span>
                      </div>
                    </div>
                  </TiltCard3D>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
