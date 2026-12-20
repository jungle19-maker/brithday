// Synthesized Web Audio API celebration music & interactive SFX engine.
// Audio starts only after explicit user interaction and handles mute/unmute cleanly.

const NOTE_FREQ: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

interface MelodyNote {
  note: string;
  beats: number;
  bass?: string;
}

// Happy Birthday melody arranged in warm celesta + soft bass
const BIRTHDAY_MELODY: MelodyNote[] = [
  { note: 'C4', beats: 0.75, bass: 'C4' },
  { note: 'C4', beats: 0.25 },
  { note: 'D4', beats: 1.0, bass: 'G4' },
  { note: 'C4', beats: 1.0 },
  { note: 'F4', beats: 1.0, bass: 'F4' },
  { note: 'E4', beats: 2.0, bass: 'C4' },

  { note: 'C4', beats: 0.75, bass: 'C4' },
  { note: 'C4', beats: 0.25 },
  { note: 'D4', beats: 1.0, bass: 'G4' },
  { note: 'C4', beats: 1.0 },
  { note: 'G4', beats: 1.0, bass: 'G4' },
  { note: 'F4', beats: 2.0, bass: 'F4' },

  { note: 'C4', beats: 0.75, bass: 'C4' },
  { note: 'C4', beats: 0.25 },
  { note: 'C5', beats: 1.0, bass: 'A4' },
  { note: 'A4', beats: 1.0 },
  { note: 'F4', beats: 1.0, bass: 'F4' },
  { note: 'E4', beats: 1.0, bass: 'C4' },
  { note: 'D4', beats: 1.5, bass: 'G4' },

  { note: 'Bb4', beats: 0.75, bass: 'F4' },
  { note: 'Bb4', beats: 0.25 },
  { note: 'A4', beats: 1.0, bass: 'F4' },
  { note: 'F4', beats: 1.0, bass: 'C4' },
  { note: 'G4', beats: 1.0, bass: 'G4' },
  { note: 'F4', beats: 2.4, bass: 'F4' },
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private isPlaying = false;
  private isMuted = false;
  private listeners = new Set<(state: { isPlaying: boolean; isMuted: boolean }) => void>();

  private ensureContext() {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0 : 0.42;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  subscribe(cb: (state: { isPlaying: boolean; isMuted: boolean }) => void) {
    this.listeners.add(cb);
    cb({ isPlaying: this.isPlaying, isMuted: this.isMuted });
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify() {
    for (const cb of this.listeners) {
      cb({ isPlaying: this.isPlaying, isMuted: this.isMuted });
    }
  }

  startMusic() {
    const ctx = this.ensureContext();
    if (!ctx || this.isPlaying) return;
    this.isPlaying = true;
    this.stepIndex = 0;
    this.notify();
    this.scheduleNextNote();
  }

  private scheduleNextNote() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const item = BIRTHDAY_MELODY[this.stepIndex % BIRTHDAY_MELODY.length];
    const beatMs = 460;
    const durationSec = (item.beats * beatMs) / 1000;

    if (!this.isMuted) {
      this.playCelestaTone(NOTE_FREQ[item.note] * 2, durationSec * 0.92, 0.16);
      if (item.bass) {
        this.playWarmPad(NOTE_FREQ[item.bass] * 0.5, durationSec * 1.15, 0.08);
      }
    }

    this.stepIndex = (this.stepIndex + 1) % BIRTHDAY_MELODY.length;
    const pauseExtra = this.stepIndex === 0 ? 900 : 0;
    this.musicTimer = window.setTimeout(() => {
      this.scheduleNextNote();
    }, item.beats * beatMs + pauseExtra);
  }

  private playCelestaTone(freq: number, duration: number, peak: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.22, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.2, duration));

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.25, duration + 0.05));
    overtone.stop(now + Math.max(0.25, duration + 0.05));
  }

  private playWarmPad(freq: number, duration: number, peak: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  toggleMute() {
    const ctx = this.ensureContext();
    if (!this.isPlaying && ctx) {
      this.isMuted = false;
      this.startMusic();
      return;
    }
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.42, this.ctx.currentTime, 0.06);
    }
    this.notify();
  }

  playPop() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playSparkle(pitchOffset = 0) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const base = 780 + pitchOffset * 90;
    [base, base * 1.25, base * 1.5].forEach((freq, idx) => {
      setTimeout(() => {
        this.playCelestaTone(freq, 0.28, 0.11);
      }, idx * 45);
    });
  }

  playUnwrap() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((freq, idx) => {
      setTimeout(() => {
        this.playCelestaTone(freq, 0.45, 0.14);
      }, idx * 65);
    });
  }

  playBlowOut() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.45;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  destroy() {
    if (this.musicTimer) clearTimeout(this.musicTimer);
    this.isPlaying = false;
  }
}

export const soundEngine = new SoundEngine();
