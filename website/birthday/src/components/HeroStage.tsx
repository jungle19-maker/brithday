import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Sparkles, PartyPopper, Hand } from 'lucide-react';
import { Hero3DScene } from './Hero3DScene';
import { InteractiveBalloonsLayer } from './InteractiveBalloonsLayer';
import { DateCountdown3D } from './DateCountdown3D';
import { TiltCard3D } from './shared/TiltCard3D';
import { BlurUpImage } from './shared/BlurUpImage';
import {
  LetterBounceHeading,
  MaskRevealText,
  SparkleStarButton,
  TypewriterWishes,
} from './shared/AnimatedTypography';
import { CURATED_PHOTOS } from '../data/celebrationData';
import { burstAtScreenPoint, launchFireworksSalvo, launchSurpriseExplosion } from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

interface HeroStageProps {
  reducedMotion: boolean;
  isPageVisible: boolean;
  isLowPower: boolean;
  onPopCountChange: (count: number) => void;
  onCelebrateWaveBoost: () => void;
}

export const HeroStage: React.FC<HeroStageProps> = ({
  reducedMotion,
  isPageVisible,
  isLowPower,
  onPopCountChange,
  onCelebrateWaveBoost,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);
  const [celebrateBurst, setCelebrateBurst] = useState(false);

  // Pull-Down Ribbon Secret Message
  const [pullProgress, setPullProgress] = useState(0);
  const [pulledOpen, setPulledOpen] = useState(false);
  const pullStartY = useRef<number | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const heroPhotos = [
    CURATED_PHOTOS.find((p) => p.id === 'photo-012') ?? CURATED_PHOTOS[0],
    CURATED_PHOTOS.find((p) => p.id === 'photo-066') ?? CURATED_PHOTOS[1],
    CURATED_PHOTOS.find((p) => p.id === 'photo-009') ?? CURATED_PHOTOS[2],
  ];

  const handlePullStart = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pullStartY.current = e.clientY;
  };

  const handlePullMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pullStartY.current === null || pulledOpen) return;
    const dy = Math.max(0, e.clientY - pullStartY.current);
    const ratio = Math.min(1, dy / 110);
    setPullProgress(ratio);
    if (ratio >= 0.92) {
      pullStartY.current = null;
      setPulledOpen(true);
      setPullProgress(1);
      soundEngine.playUnwrap();
      burstAtScreenPoint(e.clientX, e.clientY);
    }
  };

  const handlePullEnd = () => {
    if (pullStartY.current === null) return;
    pullStartY.current = null;
    if (!pulledOpen) setPullProgress(0);
  };

  const togglePullRibbon = (e: React.MouseEvent) => {
    if (pulledOpen) {
      setPulledOpen(false);
      setPullProgress(0);
    } else {
      setPulledOpen(true);
      setPullProgress(1);
      soundEngine.playUnwrap();
      burstAtScreenPoint(e.clientX, e.clientY);
    }
  };

  const handleCelebrateNow = () => {
    soundEngine.startMusic();
    soundEngine.playUnwrap();
    launchSurpriseExplosion();
    launchFireworksSalvo();
    onCelebrateWaveBoost();
    setCelebrateBurst(true);
    window.setTimeout(() => setCelebrateBurst(false), 1800);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden bg-[linear-gradient(135deg,#ffe4f3_0%,#fff3c4_28%,#d8f7ff_62%,#eadcff_100%)] text-slate-900 pt-5 pb-28 sm:pb-32"
    >
      {/* Colorful pastel ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full bg-pink-400/30 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/4 h-[26rem] w-[26rem] rounded-full bg-sky-400/30 blur-[110px]"
      />

      {/* Interactive Draggable & Poppable Balloons + Pop Game */}
      <InteractiveBalloonsLayer
        reducedMotion={reducedMotion}
        onPopCountChange={onPopCountChange}
      />

      {/* Pull-Down Ribbon Handle */}
      <div className="relative z-30 mx-auto flex max-w-xl flex-col items-center px-4">
        <div
          onPointerDown={handlePullStart}
          onPointerMove={handlePullMove}
          onPointerUp={handlePullEnd}
          onClick={togglePullRibbon}
          style={{
            transform: `translateY(${pullProgress * 22}px)`,
            touchAction: 'none',
          }}
          className="group cursor-grab active:cursor-grabbing select-none flex flex-col items-center transition-transform"
        >
          <div className="h-5 w-2 rounded-b-full bg-gradient-to-b from-pink-500 to-amber-400 shadow" />
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 px-5 py-2 text-xs sm:text-sm font-fredoka font-semibold text-white shadow-xl border-2 border-white/80 hover:scale-105 transition">
            <Hand className="h-4 w-4 animate-bounce" />
            <span>
              {pulledOpen
                ? 'Secret 3 January Note Revealed! (Click to Tuck)'
                : 'Pull Down or Click Ribbon for Secret Note ↓'}
            </span>
          </div>
        </div>

        <motion.div
          initial={false}
          animate={
            pulledOpen
              ? { height: 'auto', opacity: 1, marginTop: 12 }
              : { height: 0, opacity: 0, marginTop: 0 }
          }
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full overflow-hidden"
        >
          <div className="glass-light rounded-3xl p-5 sm:p-6 text-center shadow-2xl border-2 border-pink-300/70">
            <p className="font-vibes text-3xl sm:text-4xl text-pink-600">
              3 January Secret Proclamation
            </p>
            <p className="mt-2 font-dancing text-xl sm:text-2xl text-purple-900">
              “Swapnil, 3 January marks a day made for brightness, bold dreams, and unforgettable laughter. Keep shining everywhere you go!”
            </p>
          </div>
        </motion.div>
      </div>

      {/* Main 3 January Hero Content */}
      <div className="relative z-20 mx-auto mt-4 max-w-6xl px-4 sm:px-6 text-center">
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <SparkleStarButton color="#f59e0b" pitch={0} />
          <DateCountdown3D compact />
          <SparkleStarButton color="#ec4899" pitch={2} />
        </div>

        {/* 3D Depth HAPPY BIRTHDAY Typography */}
        <h1
          style={{
            textShadow:
              '0 4px 0 rgba(236,72,153,0.18), 0 8px 24px rgba(168,85,247,0.22)',
          }}
          className="mt-3 font-pacifico text-[2.6rem] sm:text-6xl md:text-7xl lg:text-8xl leading-[1.08]"
        >
          <LetterBounceHeading text="HAPPY BIRTHDAY" className="rainbow-text" />
        </h1>

        <MaskRevealText delay={0.12} className="mt-2">
          <h2 className="font-fredoka text-xl sm:text-3xl font-bold text-purple-950">
            A Special Day, A Beautiful Celebration!
          </h2>
        </MaskRevealText>

        <div className="mt-1.5 font-dancing text-xl sm:text-3xl font-bold text-pink-700 min-h-[2rem]">
          <TypewriterWishes
            phrases={[
              'Celebrating Swapnil Yadav on 3 January ✨',
              'Drag & pop balloons or spin the 3D birthday cake!',
              'Scroll smoothly through continuous balloon waves!',
            ]}
          />
        </div>

        {/* Unified 3D Cake + Glossy Balloons + Live 3D Flip Countdown */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6">
            <Hero3DScene
              active={inView}
              reducedMotion={reducedMotion}
              isPageVisible={isPageVisible}
              isLowPower={isLowPower}
              celebrateBurst={celebrateBurst}
            />
          </div>

          <div className="lg:col-span-6 flex flex-col items-center gap-4">
            <DateCountdown3D />

            <div className="flex flex-wrap items-center justify-center gap-3 mt-1">
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleCelebrateNow}
                className="animate-pulse-glow inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 via-amber-400 to-rose-500 px-7 py-3.5 font-baloo text-base sm:text-lg font-extrabold text-white shadow-xl"
              >
                <PartyPopper className="h-5 w-5" />
                <span>Celebrate Now</span>
              </motion.button>

              <a
                href="#memories"
                onClick={() => soundEngine.playSparkle(1)}
                className="glass-light inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-fredoka text-sm sm:text-base font-semibold text-purple-950 shadow-lg hover:scale-105 transition"
              >
                <Sparkles className="h-4 w-4 text-pink-600" />
                <span>Explore Memories</span>
              </a>
            </div>
          </div>
        </div>

        {/* Feature Hero Portrait Trio (Main hero photo uses priority eager load!) */}
        <div className="mx-auto mt-7 grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-3 items-center">
          {heroPhotos.map((photo, idx) => (
            <TiltCard3D
              key={photo.id}
              intensity={13}
              className={`rounded-3xl bg-white/90 p-2.5 shadow-2xl border-2 border-white backdrop-blur-md ${
                idx === 1 ? 'sm:-translate-y-3 sm:scale-105' : ''
              }`}
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
                <BlurUpImage
                  src={photo.thumbSrc}
                  blurDataUrl={photo.blurDataUrl}
                  alt={photo.title}
                  width={photo.width}
                  height={photo.height}
                  priority={idx === 0}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent p-3 text-left">
                  <p className="font-fredoka text-sm font-semibold text-white">{photo.title}</p>
                  <p className="font-poppins text-[11px] text-amber-200">{photo.dateLabel}</p>
                </div>
              </div>
            </TiltCard3D>
          ))}
        </div>

        <motion.a
          href="#memories"
          animate={reducedMotion ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="mt-8 inline-flex flex-col items-center text-xs font-fredoka uppercase tracking-widest text-purple-800/80"
        >
          <span>Scroll Into The Celebration</span>
          <ChevronDown className="h-5 w-5 mt-1" />
        </motion.a>
      </div>
    </section>
  );
};
