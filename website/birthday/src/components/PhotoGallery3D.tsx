import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Eye,
} from 'lucide-react';
import {
  CUBE_PHOTOS,
  CURATED_PHOTOS,
  type CuratedPhoto,
  type PhotoChapter,
} from '../data/celebrationData';
import { TiltCard3D } from './shared/TiltCard3D';
import { BlurUpImage } from './shared/BlurUpImage';
import { MaskRevealText, SparkleStarButton } from './shared/AnimatedTypography';
import { burstAtScreenPoint, launchSurpriseExplosion } from '../utils/confettiFX';
import { soundEngine } from '../utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

type FilterMode = 'featured' | 'all' | PhotoChapter;

export const PhotoGallery3D: React.FC<{
  reducedMotion: boolean;
  isPageVisible: boolean;
}> = ({ reducedMotion, isPageVisible }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const [filter, setFilter] = useState<FilterMode>('featured');
  const [showAllCount, setShowAllCount] = useState(12);

  // Hidden Memories Surprise Reveal
  const [hiddenVaultOpen, setHiddenVaultOpen] = useState(false);
  const [secretOffset, setSecretOffset] = useState(25);

  // 3D Carousel index
  const [carouselIdx, setCarouselIdx] = useState(0);
  const swipeStart = useRef<number | null>(null);

  // 3D Rotating Photo Cube rotation
  const [cubeRot, setCubeRot] = useState({ x: -14, y: 24 });
  const [cubePaused, setCubePaused] = useState(false);
  const cubeDrag = useRef<{ x: number; y: number; rx: number; ry: number; moved: boolean } | null>(
    null
  );

  // Lightbox state (loads high-res src only when opened)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const lightboxSwipe = useRef<number | null>(null);

  const carouselPhotos = useMemo(() => {
    const featuredIds = new Set([
      'photo-066',
      'photo-009',
      'photo-012',
      'photo-013',
      'photo-087',
      'photo-040',
      'photo-041',
      'photo-050',
      'photo-072',
      'photo-053',
      'photo-023',
      'photo-032',
    ]);
    const top = CURATED_PHOTOS.filter((p) => featuredIds.has(p.id));
    return top.length >= 8 ? top : CURATED_PHOTOS.slice(0, 12);
  }, []);

  // Floating photo bubbles selection (6 distinct portraits/landmarks)
  const bubblePhotos = useMemo(() => {
    return [
      CURATED_PHOTOS[11],
      CURATED_PHOTOS[39],
      CURATED_PHOTOS[65],
      CURATED_PHOTOS[86],
      CURATED_PHOTOS[49],
      CURATED_PHOTOS[71],
    ].filter(Boolean);
  }, []);

  const secretMemories = useMemo(() => {
    return CURATED_PHOTOS.slice(secretOffset, secretOffset + 4);
  }, [secretOffset]);

  const filteredPhotos = useMemo(() => {
    if (filter === 'featured') return CURATED_PHOTOS.slice(0, 12);
    if (filter === 'all') return CURATED_PHOTOS;
    return CURATED_PHOTOS.filter((p) => p.chapter === filter);
  }, [filter]);

  const visibleGridPhotos = filteredPhotos.slice(0, showAllCount);

  // GSAP directional scroll reveal on gallery grid
  useEffect(() => {
    if (reducedMotion || !gridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.memory-grid-card',
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.05,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 85%',
            once: true,
          },
        }
      );
    }, gridRef);
    return () => ctx.revert();
  }, [reducedMotion, filter]);

  // Auto-spin 3D Photo Cube smoothly
  useEffect(() => {
    if (reducedMotion || cubePaused || !isPageVisible) return;
    const id = window.setInterval(() => {
      setCubeRot((prev) => ({ x: prev.x, y: prev.y + 0.55 }));
    }, 32);
    return () => clearInterval(id);
  }, [reducedMotion, cubePaused, isPageVisible]);

  // Keyboard support for Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setZoom(1);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % CURATED_PHOTOS.length));
        setZoom(1);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + CURATED_PHOTOS.length) % CURATED_PHOTOS.length
        );
        setZoom(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex]);

  const openInLightbox = (photo: CuratedPhoto) => {
    const idx = CURATED_PHOTOS.findIndex((p) => p.id === photo.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
    setZoom(1);
    soundEngine.playSparkle(1);
  };

  const shiftCarousel = (delta: number) => {
    setCarouselIdx((prev) => (prev + delta + carouselPhotos.length) % carouselPhotos.length);
    soundEngine.playSparkle(delta > 0 ? 2 : 0);
  };

  const triggerHiddenSurprise = (e: React.MouseEvent) => {
    soundEngine.playUnwrap();
    burstAtScreenPoint(e.clientX, e.clientY);
    launchSurpriseExplosion();
    setHiddenVaultOpen(true);
    setSecretOffset((prev) => (prev + 7) % Math.max(1, CURATED_PHOTOS.length - 5));
  };

  const activeLightboxPhoto = lightboxIndex !== null ? CURATED_PHOTOS[lightboxIndex] : null;

  return (
    <section
      id="memories"
      ref={sectionRef}
      className="relative overflow-hidden bg-[linear-gradient(160deg,#fff1f5_0%,#ffe4d6_38%,#fef2f2_68%,#f3e8ff_100%)] py-20 sm:py-28 text-slate-900"
    >
      {/* Hidden SVG clipPath with objectBoundingBox so heart frame adapts cleanly to any aspect ratio */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="heart-clip-responsive" clipPathUnits="objectBoundingBox">
            <path d="M 0.5,0.92 C 0.5,0.92 0.06,0.64 0.06,0.32 C 0.06,0.14 0.20,0.03 0.34,0.03 C 0.43,0.03 0.48,0.09 0.50,0.15 C 0.52,0.09 0.57,0.03 0.66,0.03 C 0.80,0.03 0.94,0.14 0.94,0.32 C 0.94,0.64 0.5,0.92 0.5,0.92 Z" />
          </clipPath>
        </defs>
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-10 h-80 w-80 rounded-full bg-rose-300/35 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 left-4 h-80 w-80 rounded-full bg-purple-300/30 blur-[95px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold text-rose-600 shadow border border-rose-200">
            <Camera className="h-4 w-4" />
            <span>Section A • Birthday Memories ({CURATED_PHOTOS.length} Real Photos)</span>
            <SparkleStarButton size={22} color="#ec4899" pitch={3} />
          </div>

          <MaskRevealText>
            <h2 className="mt-4 font-pacifico text-4xl sm:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-fuchsia-600 to-amber-500">
              Birthday Memories
            </h2>
          </MaskRevealText>
          <p className="mt-3 font-poppins text-sm sm:text-base text-slate-700">
            Swipe the 3D carousel, spin the 6-face photo cube, tap floating photo bubbles, or unlock hidden snapshot surprises!
          </p>

          {/* Surprise Button Revealing Hidden Memories */}
          <div className="mt-5">
            <button
              type="button"
              onClick={triggerHiddenSurprise}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600 px-6 py-2.5 text-xs sm:text-sm font-fredoka font-semibold text-white shadow-xl hover:scale-105 transition"
            >
              <Eye className="h-4 w-4" />
              <span>
                {hiddenVaultOpen ? 'Shuffle Hidden Memories ✨' : 'Reveal Hidden Memories Surprise'}
              </span>
            </button>
          </div>
        </div>

        {/* Hidden Memories Reveal Drawer */}
        <AnimatePresence>
          {hiddenVaultOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-8 overflow-hidden"
            >
              <div className="glass-light rounded-[2rem] p-5 sm:p-6 border-2 border-amber-300 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-dancing text-2xl font-bold text-rose-700">
                    Hidden Memory Spotlight Unlocked!
                  </span>
                  <button
                    type="button"
                    onClick={() => setHiddenVaultOpen(false)}
                    aria-label="Hide secret memories"
                    className="rounded-full bg-white p-1.5 text-slate-600 shadow hover:bg-rose-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {secretMemories.map((photo, idx) => (
                    <motion.div
                      key={photo.id}
                      initial={{ opacity: 0, x: idx % 2 === 0 ? -24 : 24, rotate: idx % 2 === 0 ? -4 : 4 }}
                      animate={{ opacity: 1, x: 0, rotate: 0 }}
                      transition={{ duration: 0.45, delay: idx * 0.08 }}
                      onClick={() => openInLightbox(photo)}
                      className="cursor-pointer rounded-2xl bg-white p-2 shadow-lg hover:scale-105 transition"
                    >
                      <div className="aspect-[4/5] overflow-hidden rounded-xl">
                        <BlurUpImage
                          src={photo.thumbSrc}
                          blurDataUrl={photo.blurDataUrl}
                          alt={photo.title}
                          width={photo.width}
                          height={photo.height}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="mt-1.5 text-center font-fredoka text-xs font-semibold text-slate-800 truncate">
                        {photo.title}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Photo Bubbles Strip */}
        <div className="mt-12">
          <p className="text-center font-fredoka text-xs uppercase tracking-widest text-purple-700 mb-5">
            Floating Photo Bubbles • Tap any bubble to view
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7">
            {bubblePhotos.map((photo, idx) => (
              <motion.button
                key={`bubble-${photo.id}`}
                type="button"
                onClick={() => openInLightbox(photo)}
                animate={
                  reducedMotion
                    ? undefined
                    : {
                        y: [0, idx % 2 === 0 ? -12 : 12, 0],
                      }
                }
                transition={{
                  duration: 3.8 + idx * 0.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={{ scale: 1.12 }}
                className="group relative h-24 w-24 sm:h-28 sm:w-28 rounded-full p-1 bg-gradient-to-br from-pink-400 via-sky-300 to-purple-400 shadow-[0_14px_30px_rgba(236,72,153,0.28)]"
                aria-label={`Open ${photo.title}`}
              >
                <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-white/90">
                  <BlurUpImage
                    src={photo.thumbSrc}
                    blurDataUrl={photo.blurDataUrl}
                    alt={photo.title}
                    width={photo.width}
                    height={photo.height}
                    className="h-full w-full object-cover"
                  />
                  {/* Iridescent bubble sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0)_52%)]"
                  />
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* 1. 3D Perspective Swipeable Carousel + 3D Rotating Cube Row */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8">
            <div className="glass-light rounded-[2rem] p-4 sm:p-7 shadow-2xl border border-white">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="font-fredoka text-xs uppercase tracking-widest text-pink-600">
                    3D Rotating Birthday Carousel
                  </span>
                  <h3 className="font-playfair text-xl sm:text-2xl font-bold text-slate-900">
                    {carouselPhotos[carouselIdx]?.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => shiftCarousel(-1)}
                    aria-label="Previous photo"
                    className="rounded-full bg-white p-2.5 shadow hover:bg-pink-50 transition"
                  >
                    <ChevronLeft className="h-5 w-5 text-pink-600" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftCarousel(1)}
                    aria-label="Next photo"
                    className="rounded-full bg-white p-2.5 shadow hover:bg-pink-50 transition"
                  >
                    <ChevronRight className="h-5 w-5 text-pink-600" />
                  </button>
                </div>
              </div>

              <div
                onPointerDown={(e) => {
                  swipeStart.current = e.clientX;
                }}
                onPointerUp={(e) => {
                  if (swipeStart.current === null) return;
                  const diff = e.clientX - swipeStart.current;
                  swipeStart.current = null;
                  if (Math.abs(diff) > 36) shiftCarousel(diff < 0 ? 1 : -1);
                }}
                style={{ touchAction: 'pan-y' }}
                className="relative h-[340px] sm:h-[400px] w-full overflow-hidden flex items-center justify-center perspective-1200 select-none cursor-grab active:cursor-grabbing"
              >
                {carouselPhotos.map((photo, idx) => {
                  const len = carouselPhotos.length;
                  let offset = idx - carouselIdx;
                  if (offset > len / 2) offset -= len;
                  if (offset < -len / 2) offset += len;
                  const abs = Math.abs(offset);
                  if (abs > 2) return null;

                  const isCenter = offset === 0;
                  return (
                    <motion.div
                      key={photo.id}
                      animate={{
                        x: offset * 155,
                        scale: isCenter ? 1 : 0.8 - abs * 0.1,
                        rotateY: offset * -26,
                        zIndex: 10 - abs,
                        opacity: isCenter ? 1 : Math.max(0.35, 0.85 - abs * 0.25),
                      }}
                      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                      onClick={() => {
                        if (isCenter) openInLightbox(photo);
                        else setCarouselIdx(idx);
                      }}
                      style={{ transformStyle: 'preserve-3d' }}
                      className="absolute w-[220px] sm:w-[270px] cursor-pointer rounded-3xl bg-white p-2.5 shadow-[0_24px_48px_rgba(190,24,93,0.22)] border-2 border-white"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
                        <BlurUpImage
                          src={photo.thumbSrc}
                          blurDataUrl={photo.blurDataUrl}
                          alt={photo.title}
                          width={photo.width}
                          height={photo.height}
                          className="h-full w-full object-cover"
                        />
                        {isCenter && (
                          <div className="absolute right-2.5 top-2.5 rounded-full bg-black/55 p-1.5 text-white backdrop-blur-sm">
                            <Expand className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="pt-2.5 pb-1 px-1 text-center">
                        <p className="font-dancing text-lg font-bold text-rose-700 truncate">
                          {photo.title}
                        </p>
                        <p className="font-poppins text-[11px] text-slate-500">
                          {photo.dateLabel}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-600 font-poppins">
                <span>Swipe left or right to browse</span>
                <span>
                  {carouselIdx + 1} / {carouselPhotos.length}
                </span>
              </div>
            </div>
          </div>

          {/* 3D Rotating Photo Cube */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="glass-light rounded-[2rem] p-6 w-full flex flex-col items-center shadow-2xl border border-white">
              <div className="flex w-full items-center justify-between mb-3">
                <span className="font-fredoka text-xs uppercase tracking-widest text-purple-700">
                  3D Rotating Photo Cube
                </span>
                <button
                  type="button"
                  onClick={() => setCubePaused((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-fredoka font-semibold text-purple-800 hover:bg-purple-200 transition"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>{cubePaused ? 'Spin' : 'Pause'}</span>
                </button>
              </div>

              <div
                onPointerDown={(e) => {
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  setCubePaused(true);
                  cubeDrag.current = {
                    x: e.clientX,
                    y: e.clientY,
                    rx: cubeRot.x,
                    ry: cubeRot.y,
                    moved: false,
                  };
                }}
                onPointerMove={(e) => {
                  if (!cubeDrag.current) return;
                  const dx = e.clientX - cubeDrag.current.x;
                  const dy = e.clientY - cubeDrag.current.y;
                  if (Math.hypot(dx, dy) > 5) cubeDrag.current.moved = true;
                  setCubeRot({
                    x: cubeDrag.current.rx - dy * 0.45,
                    y: cubeDrag.current.ry + dx * 0.45,
                  });
                }}
                onPointerUp={() => {
                  cubeDrag.current = null;
                }}
                style={{ touchAction: 'none' }}
                className="my-6 flex h-56 w-56 items-center justify-center perspective-1200 cursor-grab active:cursor-grabbing select-none"
              >
                <div
                  style={{
                    width: 176,
                    height: 176,
                    transformStyle: 'preserve-3d',
                    transform: `rotateX(${cubeRot.x}deg) rotateY(${cubeRot.y}deg)`,
                  }}
                  className="relative transition-transform duration-75"
                >
                  {CUBE_PHOTOS.slice(0, 6).map((photo, faceIdx) => {
                    const transforms = [
                      'rotateY(0deg) translateZ(88px)',
                      'rotateY(90deg) translateZ(88px)',
                      'rotateY(180deg) translateZ(88px)',
                      'rotateY(-90deg) translateZ(88px)',
                      'rotateX(90deg) translateZ(88px)',
                      'rotateX(-90deg) translateZ(88px)',
                    ];
                    return (
                      <div
                        key={photo.id}
                        onClick={() => {
                          if (!cubeDrag.current?.moved) openInLightbox(photo);
                        }}
                        style={{ transform: transforms[faceIdx] }}
                        className="absolute inset-0 overflow-hidden rounded-xl border-4 border-white bg-white shadow-xl cursor-pointer"
                      >
                        <BlurUpImage
                          src={photo.thumbSrc}
                          blurDataUrl={photo.blurDataUrl}
                          alt={photo.title}
                          width={photo.width}
                          height={photo.height}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <p className="text-center font-poppins text-xs text-slate-600">
                Drag to rotate the cube in 3D • Click any face to expand
              </p>
            </div>
          </div>
        </div>

        {/* 2. Polaroid, Heart, Circle & Glassmorphic Gallery Wall */}
        <div className="mt-16" ref={gridRef}>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'featured', label: 'Featured (12)' },
                  { id: 'adventures', label: 'Adventures & Travel' },
                  { id: 'portraits', label: 'Portraits & Style' },
                  { id: 'festive', label: 'Festive & Vibes' },
                  { id: 'all', label: `All ${CURATED_PHOTOS.length} Memories` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    setShowAllCount(12);
                    soundEngine.playSparkle(0);
                  }}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-fredoka font-semibold transition shadow-sm ${
                    filter === tab.id
                      ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-lg scale-105'
                      : 'bg-white/85 text-slate-700 hover:bg-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="font-dancing text-lg font-bold text-rose-700">
              Hover cards for 3D tilt • Click to Zoom
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {visibleGridPhotos.map((photo) => {
              const isCircle = photo.frameShape === 'circle';
              const isHeart = photo.frameShape === 'heart';
              const isPolaroid = photo.frameShape === 'polaroid';

              return (
                <div key={photo.id} className="memory-grid-card">
                  <TiltCard3D
                    intensity={13}
                    onClick={() => openInLightbox(photo)}
                    className={`group cursor-pointer h-full ${
                      isPolaroid
                        ? 'rounded-2xl bg-white p-3 pb-5 shadow-xl border border-rose-100'
                        : 'rounded-3xl glass-light p-3.5 shadow-xl'
                    }`}
                  >
                    {isPolaroid && (
                      <div
                        aria-hidden="true"
                        className={`mx-auto -mt-5 mb-2 h-4 w-20 -rotate-2 rounded-sm bg-gradient-to-r ${photo.accentGradient} opacity-80 shadow`}
                      />
                    )}

                    <div
                      className={`relative mx-auto overflow-hidden ${
                        isCircle
                          ? 'aspect-square w-52 rounded-full ring-4 ring-white shadow-lg'
                          : isHeart
                          ? 'aspect-square w-56'
                          : 'aspect-[4/5] w-full rounded-2xl'
                      }`}
                    >
                      <BlurUpImage
                        src={photo.thumbSrc}
                        blurDataUrl={photo.blurDataUrl}
                        alt={photo.title}
                        width={photo.width}
                        height={photo.height}
                        style={
                          isHeart
                            ? { clipPath: 'url(#heart-clip-responsive)' }
                            : undefined
                        }
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      {isHeart && (
                        <div className="pointer-events-none absolute right-2 top-2 rounded-full bg-rose-500/90 p-1.5 text-white shadow">
                          <Heart className="h-3.5 w-3.5 fill-current" />
                        </div>
                      )}
                      <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-full bg-black/50 p-1.5 text-white opacity-0 group-hover:opacity-100 transition">
                        <Expand className="h-4 w-4" />
                      </div>
                    </div>

                    <div className="mt-3 px-1 text-center">
                      <p className="font-dancing text-xl font-bold text-slate-900">
                        {photo.title}
                      </p>
                      <p className="mt-0.5 font-poppins text-xs text-slate-600 line-clamp-2">
                        {photo.caption}
                      </p>
                      <span className="mt-1.5 inline-block rounded-full bg-rose-100/80 px-2.5 py-0.5 font-fredoka text-[11px] font-semibold text-rose-700">
                        {photo.dateLabel}
                      </span>
                    </div>
                  </TiltCard3D>
                </div>
              );
            })}
          </div>

          {visibleGridPhotos.length < filteredPhotos.length && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setShowAllCount((c) => c + 12)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-500 px-7 py-3 font-baloo text-base font-bold text-white shadow-xl hover:scale-105 transition"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  Load Next 12 Memories ({filteredPhotos.length - visibleGridPhotos.length} remaining)
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* High-Res Full-Screen Lightbox */}
      <AnimatePresence>
        {activeLightboxPhoto && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-950/95 p-4 sm:p-6 backdrop-blur-xl"
          >
            <div className="flex w-full max-w-5xl items-center justify-between text-white">
              <div>
                <p className="font-fredoka text-sm sm:text-base text-pink-300">
                  {activeLightboxPhoto.dateLabel} • {lightboxIndex + 1} / {CURATED_PHOTOS.length}
                </p>
                <h4 className="font-playfair text-lg sm:text-2xl font-bold">
                  {activeLightboxPhoto.title}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
                  aria-label="Zoom out"
                  className="rounded-full bg-white/15 p-2.5 hover:bg-white/25 transition"
                >
                  <ZoomOut className="h-5 w-5" />
                </button>
                <span className="min-w-[3.2rem] text-center font-fredoka text-sm">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.75, Number((z + 0.35).toFixed(2))))}
                  aria-label="Zoom in"
                  className="rounded-full bg-white/15 p-2.5 hover:bg-white/25 transition"
                >
                  <ZoomIn className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIndex(null);
                    setZoom(1);
                  }}
                  aria-label="Close lightbox"
                  className="ml-2 rounded-full bg-rose-500 p-2.5 text-white hover:bg-rose-600 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div
              onPointerDown={(e) => {
                lightboxSwipe.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (lightboxSwipe.current === null || zoom > 1.1) return;
                const diff = e.clientX - lightboxSwipe.current;
                lightboxSwipe.current = null;
                if (Math.abs(diff) > 45) {
                  setLightboxIndex((i) =>
                    i === null
                      ? 0
                      : (i + (diff < 0 ? 1 : -1) + CURATED_PHOTOS.length) %
                        CURATED_PHOTOS.length
                  );
                }
              }}
              onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
              className="relative flex flex-1 w-full max-w-5xl items-center justify-center overflow-hidden my-3"
            >
              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(
                    (lightboxIndex - 1 + CURATED_PHOTOS.length) % CURATED_PHOTOS.length
                  );
                  setZoom(1);
                }}
                aria-label="Previous memory"
                className="absolute left-2 z-20 rounded-full bg-white/15 p-3 text-white hover:bg-white/30 backdrop-blur-md transition"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <motion.img
                key={activeLightboxPhoto.id}
                src={activeLightboxPhoto.src}
                alt={activeLightboxPhoto.title}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: zoom }}
                transition={{ duration: 0.3 }}
                className="max-h-[72vh] max-w-full rounded-2xl object-contain shadow-2xl select-none cursor-zoom-in"
              />

              <button
                type="button"
                onClick={() => {
                  setLightboxIndex((lightboxIndex + 1) % CURATED_PHOTOS.length);
                  setZoom(1);
                }}
                aria-label="Next memory"
                className="absolute right-2 z-20 rounded-full bg-white/15 p-3 text-white hover:bg-white/30 backdrop-blur-md transition"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            <p className="max-w-2xl text-center font-dancing text-xl sm:text-2xl text-amber-200">
              {activeLightboxPhoto.caption}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
