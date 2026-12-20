import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Trophy, Timer } from 'lucide-react';
import { burstAtScreenPoint, launchSurpriseExplosion } from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

export interface InteractiveBalloonItem {
  id: string;
  xPercent: number;
  yPercent: number;
  size: number;
  color: string;
  highlight: string;
  shadow: string;
  label: string;
  popped: boolean;
  dx: number;
  dy: number;
  floatDelay: number;
}

const BALLOON_STYLES = [
  { color: '#ff3d8b', highlight: '#ffd1e8', shadow: '#9d174d', label: 'Pink Joy' },
  { color: '#8b5cf6', highlight: '#ede9fe', shadow: '#4c1d95', label: 'Royal Violet' },
  { color: '#38bdf8', highlight: '#e0f2fe', shadow: '#0369a1', label: 'Sky Dream' },
  { color: '#2dd4bf', highlight: '#ccfbf1', shadow: '#0f766e', label: 'Turquoise Shine' },
  { color: '#fbbf24', highlight: '#fef9c3', shadow: '#b45309', label: 'Sunny Gold' },
  { color: '#fb7185', highlight: '#ffe4e6', shadow: '#be123c', label: 'Coral Pop' },
  { color: '#f97316', highlight: '#ffedd5', shadow: '#c2410c', label: 'Tangerine' },
  { color: '#34d399', highlight: '#d1fae5', shadow: '#047857', label: 'Emerald Mint' },
  { color: '#c084fc', highlight: '#f3e8ff', shadow: '#6b21a8', label: 'Lavender' },
  { color: '#f8fafc', highlight: '#ffffff', shadow: '#94a3b8', label: 'Pearl White' },
];

function createInitialBalloons(): InteractiveBalloonItem[] {
  const spots = [
    { x: 4, y: 18, s: 72 },
    { x: 10, y: 52, s: 82 },
    { x: 5, y: 76, s: 64 },
    { x: 86, y: 18, s: 78 },
    { x: 91, y: 48, s: 70 },
    { x: 84, y: 74, s: 84 },
    { x: 19, y: 12, s: 62 },
    { x: 76, y: 12, s: 66 },
  ];
  return spots.map((spot, idx) => {
    const palette = BALLOON_STYLES[idx % BALLOON_STYLES.length];
    return {
      id: `balloon-${idx}`,
      xPercent: spot.x,
      yPercent: spot.y,
      size: spot.s,
      ...palette,
      popped: false,
      dx: 0,
      dy: 0,
      floatDelay: idx * 0.35,
    };
  });
}

export const InteractiveBalloonsLayer: React.FC<{
  onPopCountChange?: (totalPopped: number) => void;
  reducedMotion?: boolean;
}> = ({ onPopCountChange, reducedMotion }) => {
  const [balloons, setBalloons] = useState<InteractiveBalloonItem[]>(() => createInitialBalloons());
  const [popEffects, setPopEffects] = useState<
    Array<{ id: string; x: number; y: number; text: string }>
  >([]);
  const [totalPopped, setTotalPopped] = useState(0);

  // Mini Pop Game Mode (20-second rush!)
  const [gameActive, setGameActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [gameScore, setGameScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);

  const dragState = useRef<{
    id: string;
    startX: number;
    startY: number;
    origDx: number;
    origDy: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    onPopCountChange?.(totalPopped);
  }, [totalPopped, onPopCountChange]);

  useEffect(() => {
    if (!gameActive) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setGameActive(false);
          setBestScore((b) => Math.max(b, gameScore));
          soundEngine.playUnwrap();
          launchSurpriseExplosion();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [gameActive, gameScore]);

  // Auto-respawn balloons during mini-game
  useEffect(() => {
    if (!gameActive) return;
    const allPopped = balloons.every((b) => b.popped);
    if (allPopped) {
      setBalloons(
        createInitialBalloons().map((b, i) => ({
          ...b,
          xPercent: 8 + ((i * 11 + Math.random() * 14) % 82),
          yPercent: 14 + ((i * 13 + Math.random() * 18) % 66),
        }))
      );
    }
  }, [balloons, gameActive]);

  const startPopGame = () => {
    setGameScore(0);
    setTimeLeft(20);
    setGameActive(true);
    setBalloons(createInitialBalloons());
    soundEngine.playSparkle(2);
  };

  const popBalloonAt = (b: InteractiveBalloonItem, clientX: number, clientY: number) => {
    soundEngine.playPop();
    burstAtScreenPoint(clientX, clientY, [b.color, b.highlight, '#fde047', '#ffffff']);
    setTotalPopped((c) => c + 1);
    if (gameActive) {
      setGameScore((s) => s + 1);
    }
    const effectId = `${b.id}-${Date.now()}`;
    setPopEffects((prev) => [
      ...prev,
      { id: effectId, x: clientX, y: clientY, text: gameActive ? '+1 POP! ✨' : 'POP! ✨' },
    ]);
    setBalloons((prev) =>
      prev.map((item) => (item.id === b.id ? { ...item, popped: true } : item))
    );
    window.setTimeout(() => {
      setPopEffects((prev) => prev.filter((fx) => fx.id !== effectId));
    }, 680);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, b: InteractiveBalloonItem) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = {
      id: b.id,
      startX: e.clientX,
      startY: e.clientY,
      origDx: b.dx,
      origDy: b.dy,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current) return;
    const dxDelta = e.clientX - dragState.current.startX;
    const dyDelta = e.clientY - dragState.current.startY;
    if (Math.hypot(dxDelta, dyDelta) > 6) {
      dragState.current.moved = true;
    }
    const activeId = dragState.current.id;
    const nextDx = dragState.current.origDx + dxDelta;
    const nextDy = dragState.current.origDy + dyDelta;
    setBalloons((prev) =>
      prev.map((item) => (item.id === activeId ? { ...item, dx: nextDx, dy: nextDy } : item))
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>, b: InteractiveBalloonItem) => {
    if (!dragState.current || dragState.current.id !== b.id) return;
    const wasDragged = dragState.current.moved;
    dragState.current = null;
    if (!wasDragged) {
      popBalloonAt(b, e.clientX, e.clientY);
    }
  };

  const handleRefill = () => {
    soundEngine.playSparkle(2);
    setBalloons(createInitialBalloons());
  };

  const poppedAny = balloons.some((b) => b.popped);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      <AnimatePresence>
        {balloons
          .filter((b) => !b.popped)
          .map((b) => (
            <motion.div
              key={b.id}
              role="button"
              tabIndex={0}
              aria-label={`Drag or pop ${b.label} balloon`}
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.96, x: b.dx, y: b.dy }}
              exit={{ scale: 1.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              onPointerDown={(e) => handlePointerDown(e, b)}
              onPointerMove={handlePointerMove}
              onPointerUp={(e) => handlePointerUp(e, b)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  const rect = e.currentTarget.getBoundingClientRect();
                  popBalloonAt(b, rect.left + rect.width / 2, rect.top + rect.height / 3);
                }
              }}
              style={{
                left: `${b.xPercent}%`,
                top: `${b.yPercent}%`,
                touchAction: 'none',
              }}
              title="Drag me around or click to POP!"
              className="pointer-events-auto absolute cursor-grab active:cursor-grabbing select-none group focus:outline-none focus-visible:ring-4 focus-visible:ring-pink-400 rounded-full"
            >
              <motion.div
                animate={
                  reducedMotion
                    ? undefined
                    : {
                        y: [0, -14, 0],
                        rotate: [-2.5, 2.5, -2.5],
                      }
                }
                transition={{
                  y: {
                    duration: 4.2 + (b.floatDelay % 2),
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: b.floatDelay,
                  },
                  rotate: {
                    duration: 4.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: b.floatDelay,
                  },
                }}
                className="relative flex flex-col items-center"
              >
                <div
                  style={{
                    width: b.size,
                    height: b.size * 1.18,
                    background: `radial-gradient(circle at 30% 24%, #ffffff 0%, ${b.highlight} 14%, ${b.color} 55%, ${b.shadow} 100%)`,
                    boxShadow: `0 18px 34px -8px ${b.shadow}99, inset -10px -14px 20px ${b.shadow}70, inset 8px 10px 18px rgba(255,255,255,0.7)`,
                    borderRadius: '50% 50% 48% 48% / 44% 44% 56% 56%',
                  }}
                  className="relative transition-transform duration-200 group-hover:scale-110"
                >
                  <div className="absolute left-[18%] top-[14%] h-[28%] w-[16%] rotate-[-24deg] rounded-full bg-white/75 blur-[1px]" />
                  <div className="absolute right-[16%] bottom-[16%] h-[18%] w-[10%] rotate-[18deg] rounded-full bg-white/25 blur-[2px]" />
                </div>
                <div
                  style={{
                    borderBottom: `10px solid ${b.color}`,
                    borderLeft: '6px solid transparent',
                    borderRight: '6px solid transparent',
                  }}
                  className="-mt-0.5 h-0 w-0"
                />
                <svg width="24" height="54" viewBox="0 0 24 54" className="-mt-0.5 overflow-visible">
                  <path
                    d="M12 0 Q 20 16 10 30 T 14 54"
                    fill="none"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="1.6"
                  />
                </svg>
              </motion.div>
            </motion.div>
          ))}
      </AnimatePresence>

      {/* Pop burst badges */}
      {popEffects.map((fx) => (
        <motion.div
          key={fx.id}
          initial={{ scale: 0.4, opacity: 1 }}
          animate={{ scale: 1.75, opacity: 0, y: -30 }}
          transition={{ duration: 0.55 }}
          style={{ left: fx.x - 32, top: fx.y - 20 }}
          className="pointer-events-none fixed z-50 font-baloo text-lg font-extrabold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
        >
          {fx.text}
        </motion.div>
      ))}

      {/* Balloon Popping Mini-Game & Refill Controls */}
      <div className="pointer-events-auto absolute bottom-5 right-4 z-30 flex flex-wrap items-center gap-2 justify-end">
        {gameActive ? (
          <div className="glass-light inline-flex items-center gap-3 rounded-full px-4 py-2 text-xs sm:text-sm font-baloo font-bold text-purple-950 shadow-xl border border-pink-300">
            <span className="inline-flex items-center gap-1 text-rose-600">
              <Timer className="h-4 w-4 animate-pulse" />
              {timeLeft}s
            </span>
            <span>Score: {gameScore}</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={startPopGame}
            className="glass-light inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-fredoka font-semibold text-purple-950 shadow-xl hover:scale-105 transition"
          >
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>
              {bestScore > 0 ? `Play Balloon Pop (Best: ${bestScore})` : 'Balloon Pop Game'}
            </span>
          </button>
        )}

        {poppedAny && !gameActive && (
          <button
            type="button"
            onClick={handleRefill}
            className="glass-light inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-fredoka font-semibold text-purple-900 shadow-xl hover:scale-105 transition"
          >
            <RefreshCw className="h-4 w-4 text-pink-600" />
            <span>Refill Balloons ({totalPopped})</span>
          </button>
        )}
      </div>
    </div>
  );
};
