import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, type MotionStyle } from 'framer-motion';
import { Crown, Gift, Hand, PartyPopper, RotateCcw, Sparkles, X, Play } from 'lucide-react';
import { GIFT_BOXES, type GiftBoxItem } from '../data/celebrationData';
import { TiltCard3D } from './shared/TiltCard3D';
import { BlurUpImage } from './shared/BlurUpImage';
import { MaskRevealText } from './shared/AnimatedTypography';
import {
  burstAtScreenPoint,
  launchFireworksSalvo,
  launchSurpriseExplosion,
} from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

function getPatternStyle(pattern: GiftBoxItem['pattern']): MotionStyle {
  switch (pattern) {
    case 'dots':
      return {
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.28) 18%, transparent 19%)',
        backgroundSize: '20px 20px',
      };
    case 'stripes':
      return {
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(255,255,255,0.16) 0 10px, transparent 10px 22px)',
      };
    case 'stars':
      return {
        backgroundImage:
          'radial-gradient(circle, rgba(254,240,138,0.45) 2px, transparent 3px)',
        backgroundSize: '24px 24px',
      };
    case 'floral':
      return {
        backgroundImage:
          'radial-gradient(circle at 10px 10px, rgba(255,255,255,0.25) 4px, transparent 5px)',
        backgroundSize: '26px 26px',
      };
    case 'holo':
      return {
        backgroundImage:
          'linear-gradient(125deg, rgba(255,255,255,0.28) 0%, transparent 40%, rgba(255,255,255,0.24) 70%, transparent 100%)',
      };
    default:
      return {
        backgroundImage:
          'linear-gradient(90deg, rgba(255,255,255,0.08) 50%, transparent 50%)',
        backgroundSize: '18px 18px',
      };
  }
}

export const GiftBoxesSection: React.FC = () => {
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [activeGift, setActiveGift] = useState<GiftBoxItem | null>(null);
  const [voucherHoldPct, setVoucherHoldPct] = useState(0);
  const [voucherClaimed, setVoucherClaimed] = useState(false);
  const holdTimer = useRef<number | null>(null);

  // Drag a Ribbon to Unwrap Featured 3 January Box
  const [ribbonDragPct, setRibbonDragPct] = useState(0);
  const [ribbonUnwrapped, setRibbonUnwrapped] = useState(false);
  const ribbonTrackRef = useRef<HTMLDivElement>(null);
  const draggingRibbon = useRef(false);

  const updateRibbonFromPointer = (clientX: number) => {
    if (!ribbonTrackRef.current || ribbonUnwrapped) return;
    const rect = ribbonTrackRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setRibbonDragPct(Math.round(pct));
    if (pct >= 84) {
      draggingRibbon.current = false;
      setRibbonDragPct(100);
      setRibbonUnwrapped(true);
      soundEngine.playUnwrap();
      launchFireworksSalvo();
      launchSurpriseExplosion();
    }
  };

  const handleOpenGift = (gift: GiftBoxItem, e: React.MouseEvent<HTMLDivElement>) => {
    soundEngine.playUnwrap();
    burstAtScreenPoint(e.clientX, e.clientY);
    if (gift.animStyle === 'fireworks-chest' || gift.animStyle === 'spin-burst') {
      launchFireworksSalvo();
    } else {
      launchSurpriseExplosion();
    }
    setOpenedIds((prev) => (prev.includes(gift.id) ? prev : [...prev, gift.id]));
    setActiveGift(gift);
  };

  const handleRewrapAll = () => {
    setOpenedIds([]);
    setActiveGift(null);
    setVoucherClaimed(false);
    setVoucherHoldPct(0);
    soundEngine.playSparkle(1);
  };

  const startHoldVoucher = () => {
    if (voucherClaimed) return;
    if (holdTimer.current) clearInterval(holdTimer.current);
    holdTimer.current = window.setInterval(() => {
      setVoucherHoldPct((prev) => {
        if (prev + 8 >= 100) {
          if (holdTimer.current) clearInterval(holdTimer.current);
          setVoucherClaimed(true);
          soundEngine.playUnwrap();
          launchSurpriseExplosion();
          return 100;
        }
        return prev + 8;
      });
    }, 55);
  };

  const stopHoldVoucher = () => {
    if (holdTimer.current) clearInterval(holdTimer.current);
    if (!voucherClaimed) setVoucherHoldPct(0);
  };

  return (
    <section
      id="gifts"
      className="relative overflow-hidden bg-[linear-gradient(150deg,#083344_0%,#1e1b4b_52%,#4a044e_100%)] py-20 sm:py-28 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 top-12 h-96 w-96 rounded-full bg-cyan-400/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-10 bottom-10 h-96 w-96 rounded-full bg-pink-500/25 blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold text-cyan-200 border border-white/20">
            <Gift className="h-4 w-4 text-pink-400" />
            <span>
              Surprise Gift Boutique ({openedIds.length}/{GIFT_BOXES.length} Unwrapped)
            </span>
          </div>

          <MaskRevealText>
            <h2 className="mt-4 font-pacifico text-4xl sm:text-6xl rainbow-text">
              Section C • Gift Wonderland
            </h2>
          </MaskRevealText>
          <p className="mt-3 font-poppins text-sm sm:text-base text-cyan-100/85">
            Drag the satin ribbon across our featured 3 January box to untie it, or tap any of the 6 wrapped gift boxes below!
          </p>

          {(openedIds.length > 0 || ribbonUnwrapped) && (
            <button
              type="button"
              onClick={() => {
                handleRewrapAll();
                setRibbonUnwrapped(false);
                setRibbonDragPct(0);
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2 text-xs sm:text-sm font-fredoka hover:bg-white/25 transition border border-white/20"
            >
              <RotateCcw className="h-4 w-4 text-amber-300" />
              <span>Re-wrap All Gifts</span>
            </button>
          )}
        </div>

        {/* Interactive Drag-a-Ribbon to Unwrap Featured 3 January Box */}
        <div className="mt-10 mx-auto max-w-3xl rounded-[2rem] glass-premium p-6 sm:p-8 text-center border-2 border-amber-300/50 shadow-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-fredoka text-amber-200 mb-3">
            <Hand className="h-3.5 w-3.5" />
            <span>Drag-a-Ribbon Interactive Unwrap</span>
          </div>

          {!ribbonUnwrapped ? (
            <>
              <h3 className="font-pacifico text-2xl sm:text-3xl text-amber-200">
                3 January Grand Mystery Box
              </h3>
              <p className="mt-1 font-poppins text-xs sm:text-sm text-cyan-100/80">
                Slide the golden ribbon bow all the way right to untie and reveal what is inside!
              </p>

              <div
                ref={ribbonTrackRef}
                onPointerMove={(e) => {
                  if (draggingRibbon.current) updateRibbonFromPointer(e.clientX);
                }}
                onPointerUp={() => {
                  draggingRibbon.current = false;
                  if (!ribbonUnwrapped) setRibbonDragPct(0);
                }}
                style={{ touchAction: 'none' }}
                className="relative mx-auto mt-6 h-14 max-w-md rounded-full bg-slate-950/65 p-1.5 border border-amber-300/40 flex items-center select-none overflow-hidden"
              >
                <div
                  style={{ width: `${ribbonDragPct}%` }}
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-pink-500 via-amber-400 to-yellow-300 opacity-75 transition-all duration-75"
                />
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Drag ribbon to unwrap 3 January gift"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={ribbonDragPct}
                  onPointerDown={(e) => {
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                    draggingRibbon.current = true;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setRibbonDragPct(100);
                      setRibbonUnwrapped(true);
                      soundEngine.playUnwrap();
                      launchFireworksSalvo();
                    }
                  }}
                  style={{ left: `calc(${Math.min(82, ribbonDragPct)}% + 4px)` }}
                  className="relative z-10 flex h-11 px-4 items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 font-baloo text-xs sm:text-sm font-extrabold text-slate-950 shadow-xl cursor-grab active:cursor-grabbing"
                >
                  <span>🎀 Pull Ribbon</span>
                </div>
                <span className="ml-auto pr-4 text-xs font-fredoka text-amber-100/75">
                  {ribbonDragPct}%
                </span>
              </div>
            </>
          ) : (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col sm:flex-row items-center gap-6 text-left"
            >
              <div className="h-44 w-44 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-300 shadow-xl">
                <BlurUpImage
                  src="/media/photos-sm/swapnil-066.webp"
                  alt="3 January Surprise"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <span className="font-fredoka text-xs uppercase tracking-widest text-amber-300">
                  Ribbon Untied • 3 January Exclusive!
                </span>
                <h3 className="mt-1 font-vibes text-4xl text-white">
                  A Golden Year of Bold Triumphs
                </h3>
                <p className="mt-2 font-poppins text-xs sm:text-sm text-cyan-100">
                  You unwrapped the grand 3 January keepsake! May every trail ahead lead to pride, adventure, and joy.
                </p>
              </div>
            </motion.div>
          )}
        </div>

        {/* 6 Interactive 3D Gift Boxes */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {GIFT_BOXES.map((gift, idx) => {
            const isOpened = openedIds.includes(gift.id);
            return (
              <motion.div
                key={gift.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <TiltCard3D intensity={13}>
                  <div
                    onClick={(e) => handleOpenGift(gift, e)}
                    className="group cursor-pointer rounded-[2rem] glass-premium p-6 flex flex-col items-center text-center transition hover:border-amber-300/70"
                  >
                    {/* 3D Animated Gift Box Visual */}
                    <div className="relative my-4 flex h-44 w-44 items-center justify-center">
                      {/* Glowing aura when opened */}
                      <div
                        className={`absolute inset-2 rounded-full blur-2xl transition-opacity duration-500 ${
                          isOpened ? 'bg-amber-300/50 opacity-100' : 'bg-pink-400/20 opacity-40 group-hover:opacity-90'
                        }`}
                      />

                      {/* Box Lid */}
                      <motion.div
                        animate={
                          isOpened
                            ? gift.animStyle === 'spin-burst'
                              ? { y: -56, rotate: 380, scale: 0.88 }
                              : gift.animStyle === 'prism-unfold'
                              ? { y: -48, rotateX: 65, scale: 1.06 }
                              : { y: -46, x: 16, rotate: 22 }
                            : { y: 0, x: 0, rotate: 0, scale: 1 }
                        }
                        whileHover={!isOpened ? { y: -7, rotate: [-2, 2, -2] } : undefined}
                        transition={{ type: 'spring', stiffness: 210, damping: 14 }}
                        style={getPatternStyle(gift.pattern)}
                        className={`absolute top-6 z-20 h-9 w-36 rounded-xl bg-gradient-to-r ${gift.boxGradient} shadow-xl border border-white/40 flex items-center justify-center`}
                      >
                        {/* Ribbon bow on top */}
                        <div className="absolute -top-5 flex items-center justify-center">
                          <div
                            style={{ borderColor: gift.ribbonColor }}
                            className="h-6 w-6 -mr-1 rounded-full border-4 rotate-[-24deg]"
                          />
                          <div
                            style={{ borderColor: gift.ribbonColor }}
                            className="h-6 w-6 -ml-1 rounded-full border-4 rotate-[24deg]"
                          />
                        </div>
                        <div
                          style={{ backgroundColor: gift.ribbonColor }}
                          className="h-full w-6 opacity-95"
                        />
                      </motion.div>

                      {/* Surprise peeking out when opened */}
                      {isOpened && (
                        <motion.div
                          initial={{ scale: 0, y: 20 }}
                          animate={{ scale: 1, y: -18 }}
                          transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                          className="z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/95 text-purple-900 shadow-2xl"
                        >
                          <Sparkles className="h-8 w-8 text-pink-500 animate-pulse" />
                        </motion.div>
                      )}

                      {/* Box Base */}
                      <motion.div
                        animate={
                          isOpened && gift.animStyle === 'jack-box'
                            ? { scale: [1, 1.08, 1] }
                            : undefined
                        }
                        style={getPatternStyle(gift.pattern)}
                        className={`absolute bottom-4 z-10 h-24 w-32 rounded-2xl bg-gradient-to-br ${gift.boxGradient} shadow-[0_18px_35px_rgba(0,0,0,0.45)] border border-white/30 flex items-center justify-center overflow-hidden`}
                      >
                        <div
                          style={{ backgroundColor: gift.ribbonColor }}
                          className="h-full w-6 opacity-95 shadow"
                        />
                        <div
                          style={{ backgroundColor: gift.ribbonColor }}
                          className="absolute inset-x-0 h-5 opacity-95 shadow"
                        />
                      </motion.div>
                    </div>

                    <span className="mt-2 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-fredoka text-amber-200">
                      {isOpened ? 'Opened — Click to View Again' : gift.subtitle}
                    </span>
                    <h3 className="mt-2 font-baloo text-xl font-bold text-white">
                      {gift.label}
                    </h3>
                    <p className="mt-1 font-poppins text-xs text-cyan-100/75">
                      {isOpened ? gift.surpriseTitle : 'Tap to unwrap this surprise!'}
                    </p>
                  </div>
                </TiltCard3D>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Surprise Reveal Modal */}
      <AnimatePresence>
        {activeGift && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-lg"
          >
            <motion.div
              initial={{ scale: 0.78, rotateX: -20, opacity: 0 }}
              animate={{ scale: 1, rotateX: 0, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 240, damping: 20 }}
              className="relative w-full max-w-xl rounded-[2rem] bg-[linear-gradient(145deg,#2e1065_0%,#581c87_55%,#831843_100%)] p-6 sm:p-8 text-white shadow-[0_30px_90px_rgba(236,72,153,0.45)] border-2 border-amber-300/60"
            >
              <button
                type="button"
                onClick={() => setActiveGift(null)}
                aria-label="Close gift surprise"
                className="absolute right-4 top-4 rounded-full bg-white/15 p-2 hover:bg-white/25 transition"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 px-3.5 py-1 text-xs font-fredoka text-amber-200 border border-amber-300/40">
                  <PartyPopper className="h-3.5 w-3.5" />
                  <span>{activeGift.label} Unwrapped!</span>
                </span>
                <h3 className="mt-3 font-pacifico text-3xl sm:text-4xl text-amber-200">
                  {activeGift.surpriseTitle}
                </h3>
              </div>

              {/* Media payload depending on gift type */}
              {activeGift.surpriseType === 'video' && activeGift.videoSrc ? (
                <div className="mt-5 overflow-hidden rounded-2xl bg-black border border-white/20">
                  <video
                    src={activeGift.videoSrc}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-64 w-full object-contain"
                  />
                </div>
              ) : activeGift.photoSrc ? (
                <div className="mt-5 mx-auto h-52 w-full max-w-sm overflow-hidden rounded-2xl border-2 border-white/40 shadow-xl">
                  <img
                    src={activeGift.photoSrc}
                    alt={activeGift.surpriseTitle}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}

              <p
                className={`mt-5 text-center whitespace-pre-line leading-relaxed ${
                  activeGift.surpriseType === 'poem'
                    ? 'font-vibes text-3xl sm:text-4xl text-pink-100'
                    : 'font-poppins text-sm sm:text-base text-purple-100'
                }`}
              >
                {activeGift.surpriseMessage}
              </p>

              {/* Interactive extra action per gift */}
              {activeGift.surpriseType === 'voucher' && (
                <div className="mt-5 flex flex-col items-center">
                  <button
                    type="button"
                    onPointerDown={startHoldVoucher}
                    onPointerUp={stopHoldVoucher}
                    onPointerLeave={stopHoldVoucher}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        if (!e.repeat) startHoldVoucher();
                      }
                    }}
                    onKeyUp={stopHoldVoucher}
                    className="relative overflow-hidden rounded-full bg-amber-400 px-6 py-3 font-baloo text-base font-bold text-slate-950 shadow-xl select-none"
                  >
                    <span
                      style={{ width: `${voucherHoldPct}%` }}
                      className="absolute inset-y-0 left-0 bg-emerald-400/65 transition-all"
                    />
                    <span className="relative z-10">
                      {voucherClaimed
                        ? 'CLAIMED: SWAPNIL-VIP-2026 🎉'
                        : 'Press & Hold to Claim Golden Voucher'}
                    </span>
                  </button>
                </div>
              )}

              {activeGift.surpriseType === 'fireworks' && (
                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUnwrap();
                      launchFireworksSalvo();
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 via-amber-400 to-sky-400 px-6 py-2.5 font-baloo font-bold text-slate-950 shadow-lg hover:scale-105 transition"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Launch Pocket Fireworks!</span>
                  </button>
                </div>
              )}

              {activeGift.surpriseType === 'crown' && (
                <div className="mt-4 flex justify-center">
                  <span className="inline-flex items-center gap-2 rounded-full bg-amber-300/20 px-4 py-2 font-fredoka text-sm text-amber-200 border border-amber-300/40">
                    <Crown className="h-5 w-5 text-amber-300" />
                    <span>Official Birthday Legend Badge Active</span>
                  </span>
                </div>
              )}

              <p className="mt-4 text-center font-dancing text-xl text-amber-200">
                {activeGift.extraDetail}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
