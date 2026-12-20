import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarHeart, Sparkles } from 'lucide-react';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isBirthdayToday: boolean;
  targetYear: number;
}

function getNextJan3Countdown(): CountdownParts {
  const now = new Date();
  const year = now.getFullYear();
  const isBirthdayToday = now.getMonth() === 0 && now.getDate() === 3;

  let target = new Date(year, 0, 3, 0, 0, 0);
  if (now.getTime() > new Date(year, 0, 3, 23, 59, 59).getTime()) {
    target = new Date(year + 1, 0, 3, 0, 0, 0);
  }

  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days,
    hours,
    minutes,
    seconds,
    isBirthdayToday,
    targetYear: target.getFullYear(),
  };
}

const FlipDigitCard: React.FC<{ value: string; label: string; accent: string }> = ({
  value,
  label,
  accent,
}) => (
  <div className="flex flex-col items-center">
    <div className="perspective-1200 relative h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-slate-950/85 p-[2px] shadow-[0_12px_28px_rgba(236,72,153,0.32)] border border-white/30">
      <div
        className={`flex h-full w-full items-center justify-center rounded-[14px] bg-gradient-to-b ${accent} overflow-hidden`}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ rotateX: -85, opacity: 0, y: -6 }}
            animate={{ rotateX: 0, opacity: 1, y: 0 }}
            exit={{ rotateX: 85, opacity: 0, y: 6 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="font-baloo text-2xl sm:text-3xl font-extrabold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      {/* Split-flap horizontal hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1 top-1/2 h-[1px] bg-black/25"
      />
    </div>
    <span className="mt-1.5 font-fredoka text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-purple-950/80">
      {label}
    </span>
  </div>
);

export const DateCountdown3D: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [parts, setParts] = useState<CountdownParts>(() => getNextJan3Countdown());

  useEffect(() => {
    const id = window.setInterval(() => {
      setParts(getNextJan3Countdown());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="inline-flex flex-col items-center">
      {/* Glowing 3 JANUARY headline pill */}
      <motion.div
        whileHover={{ scale: 1.04 }}
        className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-amber-300 via-pink-500 to-fuchsia-600 p-[2px] shadow-[0_10px_34px_rgba(244,63,94,0.4)]"
      >
        <div className="flex items-center gap-2 rounded-full bg-[#1a0936]/90 px-4 sm:px-6 py-1.5 sm:py-2 backdrop-blur-md">
          <CalendarHeart className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300" />
          <span className="font-baloo text-base sm:text-xl font-extrabold tracking-wider bg-gradient-to-r from-amber-200 via-yellow-300 to-pink-300 bg-clip-text text-transparent drop-shadow">
            3 JANUARY
          </span>
          <Sparkles className="h-4 w-4 text-pink-300 animate-pulse" />
        </div>
      </motion.div>

      {/* 3D Flip Countdown Cards */}
      {!compact && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
          {parts.isBirthdayToday ? (
            <div className="rounded-2xl bg-gradient-to-r from-amber-300 via-pink-400 to-sky-400 px-6 py-3 font-baloo text-lg sm:text-xl font-extrabold text-slate-950 shadow-xl">
              IT&apos;S 3 JANUARY — CELEBRATION DAY! 🎉
            </div>
          ) : (
            <>
              <FlipDigitCard
                value={pad(parts.days)}
                label="Days"
                accent="from-pink-500 to-rose-600"
              />
              <FlipDigitCard
                value={pad(parts.hours)}
                label="Hours"
                accent="from-amber-400 to-orange-500"
              />
              <FlipDigitCard
                value={pad(parts.minutes)}
                label="Mins"
                accent="from-sky-400 to-indigo-600"
              />
              <FlipDigitCard
                value={pad(parts.seconds)}
                label="Secs"
                accent="from-purple-500 to-fuchsia-600"
              />
            </>
          )}
        </div>
      )}
    </div>
  );
};
