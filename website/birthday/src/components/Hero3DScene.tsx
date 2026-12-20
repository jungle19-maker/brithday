import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { WebGLErrorBoundary } from './shared/WebGLErrorBoundary';

const COLORS = ['#ff4d94', '#a855f7', '#38bdf8', '#2dd4bf', '#fbbf24', '#fb7185', '#34d399'];

// Shared reusable Three.js geometries so balloons never duplicate geometry buffers
const HERO_BALLOON_SPHERE = new THREE.SphereGeometry(0.42, 24, 24);
const HERO_BALLOON_KNOT = new THREE.ConeGeometry(0.06, 0.1, 10);
const HERO_BALLOON_STRING = new THREE.CylinderGeometry(0.006, 0.006, 1.45, 6);
const HERO_STRING_MAT = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  transparent: true,
  opacity: 0.65,
});

interface BalloonSpec {
  x: number;
  yStart: number;
  z: number;
  scale: number;
  speed: number;
  phase: number;
  color: string;
}

function SharedBalloonMesh({
  spec,
  mouse,
  material,
}: {
  spec: BalloonSpec;
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  material: THREE.MeshPhysicalMaterial;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y += delta * spec.speed;
    if (ref.current.position.y > 4.8) ref.current.position.y = -4.8;
    const swayX = Math.sin(t * 0.9 + spec.phase) * 0.25;
    ref.current.position.x = THREE.MathUtils.lerp(
      ref.current.position.x,
      spec.x + swayX + mouse.current.x * 0.35,
      0.06
    );
    ref.current.rotation.z = Math.sin(t + spec.phase) * 0.12;
  });

  return (
    <group ref={ref} position={[spec.x, spec.yStart, spec.z]} scale={spec.scale}>
      <mesh geometry={HERO_BALLOON_SPHERE} material={material} scale={[1, 1.18, 1]} />
      <mesh
        geometry={HERO_BALLOON_KNOT}
        material={material}
        position={[0, -0.5, 0]}
        rotation={[Math.PI, 0, 0]}
      />
      <mesh geometry={HERO_BALLOON_STRING} material={HERO_STRING_MAT} position={[0, -1.2, 0]} />
    </group>
  );
}

// Realistic compact 3D Hero Birthday Cake orbiting gently alongside balloons
function HeroMiniCake3D({ celebrateBurst }: { celebrateBurst: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const flameRefs = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (celebrateBurst ? 1.1 : 0.38);
      groupRef.current.position.y = -0.35 + Math.sin(t * 1.6) * 0.08;
    }
    flameRefs.current.forEach((f, idx) => {
      if (!f) return;
      f.scale.y = 1 + Math.sin(t * 14 + idx * 1.4) * 0.22;
    });
  });

  const candleOffsets: Array<[number, number, number]> = [
    [0, 1.02, 0.25],
    [0.24, 1.02, -0.14],
    [-0.24, 1.02, -0.14],
  ];

  return (
    <group ref={groupRef} position={[0, -0.35, 0.6]} scale={1.18}>
      {/* Golden plate */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[1.08, 1.14, 0.09, 36]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.18} />
      </mesh>
      {/* Bottom tier (Rose Pink) */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.92, 0.94, 0.48, 36]} />
        <meshPhysicalMaterial color="#ff4d94" roughness={0.22} clearcoat={0.85} />
      </mesh>
      {/* Middle tier (Sky Turquoise) */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.68, 0.7, 0.4, 36]} />
        <meshPhysicalMaterial color="#38bdf8" roughness={0.2} clearcoat={0.88} />
      </mesh>
      {/* Top tier (Lavender Cream) */}
      <mesh position={[0, 0.89, 0]}>
        <cylinderGeometry args={[0.45, 0.47, 0.28, 32]} />
        <meshPhysicalMaterial color="#c084fc" roughness={0.18} clearcoat={0.9} />
      </mesh>
      {/* White icing glaze */}
      <mesh position={[0, 1.03, 0]}>
        <cylinderGeometry args={[0.46, 0.47, 0.05, 32]} />
        <meshPhysicalMaterial color="#fffbeb" roughness={0.12} clearcoat={0.95} />
      </mesh>

      {/* 3 Lit Candles */}
      {candleOffsets.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.28, 12]} />
            <meshPhysicalMaterial color={COLORS[idx % COLORS.length]} clearcoat={0.8} />
          </mesh>
          <mesh
            ref={(el) => {
              flameRefs.current[idx] = el;
            }}
            position={[0, 0.36, 0]}
          >
            <coneGeometry args={[0.038, 0.12, 12]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 1.5, 0]} color="#fde047" intensity={2.4} distance={4.2} />
    </group>
  );
}

export const Hero3DScene: React.FC<{
  active: boolean;
  reducedMotion: boolean;
  isPageVisible: boolean;
  isLowPower: boolean;
  celebrateBurst: boolean;
}> = ({ active, reducedMotion, isPageVisible, isLowPower, celebrateBurst }) => {
  const mouse = useRef({ x: 0, y: 0 });

  const materials = useMemo(
    () =>
      COLORS.map(
        (color) =>
          new THREE.MeshPhysicalMaterial({
            color,
            roughness: 0.08,
            metalness: 0.05,
            clearcoat: 1,
            clearcoatRoughness: 0.06,
          })
      ),
    []
  );

  const specs = useMemo<BalloonSpec[]>(() => {
    const count = isLowPower ? 6 : 10;
    return Array.from({ length: count }).map((_, i) => ({
      x: (i % 2 === 0 ? -1 : 1) * (2.2 + (i % 3) * 0.85),
      yStart: -3.5 + (i / count) * 7,
      z: -1.8 + (i % 3) * 0.7,
      scale: 0.68 + (i % 3) * 0.14,
      speed: reducedMotion ? 0.03 : 0.28 + (i % 4) * 0.09,
      phase: i * 0.9,
      color: COLORS[i % COLORS.length],
    }));
  }, [isLowPower, reducedMotion]);

  return (
    <div
      onPointerMove={(e) => {
        if (isLowPower) return;
        mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }}
      className="relative h-[240px] sm:h-[290px] w-full max-w-[540px] mx-auto"
    >
      <WebGLErrorBoundary
        fallback={
          <div className="flex h-full items-center justify-center rounded-3xl bg-white/40 backdrop-blur-md border border-white">
            <span className="font-pacifico text-3xl text-pink-600">3 January Cake ✨</span>
          </div>
        }
      >
        <Canvas
          dpr={isLowPower ? [1, 1.25] : [1, 1.6]}
          camera={{ position: [0, 0.8, 5.2], fov: 44 }}
          frameloop={!active || reducedMotion || !isPageVisible ? 'demand' : 'always'}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[4, 7, 5]} intensity={1.85} color="#fffbeb" />
          <pointLight position={[-4, 2, 3]} intensity={1.4} color="#ff4d94" />
          <pointLight position={[4, -1, 3]} intensity={1.3} color="#38bdf8" />
          <Environment preset="sunset" />
          {!reducedMotion && (
            <Sparkles count={isLowPower ? 18 : 36} scale={9} size={2.2} speed={0.35} color="#fde047" />
          )}
          <HeroMiniCake3D celebrateBurst={celebrateBurst} />
          {specs.map((spec, idx) => (
            <SharedBalloonMesh
              key={idx}
              spec={spec}
              mouse={mouse}
              material={materials[idx % materials.length]}
            />
          ))}
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};
