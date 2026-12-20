import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { Cake, Flame, Mic, RotateCcw, Scissors, Sparkles as SparkleIcon, Wind } from 'lucide-react';
import { FireworksCanvas } from './FireworksCanvas';
import { WebGLErrorBoundary } from './shared/WebGLErrorBoundary';
import { MaskRevealText, SparkleStarButton } from './shared/AnimatedTypography';
import {
  burstAtScreenPoint,
  launchFireworksSalvo,
  launchSurpriseExplosion,
} from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

const CANDLE_POSITIONS: Array<[number, number, number]> = [
  [0, 1.48, 0.42],
  [0.4, 1.48, 0.13],
  [0.25, 1.48, -0.34],
  [-0.25, 1.48, -0.34],
  [-0.4, 1.48, 0.13],
];

const CANDLE_COLORS = ['#ff4d94', '#38bdf8', '#fbbf24', '#a855f7', '#34d399'];

function Candle3D({
  position,
  color,
  lit,
  recentlyBlown,
  onClick,
}: {
  position: [number, number, number];
  color: string;
  lit: boolean;
  recentlyBlown: boolean;
  onClick: () => void;
}) {
  const flameRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const smokeRef = useRef<THREE.Group>(null);
  const smokeStart = useRef<number>(0);

  useEffect(() => {
    if (recentlyBlown) {
      smokeStart.current = performance.now();
    }
  }, [recentlyBlown]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (flameRef.current && lit) {
      flameRef.current.scale.y = 1 + Math.sin(t * 14 + position[0] * 10) * 0.18;
      flameRef.current.scale.x = 1 + Math.cos(t * 11 + position[2] * 8) * 0.08;
      flameRef.current.rotation.z = Math.sin(t * 9) * 0.12;
    }
    if (lightRef.current) {
      lightRef.current.intensity = lit ? 1.5 + Math.sin(t * 13) * 0.35 : 0;
    }
    if (smokeRef.current && recentlyBlown) {
      const elapsed = (performance.now() - smokeStart.current) / 1000;
      smokeRef.current.position.y = 0.42 + elapsed * 0.65;
      smokeRef.current.position.x = Math.sin(elapsed * 4) * 0.06;
      smokeRef.current.visible = elapsed < 1.8;
    }
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Candle body */}
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.36, 16]} />
        <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.7} />
      </mesh>
      {/* White stripe accent */}
      <mesh position={[0, 0.2, 0]}>
        <torusGeometry args={[0.046, 0.008, 8, 20]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* Wick */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.06, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Animated Flame */}
      {lit && (
        <group position={[0, 0.47, 0]}>
          <mesh ref={flameRef}>
            <coneGeometry args={[0.045, 0.14, 16]} />
            <meshBasicMaterial color="#fbbf24" />
          </mesh>
          <mesh scale={[0.55, 0.65, 0.55]} position={[0, -0.02, 0]}>
            <coneGeometry args={[0.04, 0.12, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight ref={lightRef} color="#fde047" distance={2.5} />
        </group>
      )}

      {/* Wispy smoke on blow-out */}
      {!lit && recentlyBlown && (
        <group ref={smokeRef} position={[0, 0.42, 0]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color="#cbd5e1" transparent opacity={0.45} />
          </mesh>
          <mesh position={[0.03, 0.1, 0]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color="#e2e8f0" transparent opacity={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function BirthdayCakeMesh({
  litStates,
  blownFlags,
  cakeCut,
  onCakeTap,
  onToggleCandle,
}: {
  litStates: boolean[];
  blownFlags: boolean[];
  cakeCut: boolean;
  onCakeTap: () => void;
  onToggleCandle: (idx: number) => void;
}) {
  const cakeGroup = useRef<THREE.Group>(null);
  const sliceRef = useRef<THREE.Group>(null);

  const sprinkles = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; rot: [number, number, number]; col: string }> = [];
    const cols = ['#ff4d94', '#fde047', '#38bdf8', '#34d399', '#ffffff', '#f97316'];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const tier = i % 2 === 0 ? 1 : 0;
      const r = tier === 0 ? 1.38 : 1.02;
      const y = tier === 0 ? 0.12 + ((i * 7) % 5) * 0.08 : 0.72 + ((i * 3) % 5) * 0.07;
      items.push({
        pos: [Math.cos(a) * r, y, Math.sin(a) * r],
        rot: [i * 0.5, i * 0.9, i * 0.3],
        col: cols[i % cols.length],
      });
    }
    return items;
  }, []);

  const pearlsBottom = useMemo(() => {
    return Array.from({ length: 24 }).map((_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return [Math.cos(a) * 1.38, -0.02, Math.sin(a) * 1.38] as [number, number, number];
    });
  }, []);

  const pearlsTop = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return [Math.cos(a) * 1.01, 0.58, Math.sin(a) * 1.01] as [number, number, number];
    });
  }, []);

  useFrame((state, delta) => {
    if (cakeGroup.current) {
      cakeGroup.current.rotation.y += delta * 0.18;
      cakeGroup.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.04;
    }
    if (sliceRef.current) {
      const targetX = cakeCut ? 1.85 : 0.72;
      const targetY = cakeCut ? -0.18 : 0.18;
      sliceRef.current.position.x = THREE.MathUtils.lerp(sliceRef.current.position.x, targetX, 0.09);
      sliceRef.current.position.y = THREE.MathUtils.lerp(sliceRef.current.position.y, targetY, 0.09);
      sliceRef.current.scale.setScalar(
        THREE.MathUtils.lerp(sliceRef.current.scale.x, cakeCut ? 1 : 0.001, 0.12)
      );
    }
  });

  return (
    <group ref={cakeGroup} position={[0, -0.45, 0]} onClick={onCakeTap}>
      {/* Golden pedestal stand */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <cylinderGeometry args={[1.62, 1.68, 0.12, 48]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.18} />
      </mesh>
      <mesh position={[0, -0.52, 0]}>
        <cylinderGeometry args={[0.32, 0.65, 0.5, 32]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.82} roughness={0.22} />
      </mesh>

      {/* Bottom Tier (Strawberry Pink Glossy Frosting) */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.36, 1.38, 0.62, 48]} />
        <meshPhysicalMaterial
          color="#ff4d94"
          roughness={0.26}
          clearcoat={0.75}
          clearcoatRoughness={0.15}
        />
      </mesh>

      {/* Middle Tier (Sky Turquoise Frosting) */}
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.0, 1.02, 0.55, 48]} />
        <meshPhysicalMaterial
          color="#38bdf8"
          roughness={0.24}
          clearcoat={0.8}
          clearcoatRoughness={0.15}
        />
      </mesh>

      {/* Top Tier (Lavender Cream Frosting) */}
      <mesh position={[0, 1.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.68, 0.7, 0.4, 48]} />
        <meshPhysicalMaterial
          color="#c084fc"
          roughness={0.22}
          clearcoat={0.85}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* White chocolate glaze topping on top tier */}
      <mesh position={[0, 1.48, 0]}>
        <cylinderGeometry args={[0.69, 0.7, 0.06, 48]} />
        <meshPhysicalMaterial color="#fffbeb" roughness={0.15} clearcoat={0.95} />
      </mesh>

      {/* Decorative frosting pearls */}
      {pearlsBottom.map((pos, i) => (
        <mesh key={`pb-${i}`} position={pos}>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial color="#fffbeb" roughness={0.25} />
        </mesh>
      ))}
      {pearlsTop.map((pos, i) => (
        <mesh key={`pt-${i}`} position={pos}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#fde047" roughness={0.22} />
        </mesh>
      ))}

      {/* Colorful sprinkles */}
      {sprinkles.map((sp, i) => (
        <mesh key={`sp-${i}`} position={sp.pos} rotation={sp.rot}>
          <capsuleGeometry args={[0.018, 0.05, 4, 8]} />
          <meshStandardMaterial color={sp.col} roughness={0.25} />
        </mesh>
      ))}

      {/* Celebratory Cut Slice sliding out */}
      <group ref={sliceRef} position={[0.72, 0.18, 0.65]} scale={0.001}>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.42, 0.34, 0.04, 24]} />
          <meshStandardMaterial color="#fef08a" metalness={0.7} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.08, 0]} rotation={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.32, 3]} />
          <meshPhysicalMaterial color="#ff4d94" roughness={0.28} clearcoat={0.7} />
        </mesh>
        <mesh position={[0, 0.25, 0]} rotation={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.08, 3]} />
          <meshStandardMaterial color="#fffbeb" />
        </mesh>
      </group>

      {/* 5 Interactive 3D Candles */}
      {CANDLE_POSITIONS.map((pos, idx) => (
        <Candle3D
          key={idx}
          position={pos}
          color={CANDLE_COLORS[idx % CANDLE_COLORS.length]}
          lit={litStates[idx]}
          recentlyBlown={blownFlags[idx]}
          onClick={() => onToggleCandle(idx)}
        />
      ))}
    </group>
  );
}

export const CakeFireworksSection: React.FC<{
  reducedMotion: boolean;
  isPageVisible: boolean;
  isLowPower: boolean;
  onReplayAll: () => void;
}> = ({ reducedMotion, isPageVisible, isLowPower, onReplayAll }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  const [litStates, setLitStates] = useState<boolean[]>([false, false, false, false, false]);
  const [blownFlags, setBlownFlags] = useState<boolean[]>([false, false, false, false, false]);
  const [hasLitOnce, setHasLitOnce] = useState(false);
  const [wishRevealed, setWishRevealed] = useState(false);
  const [cakeCut, setCakeCut] = useState(false);
  const [micListening, setMicListening] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const anyLit = litStates.some(Boolean);
  const allLit = litStates.every(Boolean);

  const lightAllCandles = () => {
    soundEngine.playSparkle(3);
    setHasLitOnce(true);
    setWishRevealed(false);
    setBlownFlags([false, false, false, false, false]);
    CANDLE_POSITIONS.forEach((_, idx) => {
      window.setTimeout(() => {
        setLitStates((prev) => prev.map((v, i) => (i === idx ? true : v)));
        soundEngine.playSparkle(idx);
      }, idx * 140);
    });
  };

  const blowOutCandle = (idx: number) => {
    if (!litStates[idx]) {
      // Tap unlit candle lights all if none are lit, or relights this candle
      setLitStates((prev) => prev.map((v, i) => (i === idx ? true : v)));
      setHasLitOnce(true);
      soundEngine.playSparkle(idx);
      return;
    }

    soundEngine.playBlowOut();
    setLitStates((prev) => {
      const next = prev.map((v, i) => (i === idx ? false : v));
      if (hasLitOnce && next.every((v) => !v)) {
        window.setTimeout(() => {
          setWishRevealed(true);
          soundEngine.playUnwrap();
          launchFireworksSalvo();
          launchSurpriseExplosion();
        }, 280);
      }
      return next;
    });
    setBlownFlags((prev) => prev.map((v, i) => (i === idx ? true : v)));
  };

  const blowOutAll = () => {
    if (!anyLit) return;
    soundEngine.playBlowOut();
    setLitStates([false, false, false, false, false]);
    setBlownFlags([true, true, true, true, true]);
    window.setTimeout(() => {
      setWishRevealed(true);
      soundEngine.playUnwrap();
      launchFireworksSalvo();
      launchSurpriseExplosion();
    }, 320);
  };

  const handleCutCake = () => {
    setCakeCut((c) => !c);
    soundEngine.playSparkle(2);
    if (!cakeCut) launchSurpriseExplosion();
  };

  const startMicBlow = async () => {
    if (!anyLit) lightAllCandles();
    if (!navigator.mediaDevices?.getUserMedia) {
      blowOutAll();
      return;
    }
    try {
      setMicListening(true);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const started = performance.now();
      const check = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        if (avg > 42 || performance.now() - started > 5500) {
          stream.getTracks().forEach((t) => t.stop());
          void ctx.close();
          setMicListening(false);
          if (avg > 42) blowOutAll();
          return;
        }
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    } catch {
      setMicListening(false);
      blowOutAll();
    }
  };

  return (
    <section
      id="cake"
      ref={sectionRef}
      onClick={(e) => {
        // Fireworks triggered by clicking anywhere on the celebration backdrop!
        if ((e.target as HTMLElement).closest('button, a, canvas')) return;
        soundEngine.playSparkle(3);
        burstAtScreenPoint(e.clientX, e.clientY);
      }}
      className="relative min-h-screen overflow-hidden bg-[linear-gradient(170deg,#080c24_0%,#190b38_50%,#2b0b42_100%)] py-20 sm:py-28 text-white cursor-crosshair"
    >
      {/* Background Fireworks Canvas */}
      <FireworksCanvas
        active={inView && isPageVisible}
        intense={wishRevealed}
        reducedMotion={reducedMotion}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold text-amber-200 border border-white/20 backdrop-blur-md">
          <Cake className="h-4 w-4 text-pink-400" />
          <span>Section D • Birthday Celebration (Click Sky for Fireworks!)</span>
          <SparkleStarButton size={22} color="#fde047" pitch={5} />
        </div>

        <MaskRevealText>
          <h2 className="mt-4 font-pacifico text-4xl sm:text-6xl rainbow-text">
            Make a Birthday Wish!
          </h2>
        </MaskRevealText>
        <p className="mt-3 font-poppins text-sm sm:text-base text-purple-200 max-w-2xl mx-auto">
          Tap the 3D cake to light all 5 candles, click individual candles (or tap Blow Out) to extinguish them, cut a slice, and ignite the grand fireworks!
        </p>

        {/* 3D Cake Canvas */}
        <div className="relative mx-auto mt-8 h-[370px] sm:h-[440px] w-full max-w-3xl rounded-[2.2rem] glass-premium overflow-hidden border-2 border-white/20 shadow-[0_30px_100px_rgba(236,72,153,0.3)]">
          <WebGLErrorBoundary
            fallback={
              <div className="flex h-full flex-col items-center justify-center p-6">
                <Cake className="h-24 w-24 text-pink-400 animate-bounce" />
                <button
                  type="button"
                  onClick={anyLit ? blowOutAll : lightAllCandles}
                  className="mt-4 rounded-full bg-amber-400 px-6 py-2.5 font-baloo font-bold text-slate-950"
                >
                  {anyLit ? 'Blow Out Candles' : 'Light Candles'}
                </button>
              </div>
            }
          >
            <Canvas
              dpr={isLowPower ? [1, 1.25] : [1, 1.65]}
              camera={{ position: [0, 2.2, 5.2], fov: 42 }}
              frameloop={!inView || reducedMotion || !isPageVisible ? 'demand' : 'always'}
            >
              <ambientLight intensity={0.75} />
              <directionalLight position={[5, 8, 5]} intensity={1.7} color="#fff7ed" />
              <pointLight position={[-4, 3, 3]} intensity={1.5} color="#ff4d94" />
              <pointLight position={[4, 2, -2]} intensity={1.4} color="#38bdf8" />
              <Environment preset="night" />
              {!reducedMotion && (
                <Sparkles
                  count={wishRevealed ? 95 : 40}
                  scale={8}
                  size={2.8}
                  speed={0.45}
                  color="#fde047"
                />
              )}
              <BirthdayCakeMesh
                litStates={litStates}
                blownFlags={blownFlags}
                cakeCut={cakeCut}
                onCakeTap={() => {
                  if (!anyLit) lightAllCandles();
                }}
                onToggleCandle={blowOutCandle}
              />
              <OrbitControls
                enableZoom={false}
                enablePan={false}
                minPolarAngle={Math.PI / 4}
                maxPolarAngle={Math.PI / 2.2}
              />
            </Canvas>
          </WebGLErrorBoundary>

          {/* Status overlay badge */}
          <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/50 px-3.5 py-1 text-xs font-fredoka text-amber-200 backdrop-blur-md border border-white/15">
            {anyLit
              ? `${litStates.filter(Boolean).length}/5 Candles Lit — Click flames or Blow Out!`
              : hasLitOnce
              ? 'All Candles Blown Out — Wish Made! ✨'
              : 'Tap Cake or Click "Light Candles" ↓'}
          </div>
        </div>

        {/* Cake Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
          {!allLit && (
            <button
              type="button"
              onClick={lightAllCandles}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-6 py-3 font-baloo text-base font-bold text-slate-950 shadow-xl hover:scale-105 transition"
            >
              <Flame className="h-5 w-5" />
              <span>Light Candles</span>
            </button>
          )}

          {anyLit && (
            <>
              <button
                type="button"
                onClick={blowOutAll}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 via-cyan-400 to-teal-400 px-6 py-3 font-baloo text-base font-bold text-slate-950 shadow-xl hover:scale-105 transition"
              >
                <Wind className="h-5 w-5" />
                <span>Blow Out Candles</span>
              </button>

              <button
                type="button"
                onClick={startMicBlow}
                className="glass-premium inline-flex items-center gap-2 rounded-full px-5 py-3 font-fredoka text-sm font-semibold text-white hover:bg-white/25 transition"
              >
                <Mic className={`h-4 w-4 ${micListening ? 'text-rose-400 animate-ping' : 'text-sky-300'}`} />
                <span>{micListening ? 'Listening for Blow...' : 'Blow via Mic'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleCutCake}
            className="glass-premium inline-flex items-center gap-2 rounded-full px-6 py-3 font-fredoka text-sm sm:text-base font-semibold text-pink-100 hover:bg-white/25 transition"
          >
            <Scissors className="h-4 w-4 text-pink-400" />
            <span>{cakeCut ? 'Put Slice Back' : 'Cut a Slice of Cake'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUnwrap();
              onReplayAll();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 px-6 py-3 font-baloo text-base font-bold text-white shadow-xl hover:scale-105 transition"
          >
            <RotateCcw className="h-5 w-5" />
            <span>Replay Full Celebration</span>
          </button>
        </div>

        {/* Wish Reveal Banner after blowing out candles */}
        <AnimatePresence>
          {wishRevealed && (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="mx-auto mt-10 max-w-2xl rounded-[2rem] bg-gradient-to-br from-pink-500/30 via-purple-600/30 to-amber-400/30 p-[2px] shadow-2xl"
            >
              <div className="rounded-[1.9rem] bg-[#14072b]/95 p-6 sm:p-8 backdrop-blur-xl">
                <SparkleIcon className="mx-auto h-9 w-9 text-amber-300 animate-spin" />
                <h3 className="mt-2 font-vibes text-4xl sm:text-5xl text-amber-200">
                  Your Birthday Wish Is Sent to the Stars!
                </h3>
                <p className="mt-3 font-dancing text-2xl text-pink-100">
                  “Happy Birthday once again, Swapnil Yadav! May every sunrise bring new triumphs, adventure, laughter, and love.”
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
