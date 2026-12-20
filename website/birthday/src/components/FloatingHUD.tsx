import React, { useEffect, useState } from 'react';
import {
  Accessibility,
  Cake,
  Camera,
  Film,
  Gift,
  Heart,
  Home,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface FloatingHUDProps {
  poppedCount: number;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onReplayOpening: () => void;
}

const NAV_ITEMS = [
  { href: '#hero', label: 'Hero', icon: Home },
  { href: '#memories', label: 'Memories', icon: Camera },
  { href: '#wishes', label: 'Wishes', icon: Heart },
  { href: '#scratch', label: 'Scratch', icon: Sparkles },
  { href: '#videos', label: 'Cinema', icon: Film },
  { href: '#gifts', label: 'Gifts', icon: Gift },
  { href: '#playground', label: 'Studio', icon: Wand2 },
  { href: '#cake', label: 'Cake', icon: Cake },
  { href: '#finale', label: 'Finale', icon: PartyPopper },
];

export const FloatingHUD: React.FC<FloatingHUDProps> = ({
  poppedCount,
  reducedMotion,
  onToggleReducedMotion,
  onReplayOpening,
}) => {
  const [audioState, setAudioState] = useState({ isPlaying: false, isMuted: false });

  useEffect(() => {
    return soundEngine.subscribe(setAudioState);
  }, []);

  const soundActive = audioState.isPlaying && !audioState.isMuted;

  return (
    <>
      {/* Top-right Controls Pill */}
      <div className="fixed right-3 top-3 z-40 flex flex-wrap items-center gap-2">
        {poppedCount > 0 && (
          <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-3.5 py-2 text-xs font-fredoka text-pink-200 backdrop-blur-md border border-white/20 shadow-lg">
            <span>🎈 {poppedCount} popped</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => soundEngine.toggleMute()}
          aria-label={soundActive ? 'Mute birthday music' : 'Play birthday music'}
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-3.5 py-2 text-xs font-fredoka font-semibold text-white backdrop-blur-md border border-white/20 shadow-lg hover:bg-slate-900 transition"
        >
          {soundActive ? (
            <Volume2 className="h-4 w-4 text-emerald-400" />
          ) : (
            <VolumeX className="h-4 w-4 text-pink-400" />
          )}
          <span className="hidden sm:inline">{soundActive ? 'Music On' : 'Music Off'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleReducedMotion}
          title="Toggle Reduced Motion"
          aria-label="Toggle Reduced Motion"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-fredoka backdrop-blur-md border shadow-lg transition ${
            reducedMotion
              ? 'bg-amber-400 text-slate-950 border-amber-200 font-bold'
              : 'bg-slate-950/75 text-purple-100 border-white/20 hover:bg-slate-900'
          }`}
        >
          <Accessibility className="h-4 w-4" />
          <span className="hidden md:inline">{reducedMotion ? 'Motion Reduced' : 'Motion Full'}</span>
        </button>

        <button
          type="button"
          onClick={onReplayOpening}
          title="Replay Celebration Opening"
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 px-3.5 py-2 text-xs font-fredoka font-semibold text-white shadow-lg hover:scale-105 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Replay</span>
        </button>
      </div>

      {/* Bottom Floating Navigation Dock */}
      <nav
        aria-label="Celebration sections"
        className="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 max-w-[95vw] overflow-x-auto rounded-full bg-slate-950/75 px-2 py-1.5 backdrop-blur-xl border border-white/20 shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
      >
        <ul className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  onClick={() => soundEngine.playSparkle(0)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-fredoka font-medium text-white/90 hover:bg-white/20 hover:text-amber-200 transition whitespace-nowrap"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
};
