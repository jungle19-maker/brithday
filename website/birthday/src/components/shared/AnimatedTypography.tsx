import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { burstAtScreenPoint } from '../../utils/confettiFX';
import { soundEngine } from '../../utils/soundEngine';

// 1. Letter-by-letter animated bouncy heading (keeps words together so words never break mid-word)
export const LetterBounceHeading: React.FC<{
  text: string;
  className?: string;
  delayStep?: number;
}> = ({ text, className = '', delayStep = 0.045 }) => {
  const words = text.split(' ');
  let runningIdx = 0;

  return (
    <span className={`inline-flex flex-wrap justify-center gap-x-[0.28em] ${className}`} aria-label={text}>
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-flex whitespace-nowrap">
          {word.split('').map((char, cIdx) => {
            const idx = runningIdx++;
            return (
              <motion.span
                key={`${char}-${wIdx}-${cIdx}`}
                initial={{ opacity: 0, y: 24, rotateX: -65, scale: 0.82 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 16,
                  delay: idx * delayStep,
                }}
                whileHover={{
                  y: -10,
                  scale: 1.18,
                  rotateZ: idx % 2 === 0 ? -6 : 6,
                  transition: { duration: 0.18 },
                }}
                className="inline-block cursor-default select-none"
              >
                {char}
              </motion.span>
            );
          })}
        </span>
      ))}
    </span>
  );
};

// 2. Typewriter rotating wish badge
export const TypewriterWishes: React.FC<{ phrases: string[]; className?: string }> = ({
  phrases,
  className = '',
}) => {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIdx] ?? '';
    const speed = deleting ? 26 : 52;
    const timer = window.setTimeout(() => {
      if (!deleting && charCount < current.length) {
        setCharCount((c) => c + 1);
      } else if (!deleting && charCount === current.length) {
        window.setTimeout(() => setDeleting(true), 1700);
      } else if (deleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setPhraseIdx((i) => (i + 1) % phrases.length);
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [phrases, phraseIdx, charCount, deleting]);

  const current = phrases[phraseIdx] ?? '';
  return (
    <span className={className}>
      {current.slice(0, charCount)}
      <span className="ml-0.5 inline-block h-[1em] w-[2px] bg-current align-middle animate-pulse" />
    </span>
  );
};

// 3. Mask-reveal editorial text
export const MaskRevealText: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => (
  <div className="overflow-hidden">
    <motion.div
      initial={{ y: '40%', opacity: 0 }}
      whileInView={{ y: '0%', opacity: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  </div>
);

// 4. 3D Rotating Text Pill
export const RotatingTextBadge: React.FC<{
  labels: string[];
  className?: string;
}> = ({ labels, className = '' }) => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % labels.length);
    }, 2800);
    return () => clearInterval(id);
  }, [labels.length]);

  return (
    <div className={`perspective-1200 inline-block ${className}`}>
      <motion.div
        key={idx}
        initial={{ rotateX: -90, opacity: 0 }}
        animate={{ rotateX: 0, opacity: 1 }}
        exit={{ rotateX: 90, opacity: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold tracking-wider text-purple-900 shadow-lg backdrop-blur-md border border-white"
      >
        <Sparkles className="w-3.5 h-3.5 text-pink-500" />
        <span>{labels[idx]}</span>
      </motion.div>
    </div>
  );
};

// 5. Interaction #11: Clickable Sparkling Star
export const SparkleStarButton: React.FC<{
  size?: number;
  color?: string;
  className?: string;
  label?: string;
  pitch?: number;
  onSparkle?: () => void;
}> = ({
  size = 34,
  color = '#fde047',
  className = '',
  label = 'Click star to sparkle!',
  pitch = 0,
  onSparkle,
}) => {
  const [bursting, setBursting] = useState(false);

  const trigger = (e: React.MouseEvent<HTMLButtonElement>) => {
    soundEngine.playSparkle(pitch);
    burstAtScreenPoint(e.clientX, e.clientY, [color, '#ff4d94', '#38bdf8', '#ffffff']);
    setBursting(true);
    onSparkle?.();
    window.setTimeout(() => setBursting(false), 550);
  };

  return (
    <motion.button
      type="button"
      onClick={trigger}
      title={label}
      aria-label={label}
      animate={
        bursting
          ? { scale: [1, 1.75, 1], rotate: [0, 180, 360] }
          : { scale: [1, 1.12, 1], rotate: [-4, 4, -4] }
      }
      transition={
        bursting
          ? { duration: 0.5 }
          : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
      }
      className={`group relative inline-flex items-center justify-center rounded-full p-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color}
        className="drop-shadow-[0_0_12px_rgba(253,224,71,0.85)] transition-transform group-hover:scale-125"
      >
        <path d="M12 1.5l2.7 6.8 7.3.6-5.5 4.8 1.7 7.1L12 17l-6.2 3.8 1.7-7.1L2 8.9l7.3-.6L12 1.5z" />
      </svg>
    </motion.button>
  );
};
