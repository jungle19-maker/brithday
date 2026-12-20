import React, { useEffect, useRef } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
}

const COLORS = ['#ff4d94', '#fbbf24', '#38bdf8', '#a855f7', '#34d399', '#fb7185', '#ffffff'];

export const FireworksCanvas: React.FC<{
  active: boolean;
  intense: boolean;
  reducedMotion: boolean;
}> = ({ active, intense, reducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const sparks: Spark[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = (cx?: number, cy?: number) => {
      const x = cx ?? (0.15 + Math.random() * 0.7) * canvas.width;
      const y = cy ?? (0.12 + Math.random() * 0.42) * canvas.height;
      const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      const count = intense ? 48 : 28;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * (intense ? 4.4 : 3.0);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: i % 3 === 0 ? '#ffffff' : baseColor,
          size: 1.8 + Math.random() * 2.2,
        });
      }
    };

    spawnBurst();
    let frame = 0;

    const tick = () => {
      frame++;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.globalCompositeOperation = 'lighter';
      const interval = intense ? 28 : 68;
      if (frame % interval === 0) {
        spawnBurst();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045; // gravity
        s.vx *= 0.985;
        s.alpha -= 0.015;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [active, intense, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};
