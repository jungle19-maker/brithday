import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { launchSurpriseExplosion } from '../../utils/confettiFX';
import { soundEngine } from '../../utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

interface SectionTransitionWaveProps {
  label: string;
  gradientClass: string;
  pillClass?: string;
  triggerBurst?: boolean;
}

export const SectionTransitionWave: React.FC<SectionTransitionWaveProps> = ({
  label,
  gradientClass,
  pillClass = 'bg-white/90 text-purple-950 border-white',
  triggerBurst = false,
}) => {
  const bandRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!bandRef.current || !pillRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        pillRef.current,
        { scale: 0.85, y: 20, rotateX: -25 },
        {
          scale: 1,
          y: 0,
          rotateX: 0,
          duration: 0.7,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: bandRef.current,
            start: 'top 88%',
            once: true,
            onEnter: () => {
              if (triggerBurst) {
                launchSurpriseExplosion();
              }
            },
          },
        }
      );
    }, bandRef);
    return () => ctx.revert();
  }, [triggerBurst]);

  return (
    <div
      ref={bandRef}
      className={`relative z-20 flex items-center justify-center py-5 px-4 ${gradientClass}`}
    >
      <button
        ref={pillRef}
        type="button"
        onClick={() => {
          soundEngine.playSparkle(2);
          launchSurpriseExplosion();
        }}
        className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-2 text-xs sm:text-sm font-fredoka font-semibold shadow-xl backdrop-blur-md hover:scale-105 transition ${pillClass}`}
      >
        <Sparkles className="h-4 w-4 text-pink-500" />
        <span>3 JANUARY • {label}</span>
        <Sparkles className="h-4 w-4 text-amber-500" />
      </button>
    </div>
  );
};
