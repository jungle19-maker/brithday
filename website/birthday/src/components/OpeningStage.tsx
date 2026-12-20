import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import { CalendarHeart, Gift, Volume2, VolumeX, Sparkles as SparkleIcon } from 'lucide-react';
import celebrationBurstData from '../assets/lottie/celebration-burst.json';
import { WebGLErrorBoundary } from './shared/WebGLErrorBoundary';
import { LetterBounceHeading, TypewriterWishes } from './shared/AnimatedTypography';
import { launchSurpriseExplosion } from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

interface OpeningStageProps {
  onEnter: () => void;
  reducedMotion: boolean;
  isPageVisible: boolean;
  isLowPower: boolean;
}

const BALLOON_PALETTE = [
  '#ff4d94',
  '#a855f7',
  '#38bdf8',
  '#2ec4b6',
  '#fbbf24',
  '#fb7185',
  '#34d399',
  '#f97316',
];

const SHARED_SPHERE = new THREE.SphereGeometry(0.42, 24, 24);
const SHARED_KNOT = new THREE.ConeGeometry(0.06, 0.1, 12);
const SHARED_STRING = new THREE.CylinderGeometry(0.006, 0.006, 1.5, 6);
const SHARED_STRING_MAT = new THREE.MeshStandardMaterial({
  color: '#f8fafc',
  transparent: true,
  opacity: 0.55,
});

function GlossyBalloon3D({
  position,
  color,
  scale = 1,
  speed = 1,
  opening,
}: {
  position: [number, number, number];
  color: string;
  scale?: number;
  speed?: number;
  opening: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.08,
        metalness: 0.06,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        ior: 1.45,
        reflectivity: 0.9,
      }),
    [color]
  );

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime * speed + offset;
    if (opening) {
      group.current.position.y += delta * (4.8 + scale * 1.4);
      group.current.position.x += Math.sin(t * 2) * delta * 1.1;
      group.current.rotation.z += delta * 0.6;
    } else {
      group.current.position.y = position[1] + Math.sin(t) * 0.35;
      group.current.position.x = position[0] + Math.cos(t * 0.7) * 0.18;
      group.current.rotation.z = Math.sin(t * 0.8) * 0.12;
      group.current.rotation.y += delta * 0.35;
    }
  });

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh geometry={SHARED_SPHERE} material={mat} scale={[1, 1.18, 1]} />
      <mesh
        geometry={SHARED_KNOT}
        material={mat}
        position={[0, -0.5, 0]}
        rotation={[Math.PI, 0, 0]}
      />
      <mesh geometry={SHARED_STRING} material={SHARED_STRING_MAT} position={[0, -1.25, 0]} />
    </group>
  );
}

function GiftBox3D({
  opening,
  onBoxClick,
  pointer,
}: {
  opening: boolean;
  onBoxClick: () => void;
  pointer: { x: number; y: number };
}) {
  const rootRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.PointLight>(null);
  const burstRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (rootRef.current) {
      const targetRotY = opening
        ? rootRef.current.rotation.y + delta * 2.8
        : Math.sin(t * 0.7) * 0.35 + pointer.x * 0.45;
      const targetRotX = opening ? 0.15 : 0.22 + pointer.y * 0.22;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        opening ? 0.2 : 0.08
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        0.08
      );
      const targetScale = hovered && !opening ? 1.07 : opening ? 1.14 : 1.0;
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, 0.1)
      );
    }

    if (lidRef.current) {
      if (opening) {
        lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, 2.35, 0.08);
        lidRef.current.position.z = THREE.MathUtils.lerp(lidRef.current.position.z, -1.1, 0.08);
        lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, -1.05, 0.09);
        lidRef.current.rotation.z = THREE.MathUtils.lerp(lidRef.current.rotation.z, 0.35, 0.09);
      } else {
        lidRef.current.position.y = 0.78 + Math.sin(t * 2.5) * 0.025;
      }
    }

    if (glowRef.current) {
      glowRef.current.intensity = THREE.MathUtils.lerp(
        glowRef.current.intensity,
        opening ? 14 : hovered ? 4 : 1.5,
        0.08
      );
    }

    if (burstRef.current && opening) {
      burstRef.current.position.y += delta * 2.6;
      burstRef.current.rotation.y += delta * 2.4;
      burstRef.current.scale.setScalar(
        THREE.MathUtils.lerp(burstRef.current.scale.x, 1.55, 0.08)
      );
    }
  });

  return (
    <Float speed={opening ? 0.5 : 2.1} rotationIntensity={0.18} floatIntensity={0.45}>
      <group
        ref={rootRef}
        onClick={(e) => {
          e.stopPropagation();
          onBoxClick();
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[1.65, 1.45, 1.65]} />
          <meshPhysicalMaterial
            color="#e11d74"
            roughness={0.22}
            metalness={0.18}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
          />
        </mesh>

        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[1.69, 1.46, 0.28]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[0.28, 1.46, 1.69]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.78} roughness={0.22} />
        </mesh>

        <pointLight ref={glowRef} position={[0, 0.65, 0]} color="#fde047" distance={8} />

        {opening && (
          <group ref={burstRef} position={[0, 0.3, 0]} scale={0.3}>
            {[
              { pos: [0, 0.5, 0] as [number, number, number], col: '#38bdf8' },
              { pos: [-0.5, 0.8, 0.2] as [number, number, number], col: '#fbbf24' },
              { pos: [0.5, 0.7, -0.2] as [number, number, number], col: '#a855f7' },
              { pos: [0.1, 1.0, 0.4] as [number, number, number], col: '#34d399' },
            ].map((orb, i) => (
              <mesh key={i} position={orb.pos}>
                <sphereGeometry args={[0.22, 18, 18]} />
                <meshPhysicalMaterial
                  color={orb.col}
                  emissive={orb.col}
                  emissiveIntensity={0.65}
                  clearcoat={1}
                  roughness={0.1}
                />
              </mesh>
            ))}
          </group>
        )}

        <group ref={lidRef} position={[0, 0.78, 0]}>
          <mesh>
            <boxGeometry args={[1.82, 0.34, 1.82]} />
            <meshPhysicalMaterial
              color="#be185d"
              roughness={0.18}
              metalness={0.24}
              clearcoat={1}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[1.85, 0.36, 0.3]} />
            <meshStandardMaterial color="#fcd34d" metalness={0.85} roughness={0.18} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.3, 0.36, 1.85]} />
            <meshStandardMaterial color="#fcd34d" metalness={0.85} roughness={0.18} />
          </mesh>

          <mesh position={[-0.26, 0.3, 0]} rotation={[0, 0, 0.55]}>
            <torusGeometry args={[0.26, 0.085, 14, 28]} />
            <meshStandardMaterial color="#fde047" metalness={0.82} roughness={0.18} />
          </mesh>
          <mesh position={[0.26, 0.3, 0]} rotation={[0, 0, -0.55]}>
            <torusGeometry args={[0.26, 0.085, 14, 28]} />
            <meshStandardMaterial color="#fde047" metalness={0.82} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.3, -0.26]} rotation={[0.55, 0, 0]}>
            <torusGeometry args={[0.24, 0.08, 14, 28]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.82} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.3, 0.26]} rotation={[-0.55, 0, 0]}>
            <torusGeometry args={[0.24, 0.08, 14, 28]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.82} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.14, 18, 18]} />
            <meshStandardMaterial color="#fef08a" metalness={0.85} roughness={0.15} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

const FLOATING_BALLOONS_DATA = [
  { pos: [-3.4, -0.8, -1.5] as [number, number, number], col: BALLOON_PALETTE[0], scale: 1.05, speed: 1.0 },
  { pos: [-2.6, 1.4, -2.1] as [number, number, number], col: BALLOON_PALETTE[2], scale: 0.9, speed: 1.2 },
  { pos: [3.2, -0.5, -1.4] as [number, number, number], col: BALLOON_PALETTE[1], scale: 1.1, speed: 0.95 },
  { pos: [2.7, 1.5, -2.2] as [number, number, number], col: BALLOON_PALETTE[4], scale: 0.92, speed: 1.15 },
  { pos: [-4.2, 0.7, -2.8] as [number, number, number], col: BALLOON_PALETTE[3], scale: 0.85, speed: 1.3 },
  { pos: [4.1, 0.6, -2.6] as [number, number, number], col: BALLOON_PALETTE[6], scale: 0.88, speed: 1.1 },
  { pos: [-1.7, -1.9, -2.4] as [number, number, number], col: BALLOON_PALETTE[5], scale: 0.78, speed: 1.25 },
  { pos: [1.9, -1.8, -2.5] as [number, number, number], col: BALLOON_PALETTE[7], scale: 0.8, speed: 1.05 },
];

export const OpeningStage: React.FC<OpeningStageProps> = ({
  onEnter,
  reducedMotion,
  isPageVisible,
  isLowPower,
}) => {
  const [opening, setOpening] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [muted, setMuted] = useState(false);

  const handleOpenSurprise = () => {
    if (opening) return;
    setOpening(true);
    if (!muted) {
      soundEngine.startMusic();
      soundEngine.playUnwrap();
    }
    launchSurpriseExplosion();

    window.setTimeout(() => {
      setExiting(true);
    }, 1500);

    window.setTimeout(() => {
      onEnter();
    }, 2150);
  };

  const handleTogglePreSound = () => {
    soundEngine.toggleMute();
    setMuted((m) => !m);
  };

  const visibleBalloons = isLowPower
    ? FLOATING_BALLOONS_DATA.slice(0, 4)
    : FLOATING_BALLOONS_DATA;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        animate={exiting ? { opacity: 0, scale: 1.05 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: 'easeInOut' }}
        onPointerMove={(e) => {
          if (isLowPower) return;
          const x = (e.clientX / window.innerWidth - 0.5) * 2;
          const y = (e.clientY / window.innerHeight - 0.5) * 2;
          setPointer({ x, y });
        }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-y-auto overflow-x-hidden bg-[radial-gradient(circle_at_20%_20%,#3b1768_0%,#1c0b38_46%,#0c051d_100%)] px-4 py-4 sm:py-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-pink-500/25 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-sky-400/20 blur-[120px]"
        />

        {/* Top bar */}
        <div className="relative z-20 flex w-full max-w-6xl items-center justify-between gap-2.5">
          <div className="glass-premium inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] sm:text-sm font-fredoka text-amber-200 whitespace-nowrap">
            <CalendarHeart className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-pink-300 shrink-0" />
            <span>3 January • 3D Birthday Cinema</span>
          </div>

          <button
            type="button"
            onClick={handleTogglePreSound}
            className="glass-premium inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-sm font-poppins text-white hover:bg-white/25 transition whitespace-nowrap shrink-0"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-pink-300" />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-300" />
            )}
            <span>{muted ? 'Audio Muted' : 'Audio Ready'}</span>
          </button>
        </div>

        {/* Center 3D Gift & Typography */}
        <div className="relative z-10 flex w-full max-w-5xl flex-1 flex-col items-center justify-center text-center my-2">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-1 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300/25 via-pink-500/25 to-amber-300/25 px-4 py-1 border border-amber-300/45 shadow-lg"
          >
            <SparkleIcon className="h-3.5 w-3.5 text-amber-300" />
            <span className="font-baloo text-xs sm:text-sm font-extrabold tracking-widest text-amber-200">
              3 JANUARY CELEBRATION
            </span>
          </motion.div>

          <h1 className="font-pacifico text-[2.45rem] sm:text-6xl md:text-7xl leading-tight drop-shadow-[0_10px_30px_rgba(236,72,153,0.45)]">
            <LetterBounceHeading text="Happy Birthday" className="rainbow-text" />
          </h1>

          <div className="mt-1 font-fredoka text-base sm:text-2xl tracking-wide text-sky-200 min-h-[1.8rem]">
            <TypewriterWishes
              phrases={[
                'A Special Day, A Beautiful Celebration!',
                '3 January • Celebrating Swapnil Yadav',
                'Unwrap 3D Gifts • Pop Balloons • Make a Wish!',
              ]}
            />
          </div>

          <div className="relative mt-1 h-[min(36vh,280px)] min-h-[200px] w-full max-w-[660px] sm:h-[min(41vh,340px)] cursor-pointer">
            <WebGLErrorBoundary
              fallback={
                <button
                  type="button"
                  onClick={handleOpenSurprise}
                  className="mx-auto mt-8 flex h-52 w-52 flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 shadow-2xl border-4 border-amber-300 transition-transform hover:scale-105"
                >
                  <Gift className="h-20 w-20 text-amber-200 animate-bounce" />
                  <span className="mt-2 font-fredoka text-lg text-white">Tap Gift Box!</span>
                </button>
              }
            >
              <Canvas
                dpr={isLowPower ? [1, 1.25] : [1, 1.6]}
                camera={{ position: [0, 0.55, 6.2], fov: 44 }}
                frameloop={reducedMotion || !isPageVisible ? 'demand' : 'always'}
              >
                <ambientLight intensity={0.75} />
                <directionalLight position={[5, 8, 5]} intensity={1.9} color="#fff7ed" />
                <pointLight position={[-4, 2, 3]} intensity={1.8} color="#f472b6" />
                <pointLight position={[4, -1, 3]} intensity={1.6} color="#38bdf8" />
                <Environment preset="city" />
                <Sparkles
                  count={reducedMotion ? 12 : isLowPower ? 24 : 50}
                  scale={8}
                  size={2.5}
                  speed={0.45}
                  color="#fde047"
                />
                <GiftBox3D
                  opening={opening}
                  onBoxClick={handleOpenSurprise}
                  pointer={pointer}
                />
                {visibleBalloons.map((b, idx) => (
                  <GlossyBalloon3D
                    key={idx}
                    position={b.pos}
                    color={b.col}
                    scale={b.scale}
                    speed={b.speed}
                    opening={opening}
                  />
                ))}
              </Canvas>
            </WebGLErrorBoundary>

            {opening && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <Lottie
                  animationData={celebrationBurstData}
                  loop={false}
                  className="h-72 w-72 sm:h-96 sm:w-96"
                />
              </div>
            )}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="relative z-20 flex flex-col items-center gap-2.5">
          <motion.button
            type="button"
            onClick={handleOpenSurprise}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            className="animate-pulse-glow group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-pink-500 via-amber-400 to-sky-400 p-[2px] shadow-2xl"
          >
            <span className="flex items-center gap-3 rounded-full bg-[#190934]/90 px-7 py-3 sm:px-9 sm:py-3.5 font-baloo text-base sm:text-xl font-bold text-white transition group-hover:bg-transparent group-hover:text-slate-950">
              <Gift className="h-5 w-5 sm:h-6 sm:w-6 text-amber-300 group-hover:text-slate-950 transition" />
              <span>{opening ? 'Unwrapping 3 January Magic...' : 'Open Your Birthday Surprise'}</span>
            </span>
          </motion.button>
          <p className="text-xs sm:text-sm text-purple-200/80 font-poppins">
            Click the 3D gift box or button to launch music, balloons & surprises
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
