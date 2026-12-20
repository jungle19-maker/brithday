import confetti from 'canvas-confetti';

const RAINBOW_COLORS = [
  '#ff4d94',
  '#a855f7',
  '#38bdf8',
  '#2ec4b6',
  '#fbbf24',
  '#fb7185',
  '#34d399',
  '#ffffff',
];

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    document.body.classList.contains('reduce-motion') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function launchSurpriseExplosion() {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 95,
    spread: 95,
    origin: { y: 0.55 },
    colors: RAINBOW_COLORS,
    ticks: 220,
    scalar: 1.1,
  });
  setTimeout(() => {
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 60,
      origin: { x: 0.08, y: 0.65 },
      colors: RAINBOW_COLORS,
    });
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 60,
      origin: { x: 0.92, y: 0.65 },
      colors: RAINBOW_COLORS,
    });
  }, 220);
}

export function burstAtScreenPoint(clientX: number, clientY: number, colors = RAINBOW_COLORS) {
  if (prefersReducedMotion() || typeof window === 'undefined') return;
  const x = Math.max(0.05, Math.min(0.95, clientX / window.innerWidth));
  const y = Math.max(0.05, Math.min(0.95, clientY / window.innerHeight));
  confetti({
    particleCount: 38,
    spread: 72,
    startVelocity: 28,
    origin: { x, y },
    colors,
    scalar: 0.95,
    ticks: 130,
  });
}

export function launchFireworksSalvo() {
  if (prefersReducedMotion()) return;
  const positions = [
    { x: 0.25, y: 0.35 },
    { x: 0.75, y: 0.32 },
    { x: 0.5, y: 0.25 },
  ];
  positions.forEach((origin, idx) => {
    setTimeout(() => {
      confetti({
        particleCount: 65,
        spread: 360,
        startVelocity: 32,
        decay: 0.92,
        gravity: 0.7,
        origin,
        colors: RAINBOW_COLORS,
        ticks: 180,
      });
    }, idx * 280);
  });
}
