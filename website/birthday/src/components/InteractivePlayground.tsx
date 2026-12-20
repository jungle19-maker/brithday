import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Lock, Sparkles, Trash2, Unlock, Wand2 } from 'lucide-react';
import { CURATED_PHOTOS, PARTY_STICKERS, type PartySticker } from '../data/celebrationData';
import { BlurUpImage } from './shared/BlurUpImage';
import { MaskRevealText, SparkleStarButton } from './shared/AnimatedTypography';
import { burstAtScreenPoint, launchFireworksSalvo, launchSurpriseExplosion } from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

interface PlacedSticker {
  uid: string;
  emoji: string;
  label: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export const InteractivePlayground: React.FC = () => {
  const stageBackdrops = [
    CURATED_PHOTOS.find((p) => p.id === 'photo-012') ?? CURATED_PHOTOS[0],
    CURATED_PHOTOS.find((p) => p.id === 'photo-009') ?? CURATED_PHOTOS[1],
    CURATED_PHOTOS.find((p) => p.id === 'photo-066') ?? CURATED_PHOTOS[2],
    CURATED_PHOTOS.find((p) => p.id === 'photo-087') ?? CURATED_PHOTOS[3],
  ];

  const [backdropIdx, setBackdropIdx] = useState(0);
  const [placed, setPlaced] = useState<PlacedSticker[]>([
    { uid: 'init-1', emoji: '👑', label: 'Birthday Crown', x: 50, y: 16, scale: 1.25, rotation: -8 },
    { uid: 'init-2', emoji: '🎈', label: 'Rainbow Balloon', x: 18, y: 34, scale: 1.15, rotation: 10 },
    { uid: 'init-3', emoji: '✨', label: 'Sparkler', x: 82, y: 32, scale: 1.1, rotation: -10 },
  ]);
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingUid = useRef<string | null>(null);

  const [holdProgress, setHoldProgress] = useState(0);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const holdInterval = useRef<number | null>(null);

  const addStickerAt = (sticker: PartySticker, x = 50, y = 50) => {
    soundEngine.playSparkle(1);
    setPlaced((prev) => [
      ...prev,
      {
        uid: `${sticker.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        emoji: sticker.emoji,
        label: sticker.label,
        x,
        y,
        scale: 1.15,
        rotation: Math.round((Math.random() - 0.5) * 24),
      },
    ]);
  };

  const handleDropOnStage = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const stickerId = e.dataTransfer.getData('text/sticker-id');
    const sticker = PARTY_STICKERS.find((s) => s.id === stickerId);
    if (!sticker || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    addStickerAt(sticker, x, y);
    burstAtScreenPoint(e.clientX, e.clientY);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingUid.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(6, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
    const uid = draggingUid.current;
    setPlaced((prev) => prev.map((s) => (s.uid === uid ? { ...s, x, y } : s)));
  };

  const startHoldVault = () => {
    if (vaultUnlocked) return;
    if (holdInterval.current) clearInterval(holdInterval.current);
    holdInterval.current = window.setInterval(() => {
      setHoldProgress((prev) => {
        if (prev + 4 >= 100) {
          if (holdInterval.current) clearInterval(holdInterval.current);
          setVaultUnlocked(true);
          soundEngine.playUnwrap();
          launchFireworksSalvo();
          return 100;
        }
        return prev + 4;
      });
    }, 55);
  };

  const stopHoldVault = () => {
    if (holdInterval.current) clearInterval(holdInterval.current);
    if (!vaultUnlocked) setHoldProgress(0);
  };

  const activePhoto = stageBackdrops[backdropIdx];

  return (
    <section
      id="playground"
      className="relative overflow-hidden bg-[linear-gradient(150deg,#fff7d6_0%,#ffe4c4_48%,#ffd8ea_100%)] py-20 sm:py-28 text-slate-900"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold text-orange-600 shadow border border-amber-200">
            <Wand2 className="h-4 w-4" />
            <span>Interactive 3 January Birthday Studio</span>
            <SparkleStarButton size={22} color="#f97316" pitch={4} />
          </div>
          <MaskRevealText>
            <h2 className="mt-4 font-pacifico text-4xl sm:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600">
              Decorate &amp; Unlock
            </h2>
          </MaskRevealText>
          <p className="mt-3 font-poppins text-sm sm:text-base text-slate-700">
            Drag &amp; drop party props onto Swapnil’s Polaroid, press &amp; hold the secret vault, and chime the wishing stars!
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 glass-light rounded-[2rem] p-5 sm:p-7 shadow-2xl border border-white">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <span className="font-fredoka text-xs uppercase tracking-widest text-orange-600">
                  Drag &amp; Drop Party Canvas
                </span>
                <h3 className="font-baloo text-xl sm:text-2xl font-bold text-slate-900">
                  Dress Up the 3 January Snapshot
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setBackdropIdx((i) => (i + 1) % stageBackdrops.length)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-fredoka font-semibold text-purple-800 shadow hover:bg-purple-50 transition"
                >
                  <Camera className="h-3.5 w-3.5 text-pink-500" />
                  <span>Switch Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlaced([])}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-fredoka font-semibold text-rose-600 shadow hover:bg-rose-50 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              {PARTY_STICKERS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/sticker-id', st.id);
                  }}
                  onClick={() => addStickerAt(st, 35 + Math.random() * 30, 25 + Math.random() * 50)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-fredoka font-semibold text-slate-800 shadow hover:scale-105 active:scale-95 transition cursor-grab"
                >
                  <span className="text-base">{st.emoji}</span>
                  <span>{st.label}</span>
                </button>
              ))}
            </div>

            <div
              ref={stageRef}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropOnStage}
              onPointerMove={handleStagePointerMove}
              onPointerUp={() => {
                draggingUid.current = null;
              }}
              style={{ touchAction: 'none' }}
              className="relative mx-auto max-w-md rounded-3xl bg-white p-3.5 pb-6 shadow-2xl border-2 border-amber-200 select-none overflow-hidden"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
                {activePhoto && (
                  <BlurUpImage
                    src={activePhoto.thumbSrc}
                    blurDataUrl={activePhoto.blurDataUrl}
                    alt={activePhoto.title}
                    width={activePhoto.width}
                    height={activePhoto.height}
                    className="h-full w-full object-cover pointer-events-none"
                  />
                )}

                {placed.map((st) => (
                  <div
                    key={st.uid}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                      draggingUid.current = st.uid;
                    }}
                    onDoubleClick={() => {
                      setPlaced((prev) => prev.filter((item) => item.uid !== st.uid));
                    }}
                    style={{
                      left: `${st.x}%`,
                      top: `${st.y}%`,
                      transform: `translate(-50%, -50%) scale(${st.scale}) rotate(${st.rotation}deg)`,
                      touchAction: 'none',
                    }}
                    title="Drag to move • Double-click to remove"
                    className="absolute cursor-grab active:cursor-grabbing text-4xl sm:text-5xl drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] hover:scale-125 transition-transform"
                  >
                    {st.emoji}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between px-2">
                <span className="font-dancing text-2xl font-bold text-rose-700">
                  3 January • Swapnil
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    soundEngine.playUnwrap();
                    burstAtScreenPoint(e.clientX, e.clientY);
                    launchSurpriseExplosion();
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 px-3.5 py-1.5 text-xs font-fredoka font-semibold text-white shadow hover:scale-105 transition"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Celebrate Shot!</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-7">
            <div className="rounded-[2rem] bg-[linear-gradient(145deg,#2e1065_0%,#6d28d9_55%,#db2777_100%)] p-7 text-center text-white shadow-2xl border-2 border-white/30">
              <span className="font-fredoka text-xs uppercase tracking-widest text-amber-300">
                Press &amp; Hold Secret Vault
              </span>
              <h3 className="mt-1 font-pacifico text-3xl text-white">Hold to Unlock Toast</h3>

              <div className="mt-6 flex flex-col items-center">
                <button
                  type="button"
                  onPointerDown={startHoldVault}
                  onPointerUp={stopHoldVault}
                  onPointerLeave={stopHoldVault}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      if (!e.repeat) startHoldVault();
                    }
                  }}
                  onKeyUp={stopHoldVault}
                  style={{ touchAction: 'none' }}
                  className="relative flex h-36 w-36 items-center justify-center rounded-full bg-white/10 backdrop-blur-md shadow-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 select-none"
                >
                  <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="rgba(255,255,255,0.2)"
                      strokeWidth="8"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="url(#holdRainbow)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={326.7}
                      strokeDashoffset={326.7 * (1 - holdProgress / 100)}
                    />
                    <defs>
                      <linearGradient id="holdRainbow" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#fde047" />
                        <stop offset="50%" stopColor="#38bdf8" />
                        <stop offset="100%" stopColor="#ff4d94" />
                      </linearGradient>
                    </defs>
                  </svg>

                  <div className="flex flex-col items-center">
                    {vaultUnlocked ? (
                      <Unlock className="h-9 w-9 text-amber-300 animate-bounce" />
                    ) : (
                      <Lock className="h-9 w-9 text-pink-200" />
                    )}
                    <span className="mt-1 font-fredoka text-xs font-semibold">
                      {vaultUnlocked ? 'UNLOCKED!' : `${holdProgress}%`}
                    </span>
                  </div>
                </button>

                {!vaultUnlocked ? (
                  <p className="mt-4 font-poppins text-xs sm:text-sm text-purple-100">
                    Press &amp; hold the circle for 1.5 seconds (or hold Spacebar) to reveal the secret 3 January toast!
                  </p>
                ) : (
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mt-5 rounded-2xl bg-white/15 p-4 border border-amber-300/40"
                  >
                    <p className="font-vibes text-3xl text-amber-200">
                      To Swapnil’s Brightest 3 January!
                    </p>
                    <p className="mt-1 font-dancing text-xl text-pink-100">
                      “May your laughter stay loud, your adventures grow wilder, and every silent wish in your heart come true!”
                    </p>
                  </motion.div>
                )}
              </div>
            </div>

            <div className="glass-light rounded-[2rem] p-6 text-center shadow-xl border border-white">
              <span className="font-fredoka text-xs uppercase tracking-widest text-amber-600">
                Click Stars for Sparkles &amp; Chimes
              </span>
              <h4 className="mt-1 font-baloo text-xl font-bold text-slate-900">
                Wishing Star Symphony
              </h4>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {['#fbbf24', '#ff4d94', '#a855f7', '#38bdf8', '#2dd4bf', '#f97316', '#f43f5e'].map(
                  (col, idx) => (
                    <SparkleStarButton
                      key={idx}
                      size={38}
                      color={col}
                      pitch={idx}
                      label={`Sparkle star ${idx + 1}`}
                    />
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
