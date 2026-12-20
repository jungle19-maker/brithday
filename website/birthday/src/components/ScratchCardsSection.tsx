import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Lottie from 'lottie-react';
import { RotateCcw, FlipHorizontal, Sparkles, Trophy } from 'lucide-react';
import confettiLottie from '../assets/lottie/confetti.json';
import { SCRATCH_CARDS, type ScratchCardItem } from '../data/celebrationData';
import { TiltCard3D } from './shared/TiltCard3D';
import { BlurUpImage } from './shared/BlurUpImage';
import { MaskRevealText, SparkleStarButton } from './shared/AnimatedTypography';
import { burstAtScreenPoint, launchSurpriseExplosion } from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

const ScratchCardTile: React.FC<{
  card: ScratchCardItem;
  index: number;
  resetSignal: number;
  revealAllSignal: number;
  onComplete: (id: string) => void;
  onReset: (id: string) => void;
}> = ({ card, index, resetSignal, revealAllSignal, onComplete, onReset }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scratchedPct, setScratchedPct] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [showLottie, setShowLottie] = useState(false);
  const drawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const strokeCounter = useRef(0);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, card.foilGradient[0]);
    grad.addColorStop(0.5, card.foilGradient[1]);
    grad.addColorStop(1, card.foilGradient[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Metallic diagonal shimmer bands
    ctx.save();
    for (let x = -h; x < w + h; x += 28) {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 12, 0);
      ctx.lineTo(x - h + 12, h);
      ctx.lineTo(x - h, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Sparkle dots
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 73) % (w - 20)) + 10;
      const sy = ((i * 47) % (h - 20)) + 10;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Embossed center label
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = 'bold 21px Fredoka, Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 8;
    ctx.fillText(card.foilLabel, w / 2, h / 2 - 10);

    ctx.font = '600 13px Poppins, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText('Drag finger or cursor to scratch', w / 2, h / 2 + 20);
  }, [card.foilGradient, card.foilLabel]);

  useEffect(() => {
    paintFoil();
    setScratchedPct(0);
    setRevealed(false);
    setFlipped(false);
    setShowLottie(false);
  }, [paintFoil, resetSignal]);

  useEffect(() => {
    if (revealAllSignal === 0 || revealed) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setScratchedPct(100);
    setRevealed(true);
    onComplete(card.id);
  }, [revealAllSignal, revealed, card.id, onComplete]);

  const checkProgress = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;
    const step = 16; // fast sampling every 4th pixel
    let samples = 0;
    for (let i = 3; i < data.length; i += step) {
      samples++;
      if (data[i] < 40) cleared++;
    }
    const pct = Math.min(100, Math.round((cleared / Math.max(1, samples)) * 100));
    setScratchedPct(pct);

    if (pct >= 52 && !revealed) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setScratchedPct(100);
      setRevealed(true);
      setShowLottie(true);
      onComplete(card.id);
      soundEngine.playUnwrap();
      burstAtScreenPoint(clientX, clientY);
      window.setTimeout(() => setShowLottie(false), 2100);
    }
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const scratchTo = (x: number, y: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 44;

    if (lastPos.current) {
      ctx.beginPath();
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPos.current = { x, y };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drawing.current = true;
    lastPos.current = null;
    const { x, y } = getCoords(e);
    scratchTo(x, y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || revealed) return;
    const { x, y } = getCoords(e);
    scratchTo(x, y);
    strokeCounter.current += 1;
    if (strokeCounter.current % 6 === 0) {
      checkProgress(e.clientX, e.clientY);
    }
  };

  const handleUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    drawing.current = false;
    lastPos.current = null;
    checkProgress(e.clientX, e.clientY);
  };

  const handleResetOne = () => {
    paintFoil();
    setScratchedPct(0);
    setRevealed(false);
    setFlipped(false);
    setShowLottie(false);
    onReset(card.id);
    soundEngine.playSparkle(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className="perspective-1200"
    >
      <TiltCard3D
        intensity={revealed ? 10 : 5}
        glare={false}
        className={`rounded-[1.75rem] bg-gradient-to-br ${card.borderGlow} p-[3px] shadow-2xl ${
          revealed ? 'animate-pulse-glow' : ''
        }`}
      >
        <div
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative h-[370px] w-full rounded-[1.6rem] bg-white"
        >
          {/* FRONT FACE */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[1.6rem] bg-white p-4">
            {/* Top header bar */}
            <div className="flex items-center justify-between gap-2 z-10">
              <span className="font-fredoka text-xs font-semibold uppercase tracking-wider text-purple-700">
                {card.title}
              </span>
              <div className="flex items-center gap-1.5">
                {revealed && (
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(true);
                      soundEngine.playSparkle(2);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 px-2.5 py-1 text-[11px] font-fredoka font-semibold text-white shadow hover:scale-105 transition"
                  >
                    <FlipHorizontal className="h-3 w-3" />
                    <span>Flip Bonus</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetOne}
                  title="Reset scratch card"
                  aria-label="Reset scratch card"
                  className="rounded-full bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Revealed underneath prize container */}
            <div className="relative mt-2 flex-1 overflow-hidden rounded-2xl bg-gradient-to-br from-rose-50 via-white to-sky-50 border border-slate-100">
              <div className="flex h-full flex-col items-center justify-between p-3 text-center">
                <div className="relative h-36 w-full overflow-hidden rounded-xl shadow-md">
                  <BlurUpImage
                    src={card.photoSrc.replace('/media/photos/', '/media/photos-sm/')}
                    alt={card.photoTitle}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-fredoka text-amber-200">
                    {card.badgeText}
                  </span>
                </div>
                <div className="my-auto pt-2">
                  <h3 className="font-pacifico text-xl text-rose-600 leading-snug">
                    {card.wishHeading}
                  </h3>
                  <p className="mt-1 font-poppins text-xs text-slate-700 leading-relaxed">
                    {card.wishBody}
                  </p>
                </div>
              </div>

              {/* Scratch foil HTML5 Canvas */}
              <canvas
                ref={canvasRef}
                width={340}
                height={275}
                onPointerDown={handleDown}
                onPointerMove={handleMove}
                onPointerUp={handleUp}
                onPointerCancel={handleUp}
                style={{ touchAction: 'none' }}
                className={`absolute inset-0 h-full w-full cursor-crosshair transition-opacity duration-500 ${
                  revealed ? 'pointer-events-none opacity-0' : 'opacity-100'
                }`}
              />

              {/* Celebration Lottie burst on complete */}
              {showLottie && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Lottie animationData={confettiLottie} loop={false} className="h-full w-full" />
                </div>
              )}
            </div>

            {/* Bottom progress indicator */}
            <div className="mt-2 flex items-center justify-between text-[11px] font-poppins text-slate-500">
              <span>{revealed ? 'Surprise Unlocked! ✨' : `Scratched: ${scratchedPct}%`}</span>
              <span className="font-fredoka text-pink-600">
                {revealed ? 'Tap Flip Bonus ↑' : '52% auto-reveals'}
              </span>
            </div>
          </div>

          {/* BACK FACE (Flip Bonus Surprise) */}
          <div
            style={{ transform: 'rotateY(180deg)' }}
            className="backface-hidden absolute inset-0 flex flex-col items-center justify-between rounded-[1.6rem] bg-[linear-gradient(145deg,#3b0764_0%,#701a75_50%,#be185d_100%)] p-6 text-center text-white"
          >
            <div className="flex w-full items-center justify-between">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-fredoka text-amber-300">
                Bonus Secret Side
              </span>
              <button
                type="button"
                onClick={() => setFlipped(false)}
                className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-fredoka text-white hover:bg-white/30 transition"
              >
                <FlipHorizontal className="h-3.5 w-3.5" />
                <span>Flip Back</span>
              </button>
            </div>

            <div>
              <Sparkles className="mx-auto h-10 w-10 text-amber-300 mb-3" />
              <h4 className="font-vibes text-4xl text-amber-200">{card.bonusBackTitle}</h4>
              <p className="mt-3 font-dancing text-2xl leading-relaxed text-pink-100">
                “{card.bonusBackNote}”
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetOne}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-fredoka font-semibold text-purple-900 shadow hover:scale-105 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay Scratch Card</span>
            </button>
          </div>
        </div>
      </TiltCard3D>
    </motion.div>
  );
};

export const ScratchCardsSection: React.FC = () => {
  const [resetSignal, setResetSignal] = useState(0);
  const [revealAllSignal, setRevealAllSignal] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const handleComplete = useCallback((id: string) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const handleResetOne = useCallback((id: string) => {
    setCompletedIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const handleResetAll = () => {
    setRevealAllSignal(0);
    setResetSignal((s) => s + 1);
    setCompletedIds([]);
    soundEngine.playSparkle(0);
  };

  const handleRevealAll = () => {
    setRevealAllSignal((s) => s + 1);
    soundEngine.playUnwrap();
    launchSurpriseExplosion();
  };

  return (
    <section
      id="scratch"
      className="relative overflow-hidden bg-[linear-gradient(145deg,#ccfbf1_0%,#e0f2fe_45%,#fef9c3_100%)] py-20 sm:py-28 text-slate-900"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-10 h-80 w-80 rounded-full bg-teal-300/40 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-10 h-80 w-80 rounded-full bg-amber-300/40 blur-[100px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold text-teal-700 shadow border border-teal-200">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>
              Interactive Foil Scratch Cards ({completedIds.length}/{SCRATCH_CARDS.length} Unlocked)
            </span>
            <SparkleStarButton size={22} color="#06b6d4" pitch={1} />
          </div>

          <MaskRevealText>
            <h2 className="mt-4 font-pacifico text-4xl sm:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-sky-600 to-purple-600">
              Scratch & Reveal Surprises
            </h2>
          </MaskRevealText>
          <p className="mt-3 font-poppins text-sm sm:text-base text-slate-700">
            Rub away the metallic foil with your mouse or finger to reveal hidden photos & wishes — then flip each card for a bonus secret note!
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRevealAll}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-sky-500 px-5 py-2.5 text-xs sm:text-sm font-fredoka font-semibold text-white shadow-lg hover:scale-105 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>Reveal All Cards</span>
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-2 rounded-full bg-white/90 px-5 py-2.5 text-xs sm:text-sm font-fredoka font-semibold text-slate-800 shadow hover:bg-white transition"
            >
              <RotateCcw className="h-4 w-4 text-pink-500" />
              <span>Reset All Foils</span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {SCRATCH_CARDS.map((card, idx) => (
            <ScratchCardTile
              key={card.id}
              card={card}
              index={idx}
              resetSignal={resetSignal}
              revealAllSignal={revealAllSignal}
              onComplete={handleComplete}
              onReset={handleResetOne}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
