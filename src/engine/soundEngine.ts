import type { MusicTrackId } from '../types/game';

export type SoundEffectType = 'click-x' | 'click-o' | 'win' | 'draw' | 'reset' | 'timeout' | 'ui';

const TRACK_FILES: Record<Exclude<MusicTrackId, 'off'>, string> = {
  eternal: '/music/mixkit-love-is-eternal-37.mp3',
  lullaby: '/music/mixkit-lullaby-night-531.mp3',
  serene: '/music/mixkit-serene-moments-27.mp3',
  yoga: '/music/mixkit-yoga-song-444.mp3',
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicEl: HTMLAudioElement | null = null;
  private currentTrack: MusicTrackId = 'off';
  private musicVolume = 0.3;
  private soundEnabled = true;
  private soundVolume = 0.5;
  private unlockBound = false;

  constructor() {
    this.bindUnlockListeners();
  }

  private bindUnlockListeners() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const unlock = () => {
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.currentTrack !== 'off' && this.musicEl && this.musicEl.paused) {
        void this.musicEl.play().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configure(soundEnabled: boolean, soundVolume: number, musicTrack: MusicTrackId, musicVolume: number) {
    this.soundEnabled = soundEnabled;
    this.soundVolume = Math.max(0, Math.min(1, soundVolume));
    this.musicVolume = Math.max(0, Math.min(1, musicVolume));

    if (this.musicEl) {
      this.musicEl.volume = this.musicVolume * 0.45;
    }

    if (musicTrack !== this.currentTrack) {
      this.setMusicTrack(musicTrack);
    }
  }

  public play(type: SoundEffectType) {
    if (!this.soundEnabled || this.soundVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = this.soundVolume;

    if (type === 'win') {
      const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.11 * vol, now + idx * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.48);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.5);
      });
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'click-x') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.085);
      gain.gain.setValueAtTime(0.14 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'click-o') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(290, now + 0.09);
      gain.gain.setValueAtTime(0.15 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (type === 'draw') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(170, now + 0.28);
      gain.gain.setValueAtTime(0.12 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.31);
    } else if (type === 'reset') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.16);
      gain.gain.setValueAtTime(0.09 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'timeout') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(135, now + 0.32);
      gain.gain.setValueAtTime(0.11 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now);
      osc.stop(now + 0.35);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      gain.gain.setValueAtTime(0.05 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  }

  public setMusicTrack(track: MusicTrackId) {
    this.currentTrack = track;
    if (this.musicEl) {
      this.musicEl.pause();
      this.musicEl.src = '';
      this.musicEl = null;
    }

    if (track === 'off' || typeof window === 'undefined') return;

    const audio = new Audio(TRACK_FILES[track]);
    audio.loop = true;
    audio.volume = this.musicVolume * 0.45;
    this.musicEl = audio;
    void audio.play().catch(() => {
      // Deferred until next user gesture via unlock listener
    });
  }
}

export const soundEngine = new SoundEngine();
