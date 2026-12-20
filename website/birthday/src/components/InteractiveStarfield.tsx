import React, { useEffect, useRef } from 'react';

interface Star {
  bx: number;
  by: number;
  x: number;
  y: number;
  size: number;
  color: string;
  phase: number;
}

const STAR_COLORS = ['#fde047', '#ff4d94', '#38bdf8', '#c084fc', '#ffffff', '#34d399'];

export const InteractiveStarfield: React.FC<{
  reducedMotion: boolean;
  isPageVisible: boolean;
  isLowPower: boolean;
}> = ({ reducedMotion, isPageVisible, isLowPower }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion || !isPageVisible) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const starCount = isLowPower ? 24 : 46;
    const stars: Star[] = Array.from({ length: starCount }).map((_, i) => {
      const bx = Math.random() * w;
      const by = Math.random() * h;
      return {
        bx,
        by,
        x: bx,
        y: by,
        size: 1.5 + (i % 3) * 1.1,
        color: STAR_COLORS[i % STAR_COLORS.length],
        phase: i * 0.65,
      };
    });

    const pointer = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let rafId = 0;
    const tick = (now: number) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        const dx = s.x - pointer.x;
        const dy = s.y - pointer.y;
        const dist = Math.hypot(dx, dy);

        // React smoothly to mouse proximity (gentle magnetic shimmer & glow)
        if (dist < 150 && dist > 1) {
          const push = (1 - dist / 150) * 18;
          s.x += ((s.bx + (dx / dist) * push) - s.x) * 0.14;
          s.y += ((s.by + (dy / dist) * push) - s.y) * 0.14;
        } else {
          s.x += (s.bx + Math.sin(t + s.phase) * 8 - s.x) * 0.05;
          s.y += (s.by + Math.cos(t * 0.8 + s.phase) * 8 - s.y) * 0.05;
        }

        const glow = dist < 160 ? 1 : 0.35 + 0.35 * Math.sin(t * 2.2 + s.phase);
        ctx.globalAlpha = glow;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, dist < 140 ? s.size * 1.9 : s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion, isPageVisible, isLowPower]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
};
