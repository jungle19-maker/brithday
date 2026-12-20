import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PartyPopper, RotateCcw, Sparkles } from 'lucide-react';
import { FireworksCanvas } from './FireworksCanvas';
import { LetterBounceHeading } from './shared/AnimatedTypography';
import { burstAtScreenPoint, launchFireworksSalvo, launchSurpriseExplosion } from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

interface FinalSurpriseSectionProps {
  reducedMotion: boolean;
  isPageVisible: boolean;
  onBalloonRelease: () => void;
  onReplayAll: () => void;
}

const RELEASE_BALLOONS = [
  '#ff4d94',
  '#fbbf24',
  '#38bdf8',
  '#a855f7',
  '#2dd4bf',
  '#fb7185',
  '#34d399',
  '#f97316',
  '#c084fc',
  '#ffffff',
];

export const FinalSurpriseSection: React.FC<FinalSurpriseSectionProps> = ({
  reducedMotion,
  isPageVisible,
  onBalloonRelease,
  onReplayAll,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [releasedBurstId, setReleasedBurstId] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.1,
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const triggerFinaleRelease = (e?: React.MouseEvent) => {
    soundEngine.playUnwrap();
    if (e) burstAtScreenPoint(e.clientX, e.clientY);
    launchFireworksSalvo();
    launchSurpriseExplosion();
    onBalloonRelease();
    setReleasedBurstId((id) => id + 1);
  };

  return (
    <section
      id="finale"
      ref={sectionRef}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, a')) return;
        soundEngine.playSparkle(4);
        burstAtScreenPoint(e.clientX, e.clientY);
      }}
      className="relative min-h-[88vh] flex flex-col items-center justify-center overflow-hidden bg-[linear-gradient(165deg,#12062d_0%,#2b0c4e_52%,#4c0a4a_100%)] px-4 py-24 text-center text-white cursor-crosshair"
    >
      <FireworksCanvas
        active={inView && isPageVisible}
        intense={releasedBurstId > 0}
        reducedMotion={reducedMotion}
      />

      {/* Rising final balloon release */}
      {releasedBurstId > 0 && !reducedMotion && (
        <div
          key={releasedBurstId}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden z-10"
        >
          {Array.from({ length: 14 }).map((_, i) => {
            const col = RELEASE_BALLOONS[i % RELEASE_BALLOONS.length];
            return (
              <motion.div
                key={i}
                initial={{ y: '105vh', x: `${6 + i * 6.8}vw`, opacity: 0.95, scale: 0.8 + (i % 3) * 0.2 }}
                animate={{ y: '-25vh', rotate: i % 2 === 0 ? 12 : -12 }}
                transition={{ duration: 4.5 + (i % 4) * 0.7, delay: (i % 5) * 0.14, ease: 'easeOut' }}
                className="absolute bottom-0"
              >
                <div
                  style={{
                    width: 48,
                    height: 58,
                    background: `radial-gradient(circle at 30% 25%, #ffffff 0%, ${col} 62%, #1e1b4b 100%)`,
                    borderRadius: '50% 50% 48% 48% / 44% 44% 56% 56%',
                    boxShadow: `0 12px 24px ${col}66`,
                  }}
                />
                <div className="mx-auto h-10 w-[1.5px] bg-white/60" />
              </motion.div>
            );
          })}
        </div>
      )}

      <div className="relative z-20 mx-auto max-w-4xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold text-amber-300 border border-white/25 backdrop-blur-md">
          <Sparkles className="h-4 w-4" />
          <span>Section E • Final Surprise (Click Anywhere for Fireworks!)</span>
        </span>

        <h2
          style={{
            textShadow: '0 4px 0 rgba(236,72,153,0.35), 0 12px 40px rgba(251,191,36,0.3)',
          }}
          className="mt-6 font-baloo text-4xl sm:text-6xl md:text-7xl font-extrabold leading-tight"
        >
          <LetterBounceHeading
            text="3 JANUARY – A DAY MADE TO SHINE!"
            className="rainbow-text"
          />
        </h2>

        <p className="mt-5 font-dancing text-2xl sm:text-4xl text-amber-200 max-w-2xl mx-auto">
          “Here is to Swapnil Yadav — may every chapter from this 3 January forward glow with joy, health, adventure, and unforgettable memories.”
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={triggerFinaleRelease}
            className="animate-pulse-glow inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-amber-300 via-pink-500 to-sky-400 px-8 py-4 font-baloo text-base sm:text-xl font-extrabold text-slate-950 shadow-2xl"
          >
            <PartyPopper className="h-6 w-6" />
            <span>Launch Final Balloon Release!</span>
          </motion.button>

          <button
            type="button"
            onClick={onReplayAll}
            className="glass-premium inline-flex items-center gap-2 rounded-full px-7 py-4 font-fredoka text-sm sm:text-base font-semibold text-white hover:bg-white/25 transition"
          >
            <RotateCcw className="h-4 w-4 text-amber-300" />
            <span>Replay 3 January Experience</span>
          </button>
        </div>
      </div>
    </section>
  );
};
