import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Film,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { VIDEO_ITEMS, type VideoShowcaseItem } from '../data/celebrationData';
import { TiltCard3D } from './shared/TiltCard3D';
import { MaskRevealText } from './shared/AnimatedTypography';
import { soundEngine } from '../utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

export const VideoShowcaseSection: React.FC<{ reducedMotion: boolean }> = ({
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const carouselScrollRef = useRef<HTMLDivElement>(null);

  const [approached, setApproached] = useState(false);
  const [filter, setFilter] = useState<'all' | 'stock' | 'personal'>('all');
  const [selected, setSelected] = useState<VideoShowcaseItem>(VIDEO_ITEMS[0]);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [fullscreenItem, setFullscreenItem] = useState<VideoShowcaseItem | null>(null);

  const visibleItems = VIDEO_ITEMS.filter((v) =>
    filter === 'all' ? true : v.category === filter
  );

  // Lazy-load video sources only when visitor approaches this section
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setApproached(true);
          obs.disconnect();
        }
      },
      { rootMargin: '450px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !stageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(stageRef.current, {
        y: 44,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const selectVideo = (item: VideoShowcaseItem) => {
    setApproached(true);
    setSelected(item);
    setPlaying(true);
    soundEngine.playSparkle(2);
    window.setTimeout(() => {
      videoRef.current?.play().catch(() => {});
    }, 120);
  };

  const togglePlay = () => {
    setApproached(true);
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
      setPlaying(true);
    } else {
      videoRef.current.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setMuted(videoRef.current.muted);
  };

  const scrollStrip = (dir: number) => {
    carouselScrollRef.current?.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  return (
    <section
      id="videos"
      ref={sectionRef}
      className="relative overflow-hidden bg-[linear-gradient(155deg,#1d0636_0%,#340b4e_48%,#130728_100%)] py-20 sm:py-28 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-16 h-96 w-96 rounded-full bg-fuchsia-600/25 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-10 h-96 w-96 rounded-full bg-cyan-500/20 blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs sm:text-sm font-fredoka font-semibold text-amber-300 border border-white/20 backdrop-blur-md">
            <Film className="h-4 w-4" />
            <span>3 January Video Reels • Lazy-Loaded MP4 Cinema</span>
          </div>

          <MaskRevealText>
            <h2 className="mt-4 font-pacifico text-4xl sm:text-6xl rainbow-text">
              Birthday Video Cinema
            </h2>
          </MaskRevealText>
          <p className="mt-3 font-poppins text-sm sm:text-base text-purple-200">
            Watch verified free-license celebration reels and Swapnil’s real video memories — loaded cleanly only when you scroll here.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {(
              [
                { id: 'all', label: `All Reels (${VIDEO_ITEMS.length})` },
                { id: 'stock', label: 'Birthday Stock FX (8)' },
                { id: 'personal', label: "Swapnil's Clips (5)" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-fredoka font-semibold transition ${
                  filter === tab.id
                    ? 'bg-gradient-to-r from-pink-500 via-amber-400 to-sky-400 text-slate-950 shadow-lg'
                    : 'bg-white/10 text-purple-100 hover:bg-white/20 border border-white/15'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 3D Rotating Cinema Frame */}
        <div ref={stageRef} className="mt-12 mx-auto max-w-4xl perspective-1200">
          <TiltCard3D
            intensity={7}
            className="rounded-[2rem] bg-gradient-to-br from-pink-500/40 via-purple-500/30 to-sky-400/40 p-[2px] shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
          >
            <div className="rounded-[1.9rem] bg-[#120624]/95 p-4 sm:p-6 backdrop-blur-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selected.id}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, rotateY: -18, scale: 0.96 }
                  }
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, rotateY: 18, scale: 0.96 }
                  }
                  transition={{ duration: 0.45 }}
                  className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-950 to-slate-950 aspect-video"
                >
                  {approached ? (
                    <video
                      ref={videoRef}
                      key={selected.src}
                      src={selected.src}
                      muted={muted}
                      loop
                      playsInline
                      preload="metadata"
                      onPlay={() => setPlaying(true)}
                      onPause={() => setPlaying(false)}
                      onClick={togglePlay}
                      className="h-full w-full object-contain cursor-pointer"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-purple-200 font-fredoka">
                      Scroll close to load reel...
                    </div>
                  )}

                  {!playing && (
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label="Play video"
                      className="absolute inset-0 flex items-center justify-center bg-black/35 hover:bg-black/20 transition"
                    >
                      <span className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-amber-400 text-white shadow-2xl">
                        <Play className="h-8 w-8 fill-current ml-1" />
                      </span>
                    </button>
                  )}

                  <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-fredoka text-amber-200 backdrop-blur-md border border-white/15">
                    {selected.tag}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-playfair text-xl sm:text-2xl font-bold text-white">
                    {selected.title}
                  </h3>
                  <p className="font-poppins text-xs sm:text-sm text-purple-200/80">
                    {selected.subtitle} •{' '}
                    <span className="text-sky-300">{selected.licenseNote}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs sm:text-sm font-fredoka hover:bg-white/25 transition"
                  >
                    {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    <span>{playing ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? 'Unmute video' : 'Mute video'}
                    className="rounded-full bg-white/15 p-2.5 hover:bg-white/25 transition"
                  >
                    {muted ? (
                      <VolumeX className="h-4 w-4 text-pink-300" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-emerald-300" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFullscreenItem(selected)}
                    aria-label="Open fullscreen video player"
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-400 to-purple-500 px-4 py-2 text-xs sm:text-sm font-fredoka font-semibold text-white hover:scale-105 transition"
                  >
                    <Maximize2 className="h-4 w-4" />
                    <span>Fullscreen</span>
                  </button>
                </div>
              </div>
            </div>
          </TiltCard3D>
        </div>

        {/* Swipeable Floating Video Thumbnails Carousel */}
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <span className="font-fredoka text-sm text-pink-300">
              Swipe or select any video clip
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                aria-label="Scroll thumbnails left"
                className="rounded-full bg-white/10 p-2 hover:bg-white/20 transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                aria-label="Scroll thumbnails right"
                className="rounded-full bg-white/10 p-2 hover:bg-white/20 transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={carouselScrollRef}
            className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
          >
            {visibleItems.map((item) => {
              const isActive = item.id === selected.id;
              return (
                <div key={item.id} className="snap-start shrink-0 w-60 sm:w-64">
                  <TiltCard3D
                    intensity={10}
                    onClick={() => selectVideo(item)}
                    className={`cursor-pointer rounded-2xl p-2.5 transition ${
                      isActive
                        ? 'bg-gradient-to-br from-pink-500/45 to-sky-400/45 border-2 border-amber-300 shadow-2xl'
                        : 'glass-premium hover:bg-white/20'
                    }`}
                  >
                    <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-900">
                      {approached ? (
                        <video
                          src={`${item.src}#t=0.25`}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover opacity-90"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-purple-900/70 to-indigo-950" />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                        <span className="rounded-full bg-white/90 p-2 text-purple-900 shadow">
                          <Play className="h-4 w-4 fill-current" />
                        </span>
                      </div>
                      <span className="absolute left-2 bottom-2 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-fredoka text-amber-200">
                        {item.tag}
                      </span>
                    </div>
                    <p className="mt-2 font-fredoka text-sm font-semibold text-white truncate">
                      {item.title}
                    </p>
                    <p className="font-poppins text-[11px] text-purple-200/75 truncate">
                      {item.subtitle}
                    </p>
                  </TiltCard3D>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fullscreen Video Modal */}
      <AnimatePresence>
        {fullscreenItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-4 sm:p-8"
          >
            <div className="flex w-full max-w-5xl items-center justify-between mb-3">
              <div>
                <h4 className="font-playfair text-xl sm:text-2xl font-bold text-white">
                  {fullscreenItem.title}
                </h4>
                <p className="text-xs text-purple-300 font-poppins">
                  {fullscreenItem.licenseNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFullscreenItem(null)}
                aria-label="Close fullscreen video"
                className="rounded-full bg-rose-500 p-2.5 text-white hover:bg-rose-600 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <video
              src={fullscreenItem.src}
              controls
              autoPlay
              playsInline
              className="max-h-[80vh] w-full max-w-5xl rounded-2xl bg-black shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
