import React, { useEffect, useRef } from 'react';

interface BalloonWaveProps {
  reducedMotion: boolean;
  isPageVisible: boolean;
  isLowPower: boolean;
  releaseBoostSignal?: number;
}

interface WaveUnit {
  xPct: number; // -14 .. 114
  yPct: number; // base vertical % (10..88)
  dir: 1 | -1; // left->right or right->left
  speedX: number;
  waveAmp: number;
  waveFreq: number;
  phase: number;
  depth: number; // 0.5 .. 1.15
  rotPhase: number;
  isCluster: boolean;
  colorIdx: number;
}

const BALLOON_THEMES = [
  { main: '#ff4d94', hi: '#ffd4e7', sh: '#9d174d' },
  { main: '#a855f7', hi: '#f3e8ff', sh: '#581c87' },
  { main: '#38bdf8', hi: '#e0f2fe', sh: '#0369a1' },
  { main: '#2dd4bf', hi: '#ccfbf1', sh: '#0f766e' },
  { main: '#fbbf24', hi: '#fef9c3', sh: '#b45309' },
  { main: '#fb7185', hi: '#ffe4e6', sh: '#be123c' },
  { main: '#f97316', hi: '#ffedd5', sh: '#c2410c' },
  { main: '#34d399', hi: '#d1fae5', sh: '#047857' },
  { main: '#c084fc', hi: '#f5f3ff', sh: '#6b21a8' },
  { main: '#f8fafc', hi: '#ffffff', sh: '#94a3b8' },
];

function createWaveUnits(count: number): WaveUnit[] {
  return Array.from({ length: count }).map((_, i) => {
    const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const depth = 0.55 + (i % 5) * 0.14;
    // Place clusters occasionally; bias vertical lanes gently across screen so edges & bands flow continuously
    const yLanes = [11, 22, 34, 48, 63, 76, 86];
    return {
      xPct: (i / count) * 116 - 8,
      yPct: yLanes[i % yLanes.length] + ((i * 5) % 9) - 4,
      dir,
      speedX: (0.015 + (i % 4) * 0.006) * depth,
      waveAmp: 18 + (i % 4) * 7,
      waveFreq: 0.65 + (i % 3) * 0.25,
      phase: i * 0.9,
      depth,
      rotPhase: i * 1.1,
      isCluster: i === 2 || i === 7 || i === 11,
      colorIdx: i % BALLOON_THEMES.length,
    };
  });
}

const SingleBalloonGraphic: React.FC<{
  size: number;
  theme: { main: string; hi: string; sh: string };
  offsetX?: number;
  offsetY?: number;
  tilt?: number;
}> = ({ size, theme, offsetX = 0, offsetY = 0, tilt = 0 }) => (
  <div
    style={{
      transform: `translate(${offsetX}px, ${offsetY}px) rotate(${tilt}deg)`,
    }}
    className="relative flex flex-col items-center"
  >
    <div
      style={{
        width: size,
        height: size * 1.18,
        background: `radial-gradient(circle at 30% 24%, #ffffff 0%, ${theme.hi} 15%, ${theme.main} 56%, ${theme.sh} 100%)`,
        boxShadow: `0 12px 24px -6px ${theme.sh}66, inset -6px -10px 14px ${theme.sh}60, inset 5px 7px 12px rgba(255,255,255,0.65)`,
        borderRadius: '50% 50% 48% 48% / 44% 44% 56% 56%',
      }}
      className="relative"
    >
      <div className="absolute left-[18%] top-[14%] h-[26%] w-[16%] rotate-[-24deg] rounded-full bg-white/75 blur-[0.5px]" />
    </div>
    <div
      style={{
        borderBottom: `6px solid ${theme.main}`,
        borderLeft: '4px solid transparent',
        borderRight: '4px solid transparent',
      }}
      className="-mt-0.5 h-0 w-0"
    />
    <svg width="16" height="40" viewBox="0 0 16 40" className="-mt-0.5 overflow-visible">
      <path
        d="M8 0 Q 13 12 6 24 T 9 40"
        fill="none"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1.2"
      />
    </svg>
  </div>
);

export const BalloonWave: React.FC<BalloonWaveProps> = ({
  reducedMotion,
  isPageVisible,
  isLowPower,
  releaseBoostSignal = 0,
}) => {
  const unitCount = isLowPower ? 8 : 13;
  const unitsRef = useRef<WaveUnit[]>(createWaveUnits(13));
  const nodeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollState = useRef({
    lastY: typeof window !== 'undefined' ? window.scrollY : 0,
    velocity: 0,
    parallaxY: 0,
    boostY: 0,
  });

  useEffect(() => {
    if (releaseBoostSignal > 0) {
      scrollState.current.boostY = -120;
    }
  }, [releaseBoostSignal]);

  useEffect(() => {
    if (reducedMotion || !isPageVisible) return;

    const onScroll = () => {
      const curr = window.scrollY;
      const delta = curr - scrollState.current.lastY;
      scrollState.current.lastY = curr;
      // Positive scroll (scrolling down) -> positive velocity; scrolling up -> negative velocity (reverses wave naturally!)
      scrollState.current.velocity = Math.max(-36, Math.min(36, scrollState.current.velocity + delta * 0.12));
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    let lastTs = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now / 1000;

      // Decay scroll velocity smoothly
      const st = scrollState.current;
      st.velocity *= 0.92;
      st.parallaxY = (st.parallaxY + st.velocity * 0.45) * 0.94;
      st.boostY *= 0.95;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const activeList = unitsRef.current.slice(0, unitCount);

      for (let i = 0; i < activeList.length; i++) {
        const u = activeList[i];
        const el = nodeRefs.current[i];
        if (!el) continue;

        // Scroll direction subtly shifts horizontal speed & reverses wave direction when scrolling up!
        const scrollWaveShift = st.velocity * 0.0025 * u.depth;
        u.xPct += (u.dir * u.speedX + scrollWaveShift) * (dt * 60);

        if (u.xPct > 114) u.xPct = -13;
        if (u.xPct < -14) u.xPct = 113;

        const px = (u.xPct / 100) * w;
        const sineY = Math.sin(t * u.waveFreq + u.phase) * u.waveAmp;
        const scrollOffset = st.parallaxY * u.depth + st.boostY * u.depth;
        const py = (u.yPct / 100) * h + sineY + scrollOffset;
        const rot = Math.sin(t * 0.9 + u.rotPhase) * 9 + st.velocity * 0.25;
        const scale = u.depth * (isLowPower ? 0.72 : 0.88);

        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion, isPageVisible, isLowPower, unitCount]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {unitsRef.current.slice(0, unitCount).map((u, idx) => {
        const theme = BALLOON_THEMES[u.colorIdx];
        const altTheme1 = BALLOON_THEMES[(u.colorIdx + 2) % BALLOON_THEMES.length];
        const altTheme2 = BALLOON_THEMES[(u.colorIdx + 5) % BALLOON_THEMES.length];
        const baseSize = 36 + (idx % 3) * 10;

        return (
          <div
            key={idx}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            style={{
              opacity: 0.48 + u.depth * 0.25,
              willChange: 'transform',
              top: 0,
              left: 0,
            }}
            className="absolute"
          >
            {u.isCluster ? (
              <div className="relative flex items-end">
                <SingleBalloonGraphic size={baseSize * 0.85} theme={altTheme1} offsetX={-14} offsetY={6} tilt={-14} />
                <SingleBalloonGraphic size={baseSize} theme={theme} offsetY={-6} />
                <SingleBalloonGraphic size={baseSize * 0.82} theme={altTheme2} offsetX={14} offsetY={8} tilt={14} />
              </div>
            ) : (
              <SingleBalloonGraphic size={baseSize} theme={theme} />
            )}
          </div>
        );
      })}
    </div>
  );
};
