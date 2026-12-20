import { useEffect, useState } from 'react';
import { OpeningStage } from './components/OpeningStage';
import { HeroStage } from './components/HeroStage';
import { BalloonWave } from './components/BalloonWave';
import { InteractiveStarfield } from './components/InteractiveStarfield';
import { SectionTransitionWave } from './components/shared/SectionTransitionWave';
import { PhotoGallery3D } from './components/PhotoGallery3D';
import { WishesSection } from './components/WishesSection';
import { ScratchCardsSection } from './components/ScratchCardsSection';
import { VideoShowcaseSection } from './components/VideoShowcaseSection';
import { GiftBoxesSection } from './components/GiftBoxesSection';
import { InteractivePlayground } from './components/InteractivePlayground';
import { CakeFireworksSection } from './components/CakeFireworksSection';
import { FinalSurpriseSection } from './components/FinalSurpriseSection';
import { FloatingHUD } from './components/FloatingHUD';
import { usePerformanceProfile } from './hooks/usePerformanceProfile';
import { soundEngine } from './utils/soundEngine';

export function App() {
  const [entered, setEntered] = useState(false);
  const [openingKey, setOpeningKey] = useState(0);
  const [poppedCount, setPoppedCount] = useState(0);
  const [waveBoostSignal, setWaveBoostSignal] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const { isVisible: isPageVisible, isLowPower } = usePerformanceProfile();

  useEffect(() => {
    document.body.classList.toggle('reduce-motion', reducedMotion);
  }, [reducedMotion]);

  const handleReplayOpening = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setOpeningKey((k) => k + 1);
    setEntered(false);
    soundEngine.playSparkle(2);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      {!entered ? (
        <OpeningStage
          key={openingKey}
          onEnter={() => setEntered(true)}
          reducedMotion={reducedMotion}
          isPageVisible={isPageVisible}
          isLowPower={isLowPower}
        />
      ) : (
        <>
          {/* Continuous scroll-reactive BalloonWave & mouse-reactive Starfield across entire site */}
          <BalloonWave
            reducedMotion={reducedMotion}
            isPageVisible={isPageVisible}
            isLowPower={isLowPower}
            releaseBoostSignal={waveBoostSignal}
          />
          <InteractiveStarfield
            reducedMotion={reducedMotion}
            isPageVisible={isPageVisible}
            isLowPower={isLowPower}
          />

          <FloatingHUD
            poppedCount={poppedCount}
            reducedMotion={reducedMotion}
            onToggleReducedMotion={() => setReducedMotion((r) => !r)}
            onReplayOpening={handleReplayOpening}
          />

          <main className="relative z-20">
            <HeroStage
              reducedMotion={reducedMotion}
              isPageVisible={isPageVisible}
              isLowPower={isLowPower}
              onPopCountChange={setPoppedCount}
              onCelebrateWaveBoost={() => setWaveBoostSignal((s) => s + 1)}
            />

            <SectionTransitionWave
              label="Section A • Birthday Memories"
              gradientClass="bg-gradient-to-b from-[#eadcff] to-[#fff1f5]"
            />

            <PhotoGallery3D reducedMotion={reducedMotion} isPageVisible={isPageVisible} />

            <SectionTransitionWave
              label="Section B • Heartfelt Wishes & Keepsakes"
              gradientClass="bg-gradient-to-b from-[#f3e8ff] to-[#f5e8ff]"
            />

            <WishesSection />

            <SectionTransitionWave
              label="Scratch-to-Reveal Magic"
              gradientClass="bg-gradient-to-b from-[#e0e7ff] to-[#ccfbf1]"
              triggerBurst
            />

            <ScratchCardsSection />

            <SectionTransitionWave
              label="Cinematic Birthday Reels"
              gradientClass="bg-gradient-to-b from-[#fef9c3] via-[#581c87] to-[#1d0636]"
              pillClass="bg-slate-950/85 text-amber-200 border-amber-300/40"
            />

            <VideoShowcaseSection reducedMotion={reducedMotion} />

            <SectionTransitionWave
              label="Section C • Gift Wonderland"
              gradientClass="bg-gradient-to-b from-[#130728] to-[#083344]"
              pillClass="bg-slate-950/85 text-cyan-200 border-cyan-300/40"
            />

            <GiftBoxesSection />

            <SectionTransitionWave
              label="Decorate & Unlock Studio"
              gradientClass="bg-gradient-to-b from-[#4a044e] via-[#fb7185] to-[#fff7d6]"
            />

            <InteractivePlayground />

            <SectionTransitionWave
              label="Section D • 3D Cake & Fireworks"
              gradientClass="bg-gradient-to-b from-[#ffd8ea] via-[#3b0764] to-[#080c24]"
              pillClass="bg-slate-950/85 text-amber-200 border-amber-300/40"
            />

            <CakeFireworksSection
              reducedMotion={reducedMotion}
              isPageVisible={isPageVisible}
              isLowPower={isLowPower}
              onReplayAll={handleReplayOpening}
            />

            <FinalSurpriseSection
              reducedMotion={reducedMotion}
              isPageVisible={isPageVisible}
              onBalloonRelease={() => setWaveBoostSignal((s) => s + 1)}
              onReplayAll={handleReplayOpening}
            />
          </main>

          <footer className="relative z-20 bg-[#070312] px-4 pt-10 pb-24 text-center text-xs sm:text-sm text-purple-200/75 border-t border-white/10">
            <p className="font-vibes text-3xl text-amber-200">
              3 January — Happy Birthday, Swapnil Yadav!
            </p>
            <p className="mt-2 font-poppins max-w-2xl mx-auto">
              Crafted with continuous 3D balloon waves, 3 January countdown &amp; keepsakes, 87 compressed WebP memories, interactive scratch &amp; gift surprises, and verified Mixkit celebration reels.
            </p>
          </footer>
        </>
      )}
    </div>
  );
}

export default App;
