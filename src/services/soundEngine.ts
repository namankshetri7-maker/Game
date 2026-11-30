/**
 * 100% Offline Procedural Sound Synthesizer, Master Dynamics Bus & Speech Engine
 *
 * Designed for PWA web browsers, standalone local HTML bundles, and mobile WebViews:
 * - Pre-renders and caches all game audio buffers in memory on launch via OfflineAudioContext
 *   so first-tap audio-visual feedback is instantaneous even completely offline.
 * - Routes live playback through a DynamicsCompressorNode + Master GainNode bus to eliminate
 *   speaker clipping/distortion when multiple celebratory SFX overlap on mobile devices.
 * - Recovers seamlessly from both 'suspended' and iOS Safari 'interrupted' AudioContext states.
 * - Persists mute preference and centralizes SSR-safe Web Speech API pronunciation.
 */

export interface AudioPrecacheStatus {
  ready: boolean;
  inProgress: boolean;
  cachedCount: number;
  totalCount: number;
  usingCachedBuffers: boolean;
  contextState: AudioContextState | 'unavailable';
}

export type AnimalCallType = 'cow' | 'duck' | 'frog' | 'lion' | 'sheep' | 'bird';

const MUTE_STORAGE_KEY = 'wwk_sound_muted';
const BGM_SCALE_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]; // C major pentatonic
const STAR_NOTES = [523.25, 659.25, 783.99]; // C5, E5, G5
const ALPHABET_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ANIMAL_TYPES: AnimalCallType[] = ['cow', 'duck', 'frog', 'lion', 'sheep', 'bird'];
const DEFAULT_PRECACHE_SAMPLE_RATE = 44100;

export const GAME_AUDIO_ASSET_KEYS: readonly string[] = [
  'pop',
  'snap',
  'star_0',
  'star_1',
  'star_2',
  'victory',
  'level_up_fanfare',
  'count_tick',
  'oops',
  'crunch',
  'laser',
  'coin',
  'train_whistle',
  ...ANIMAL_TYPES.map((type) => `animal_${type}`),
  ...ALPHABET_LETTERS.map((letter) => `letter_${letter}`),
  ...BGM_SCALE_NOTES.map((_, idx) => `bgm_${idx}`),
];

type RenderDescriptor = {
  durationSec: number;
  render: (ctx: BaseAudioContext, startTime: number, destination: AudioNode) => void;
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressorNode: DynamicsCompressorNode | null = null;
  private masterGainNode: GainNode | null = null;
  private musicGainNode: GainNode | null = null;
  private isMuted: boolean = false;
  private isMusicPlaying: boolean = false;
  private musicInterval: number | null = null;

  private bufferCache: Map<string, AudioBuffer> = new Map();
  private lastPlayedAt: Map<string, number> = new Map();
  private muteListeners: Set<(muted: boolean) => void> = new Set();
  private precachePromise: Promise<AudioPrecacheStatus> | null = null;
  private isPrecaching: boolean = false;
  private isPrecacheReady: boolean = false;
  private hasWarmedUpHardware: boolean = false;
  private listenersInstalled: boolean = false;

  constructor() {
    this.isMuted = this.readPersistedMute();
    this.installLifecycleListeners();
  }

  private readPersistedMute(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  private writePersistedMute(muted: boolean): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
    } catch {
      // Ignore storage quota/private-mode errors
    }
  }

  private getAudioContextConstructor(): typeof AudioContext | null {
    if (typeof window === 'undefined') return null;
    return (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
      null
    );
  }

  private getOfflineAudioContextConstructor(): typeof OfflineAudioContext | null {
    if (typeof window === 'undefined') return null;
    return (
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
        .webkitOfflineAudioContext ||
      null
    );
  }

  private installLifecycleListeners(): void {
    if (this.listenersInstalled || typeof window === 'undefined') return;
    this.listenersInstalled = true;

    const handleInteractionUnlock = () => {
      this.unlockAndWarmup();
      if (!this.isPrecacheReady && !this.isPrecaching) {
        void this.precacheAll();
      }
      window.removeEventListener('pointerdown', handleInteractionUnlock);
      window.removeEventListener('touchstart', handleInteractionUnlock);
      window.removeEventListener('keydown', handleInteractionUnlock);
    };

    window.addEventListener('pointerdown', handleInteractionUnlock, { once: true, passive: true });
    window.addEventListener('touchstart', handleInteractionUnlock, { once: true, passive: true });
    window.addEventListener('keydown', handleInteractionUnlock, { once: true, passive: true });

    const handleResumeAudio = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (this.ctx && this.ctx.state !== 'running' && !this.isMuted) {
        this.ctx.resume().catch(() => {});
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleResumeAudio);
    }
    window.addEventListener('focus', handleResumeAudio);
    window.addEventListener('pageshow', handleResumeAudio);
    window.addEventListener('wwk-android-resume', handleResumeAudio);
  }

  private ensureMasterBus(ctx: AudioContext): AudioNode {
    if (this.masterGainNode && this.compressorNode) {
      return this.compressorNode;
    }

    try {
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(12, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, ctx.currentTime);
      compressor.release.setValueAtTime(0.12, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.85, ctx.currentTime);

      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.compressorNode = compressor;
      this.masterGainNode = masterGain;
      return compressor;
    } catch {
      return ctx.destination;
    }
  }

  private initContext(): AudioContext | null {
    const AudioCtx = this.getAudioContextConstructor();
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx && this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }

    if (this.ctx) {
      this.ensureMasterBus(this.ctx);
    }

    return this.ctx;
  }

  private getLiveDestination(ctx: AudioContext, override?: AudioNode): AudioNode {
    if (override) return override;
    return this.ensureMasterBus(ctx);
  }

  private canTrigger(key: string, cooldownMs: number): boolean {
    if (cooldownMs <= 0) return true;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const last = this.lastPlayedAt.get(key) ?? -Infinity;
    if (now - last < cooldownMs) {
      return false;
    }
    this.lastPlayedAt.set(key, now);
    return true;
  }

  /**
   * Unlocks the WebView / Browser AudioContext and plays a 1-sample silent buffer
   * so mobile/desktop audio hardware wakes up immediately without first-tap latency.
   */
  public unlockAndWarmup(): void {
    const ctx = this.initContext();
    if (!ctx) return;

    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }

    if (this.hasWarmedUpHardware) return;
    try {
      const silentBuffer = ctx.createBuffer(1, 1, ctx.sampleRate || DEFAULT_PRECACHE_SAMPLE_RATE);
      const source = ctx.createBufferSource();
      source.buffer = silentBuffer;
      source.connect(this.getLiveDestination(ctx));
      source.start(0);
      this.hasWarmedUpHardware = true;
    } catch {
      // Safe no-op on restricted environments before user interaction
    }
  }

  /**
   * Immediately pre-renders and caches all game audio assets into AudioBuffers.
   * Safe and idempotent to call at application launch even with an empty cache.
   */
  public async precacheAll(options: { unlockImmediate?: boolean } = {}): Promise<AudioPrecacheStatus> {
    if (options.unlockImmediate) {
      this.unlockAndWarmup();
    }

    if (this.isPrecacheReady && this.bufferCache.size >= GAME_AUDIO_ASSET_KEYS.length) {
      return this.getPrecacheStatus();
    }

    if (this.precachePromise) {
      return this.precachePromise;
    }

    this.isPrecaching = true;
    this.precachePromise = (async () => {
      try {
        try {
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.getVoices();
          }
        } catch {
          // Ignore if TTS engine is unavailable
        }

        const OfflineCtx = this.getOfflineAudioContextConstructor();
        const sampleRate = this.ctx?.sampleRate || DEFAULT_PRECACHE_SAMPLE_RATE;

        if (OfflineCtx) {
          for (const key of GAME_AUDIO_ASSET_KEYS) {
            if (this.bufferCache.has(key)) continue;
            const descriptor = this.getDescriptorForKey(key);
            if (!descriptor) continue;

            try {
              const frameCount = Math.max(1, Math.ceil(descriptor.durationSec * sampleRate));
              const offlineCtx = new OfflineCtx(1, frameCount, sampleRate);
              descriptor.render(offlineCtx, 0, offlineCtx.destination);
              const renderedBuffer = await offlineCtx.startRendering();
              if (renderedBuffer) {
                this.bufferCache.set(key, renderedBuffer);
              }
            } catch {
              // Individual render failure falls back transparently to live synthesis
            }
          }
        }

        this.isPrecacheReady = true;
        return this.getPrecacheStatus();
      } finally {
        this.isPrecaching = false;
        this.precachePromise = null;
      }
    })();

    return this.precachePromise;
  }

  public isPrecached(): boolean {
    return this.isPrecacheReady && this.bufferCache.size > 0;
  }

  public getCachedAssetKeys(): string[] {
    return Array.from(this.bufferCache.keys());
  }

  public getPrecacheStatus(): AudioPrecacheStatus {
    return {
      ready: this.isPrecacheReady,
      inProgress: this.isPrecaching,
      cachedCount: this.bufferCache.size,
      totalCount: GAME_AUDIO_ASSET_KEYS.length,
      usingCachedBuffers: this.bufferCache.size > 0,
      contextState: this.ctx ? this.ctx.state : 'unavailable',
    };
  }

  private getDescriptorForKey(key: string): RenderDescriptor | null {
    switch (key) {
      case 'pop':
        return {
          durationSec: 0.12,
          render: (ctx, startTime, dest) => this.renderPop(ctx, startTime, dest),
        };
      case 'snap':
        return {
          durationSec: 0.18,
          render: (ctx, startTime, dest) => this.renderSnap(ctx, startTime, dest),
        };
      case 'star_0':
      case 'star_1':
      case 'star_2': {
        const idx = Number(key.split('_')[1]) || 0;
        return {
          durationSec: 0.45,
          render: (ctx, startTime, dest) => this.renderStar(ctx, startTime, dest, idx),
        };
      }
      case 'victory':
        return {
          durationSec: 0.95,
          render: (ctx, startTime, dest) => this.renderVictory(ctx, startTime, dest),
        };
      case 'level_up_fanfare':
        return {
          durationSec: 1.45,
          render: (ctx, startTime, dest) => this.renderLevelUpFanfare(ctx, startTime, dest),
        };
      case 'count_tick':
        return {
          durationSec: 0.08,
          render: (ctx, startTime, dest) => this.renderCountTick(ctx, startTime, dest, 680),
        };
      case 'oops':
        return {
          durationSec: 0.36,
          render: (ctx, startTime, dest) => this.renderOops(ctx, startTime, dest),
        };
      case 'crunch':
        return {
          durationSec: 0.16,
          render: (ctx, startTime, dest) => this.renderCrunch(ctx, startTime, dest),
        };
      case 'laser':
        return {
          durationSec: 0.2,
          render: (ctx, startTime, dest) => this.renderLaser(ctx, startTime, dest),
        };
      case 'coin':
        return {
          durationSec: 0.32,
          render: (ctx, startTime, dest) => this.renderCoin(ctx, startTime, dest),
        };
      case 'train_whistle':
        return {
          durationSec: 0.65,
          render: (ctx, startTime, dest) => this.renderTrainWhistle(ctx, startTime, dest),
        };
      default:
        break;
    }

    if (key.startsWith('animal_')) {
      const animalType = key.slice(7) as AnimalCallType;
      if (ANIMAL_TYPES.includes(animalType)) {
        return {
          durationSec: 0.55,
          render: (ctx, startTime, dest) => this.renderAnimalCall(ctx, startTime, dest, animalType),
        };
      }
    }

    if (key.startsWith('letter_') && key.length === 8) {
      const letter = key.slice(7);
      return {
        durationSec: 0.32,
        render: (ctx, startTime, dest) => this.renderLetterTone(ctx, startTime, dest, letter),
      };
    }

    if (key.startsWith('bgm_')) {
      const idx = Number(key.slice(4));
      const freq = BGM_SCALE_NOTES[idx];
      if (typeof freq === 'number') {
        return {
          durationSec: 0.4,
          render: (ctx, startTime, dest) => this.renderBgmBeat(ctx, startTime, dest, freq),
        };
      }
    }

    return null;
  }

  private playCachedBuffer(
    ctx: AudioContext,
    key: string,
    destination?: AudioNode,
    playbackRate: number = 1
  ): boolean {
    const buffer = this.bufferCache.get(key);
    if (!buffer) return false;

    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      if (playbackRate !== 1 && source.playbackRate) {
        source.playbackRate.setValueAtTime(playbackRate, ctx.currentTime);
      }
      source.connect(this.getLiveDestination(ctx, destination));
      source.start(ctx.currentTime);
      return true;
    } catch {
      return false;
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.writePersistedMute(muted);

    if (this.masterGainNode && this.ctx) {
      try {
        this.masterGainNode.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
      } catch {
        this.masterGainNode.gain.value = muted ? 0 : 0.85;
      }
    }
    if (this.musicGainNode && this.ctx) {
      try {
        this.musicGainNode.gain.setTargetAtTime(muted ? 0 : 0.045, this.ctx.currentTime, 0.02);
      } catch {
        this.musicGainNode.gain.value = muted ? 0 : 0.045;
      }
    }

    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore TTS cancel errors
      }
    }

    this.muteListeners.forEach((cb) => {
      try {
        cb(muted);
      } catch {
        // Keep other listeners safe
      }
    });
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public subscribeMute(listener: (muted: boolean) => void): () => void {
    this.muteListeners.add(listener);
    return () => {
      this.muteListeners.delete(listener);
    };
  }

  /**
   * Shared SSR-safe Web Speech API helper synchronized with game mute state.
   */
  public speak(text: string, options: { rate?: number; pitch?: number } = {}): void {
    if (this.isMuted || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = options.rate ?? 0.92;
      utterance.pitch = options.pitch ?? 1.1;

      const voices = synth.getVoices?.() || [];
      const preferredVoice =
        voices.find((v) => v.lang?.toLowerCase().startsWith('en') && v.localService) ||
        voices.find((v) => v.lang?.toLowerCase().startsWith('en'));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      synth.speak(utterance);
    } catch {
      // Safe silent fallback when TTS is restricted
    }
  }

  private scheduleSoftEnvelope(
    gain: GainNode,
    startTime: number,
    peak: number,
    attackSec: number,
    endTime: number
  ): void {
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime);
  }

  private renderPop(ctx: BaseAudioContext, startTime: number, destination: AudioNode): void {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(430, startTime);
    osc.frequency.exponentialRampToValueAtTime(860, startTime + 0.085);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(860, startTime);
    overtone.frequency.exponentialRampToValueAtTime(1290, startTime + 0.085);

    this.scheduleSoftEnvelope(gain, startTime, 0.18, 0.005, startTime + 0.1);
    this.scheduleSoftEnvelope(overtoneGain, startTime, 0.05, 0.005, startTime + 0.08);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(destination);
    overtoneGain.connect(destination);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + 0.105);
    overtone.stop(startTime + 0.09);
  }

  private renderSnap(ctx: BaseAudioContext, startTime: number, destination: AudioNode): void {
    const bodyOsc = ctx.createOscillator();
    const chimeOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    const chimeGain = ctx.createGain();

    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(523.25, startTime); // C5
    bodyOsc.frequency.exponentialRampToValueAtTime(783.99, startTime + 0.12); // G5

    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(1046.5, startTime + 0.02); // C6

    this.scheduleSoftEnvelope(bodyGain, startTime, 0.22, 0.006, startTime + 0.15);
    this.scheduleSoftEnvelope(chimeGain, startTime + 0.02, 0.09, 0.006, startTime + 0.16);

    bodyOsc.connect(bodyGain);
    chimeOsc.connect(chimeGain);
    bodyGain.connect(destination);
    chimeGain.connect(destination);

    bodyOsc.start(startTime);
    chimeOsc.start(startTime + 0.02);
    bodyOsc.stop(startTime + 0.16);
    chimeOsc.stop(startTime + 0.17);
  }

  private renderStar(
    ctx: BaseAudioContext,
    startTime: number,
    destination: AudioNode,
    starIndex: number
  ): void {
    const freq = STAR_NOTES[((starIndex % STAR_NOTES.length) + STAR_NOTES.length) % STAR_NOTES.length];

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, startTime + 0.28);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, startTime);
    harmonic.frequency.exponentialRampToValueAtTime(freq * 3, startTime + 0.28);

    this.scheduleSoftEnvelope(gain, startTime, 0.24, 0.008, startTime + 0.42);
    this.scheduleSoftEnvelope(harmonicGain, startTime, 0.07, 0.008, startTime + 0.32);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    gain.connect(destination);
    harmonicGain.connect(destination);

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + 0.43);
    harmonic.stop(startTime + 0.34);
  }

  private renderVictory(ctx: BaseAudioContext, startTime: number, destination: AudioNode): void {
    const chords = [
      [261.63, 329.63, 392.0], // C major
      [293.66, 369.99, 440.0], // D major
      [329.63, 415.3, 493.88], // E major
      [523.25, 659.25, 783.99, 1046.5], // C6 grand
    ];

    chords.forEach((chord, stepIndex) => {
      const stepTime = startTime + stepIndex * 0.15;
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = stepIndex === chords.length - 1 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, stepTime);

        this.scheduleSoftEnvelope(gain, stepTime, 0.1, 0.01, stepTime + 0.36);

        osc.connect(gain);
        gain.connect(destination);

        osc.start(stepTime);
        osc.stop(stepTime + 0.38);
      });
    });
  }

  private renderLevelUpFanfare(
    ctx: BaseAudioContext,
    startTime: number,
    destination: AudioNode
  ): void {
    const fanfareNotes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 987.77, 1046.5];

    fanfareNotes.forEach((freq, idx) => {
      const noteStart = startTime + idx * 0.075;
      const isLast = idx === fanfareNotes.length - 1;
      const duration = isLast ? 0.78 : 0.22;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = isLast ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, noteStart);

      const gainVal = isLast ? 0.22 : 0.13;
      this.scheduleSoftEnvelope(gain, noteStart, gainVal, 0.008, noteStart + duration);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(noteStart);
      osc.stop(noteStart + duration + 0.04);

      if (isLast) {
        const shimmerOsc = ctx.createOscillator();
        const shimmerGain = ctx.createGain();
        shimmerOsc.type = 'sine';
        shimmerOsc.frequency.setValueAtTime(freq * 2, noteStart);
        this.scheduleSoftEnvelope(shimmerGain, noteStart, 0.09, 0.01, noteStart + duration * 0.9);
        shimmerOsc.connect(shimmerGain);
        shimmerGain.connect(destination);
        shimmerOsc.start(noteStart);
        shimmerOsc.stop(noteStart + duration);
      }
    });
  }

  private renderCountTick(
    ctx: BaseAudioContext,
    startTime: number,
    destination: AudioNode,
    freq: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    this.scheduleSoftEnvelope(gain, startTime, 0.075, 0.004, startTime + 0.055);

    osc.connect(gain);
    gain.connect(destination);

    osc.start(startTime);
    osc.stop(startTime + 0.065);
  }

  private renderOops(ctx: BaseAudioContext, startTime: number, destination: AudioNode): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(330, startTime);
    osc.frequency.linearRampToValueAtTime(262, startTime + 0.16);
    osc.frequency.linearRampToValueAtTime(294, startTime + 0.31);

    this.scheduleSoftEnvelope(gain, startTime, 0.13, 0.01, startTime + 0.33);

    osc.connect(gain);
    gain.connect(destination);

    osc.start(startTime);
    osc.stop(startTime + 0.34);
  }

  private renderLetterTone(
    ctx: BaseAudioContext,
    startTime: number,
    destination: AudioNode,
    letter: string
  ): void {
    const charCode = (letter || 'A').toUpperCase().charCodeAt(0);
    const offset = (((charCode - 65) % 26) + 26) % 26;
    const baseFreq = 320 + offset * 18;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.04, startTime + 0.22);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(baseFreq * 2, startTime);

    this.scheduleSoftEnvelope(gain, startTime, 0.2, 0.008, startTime + 0.28);
    this.scheduleSoftEnvelope(harmonicGain, startTime, 0.05, 0.008, startTime + 0.22);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    gain.connect(destination);
    harmonicGain.connect(destination);

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + 0.29);
    harmonic.stop(startTime + 0.24);
  }

  private renderBgmBeat(
    ctx: BaseAudioContext,
    startTime: number,
    destination: AudioNode,
    noteFreq: number
  ): void {
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(noteFreq, startTime);

    this.scheduleSoftEnvelope(noteGain, startTime, 0.075, 0.012, startTime + 0.34);

    osc.connect(noteGain);
    noteGain.connect(destination);

    osc.start(startTime);
    osc.stop(startTime + 0.36);
  }

  private renderCrunch(ctx: BaseAudioContext, startTime: number, destination: AudioNode): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, startTime);
    osc.frequency.exponentialRampToValueAtTime(68, startTime + 0.12);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, startTime);

    this.scheduleSoftEnvelope(gain, startTime, 0.22, 0.005, startTime + 0.13);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(destination);

    osc.start(startTime);
    osc.stop(startTime + 0.14);
  }

  private renderLaser(ctx: BaseAudioContext, startTime: number, destination: AudioNode): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, startTime);
    osc.frequency.exponentialRampToValueAtTime(220, startTime + 0.16);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, startTime);
    filter.frequency.exponentialRampToValueAtTime(450, startTime + 0.16);

    this.scheduleSoftEnvelope(gain, startTime, 0.16, 0.006, startTime + 0.17);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(destination);

    osc.start(startTime);
    osc.stop(startTime + 0.18);
  }

  private renderCoin(ctx: BaseAudioContext, startTime: number, destination: AudioNode): void {
    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();
    const shimmerGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, startTime); // B5
    osc.frequency.setValueAtTime(1318.51, startTime + 0.075); // E6

    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(1975.53, startTime + 0.075); // B6

    this.scheduleSoftEnvelope(gain, startTime, 0.18, 0.005, startTime + 0.29);
    this.scheduleSoftEnvelope(shimmerGain, startTime + 0.075, 0.06, 0.005, startTime + 0.26);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    gain.connect(destination);
    shimmerGain.connect(destination);

    osc.start(startTime);
    shimmer.start(startTime + 0.075);
    osc.stop(startTime + 0.3);
    shimmer.stop(startTime + 0.27);
  }

  private renderTrainWhistle(ctx: BaseAudioContext, startTime: number, destination: AudioNode): void {
    const freqs = [783.99, 987.77]; // Cheerful G5 + B5 train toot
    const pulses = [
      { offset: 0, dur: 0.18 },
      { offset: 0.24, dur: 0.34 },
    ];

    pulses.forEach((pulse) => {
      const t0 = startTime + pulse.offset;
      freqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.linearRampToValueAtTime(freq * 1.02, t0 + pulse.dur);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2100, t0);

        this.scheduleSoftEnvelope(gain, t0, 0.11, 0.02, t0 + pulse.dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(destination);

        osc.start(t0);
        osc.stop(t0 + pulse.dur + 0.02);
      });
    });
  }

  private renderAnimalCall(
    ctx: BaseAudioContext,
    startTime: number,
    destination: AudioNode,
    animalType: AnimalCallType
  ): void {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.connect(destination);

    if (animalType === 'cow') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, startTime);
      osc.frequency.linearRampToValueAtTime(165, startTime + 0.18);
      osc.frequency.linearRampToValueAtTime(130, startTime + 0.48);
      filter.frequency.setValueAtTime(520, startTime);
      this.scheduleSoftEnvelope(gain, startTime, 0.16, 0.03, startTime + 0.5);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + 0.52);
      return;
    }

    if (animalType === 'duck') {
      filter.frequency.setValueAtTime(1400, startTime);
      [0, 0.18].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = startTime + offset;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.exponentialRampToValueAtTime(290, t + 0.12);
        this.scheduleSoftEnvelope(gain, t, 0.2, 0.01, t + 0.13);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(t);
        osc.stop(t + 0.14);
      });
      return;
    }

    if (animalType === 'frog') {
      filter.frequency.setValueAtTime(1200, startTime);
      [0, 0.2].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = startTime + offset;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(170, t);
        osc.frequency.exponentialRampToValueAtTime(430, t + 0.11);
        this.scheduleSoftEnvelope(gain, t, 0.2, 0.01, t + 0.14);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(t);
        osc.stop(t + 0.15);
      });
      return;
    }

    if (animalType === 'lion') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(128, startTime);
      osc.frequency.exponentialRampToValueAtTime(78, startTime + 0.45);
      filter.frequency.setValueAtTime(420, startTime);
      this.scheduleSoftEnvelope(gain, startTime, 0.18, 0.025, startTime + 0.48);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + 0.5);
      return;
    }

    if (animalType === 'sheep') {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(315, startTime);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(10, startTime);
      lfoGain.gain.setValueAtTime(18, startTime);
      filter.frequency.setValueAtTime(980, startTime);
      this.scheduleSoftEnvelope(gain, startTime, 0.18, 0.02, startTime + 0.44);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(gain);
      gain.connect(filter);
      lfo.start(startTime);
      osc.start(startTime);
      lfo.stop(startTime + 0.46);
      osc.stop(startTime + 0.46);
      return;
    }

    // songbird chirp
    filter.frequency.setValueAtTime(3400, startTime);
    [0, 0.17].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = startTime + offset;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 1320 : 1480, t);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 1980 : 2240, t + 0.09);
      this.scheduleSoftEnvelope(gain, t, 0.18, 0.008, t + 0.13);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(t);
      osc.stop(t + 0.14);
    });
  }

  public playPop(): void {
    if (this.isMuted || !this.canTrigger('pop', 35)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (!this.playCachedBuffer(ctx, 'pop')) {
      this.renderPop(ctx, ctx.currentTime, this.getLiveDestination(ctx));
    }
  }

  public playSnap(): void {
    if (this.isMuted || !this.canTrigger('snap', 45)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (!this.playCachedBuffer(ctx, 'snap')) {
      this.renderSnap(ctx, ctx.currentTime, this.getLiveDestination(ctx));
    }
  }

  public playStar(starIndex: number = 0): void {
    if (this.isMuted || !this.canTrigger(`star_${starIndex}`, 60)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    const normalizedIdx = ((starIndex % STAR_NOTES.length) + STAR_NOTES.length) % STAR_NOTES.length;
    if (!this.playCachedBuffer(ctx, `star_${normalizedIdx}`)) {
      this.renderStar(ctx, ctx.currentTime, this.getLiveDestination(ctx), normalizedIdx);
    }
  }

  public playVictory(): void {
    if (this.isMuted || !this.canTrigger('victory', 250)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (!this.playCachedBuffer(ctx, 'victory')) {
      this.renderVictory(ctx, ctx.currentTime, this.getLiveDestination(ctx));
    }
  }

  public playLevelUpFanfare(): void {
    if (this.isMuted || !this.canTrigger('level_up_fanfare', 300)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (!this.playCachedBuffer(ctx, 'level_up_fanfare')) {
      this.renderLevelUpFanfare(ctx, ctx.currentTime, this.getLiveDestination(ctx));
    }
  }

  public playCountTick(): void {
    if (this.isMuted || !this.canTrigger('count_tick', 45)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    const pitchRate = 0.88 + Math.random() * 0.28;
    if (!this.playCachedBuffer(ctx, 'count_tick', undefined, pitchRate)) {
      this.renderCountTick(ctx, ctx.currentTime, this.getLiveDestination(ctx), 600 + Math.random() * 200);
    }
  }

  public playOops(): void {
    if (this.isMuted || !this.canTrigger('oops', 120)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (!this.playCachedBuffer(ctx, 'oops')) {
      this.renderOops(ctx, ctx.currentTime, this.getLiveDestination(ctx));
    }
  }

  public playLetterTone(letter: string): void {
    if (this.isMuted || !this.canTrigger('letter', 45)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    const normalized = (letter || 'A').trim().toUpperCase().charAt(0);
    const key = normalized >= 'A' && normalized <= 'Z' ? `letter_${normalized}` : '';

    if (!key || !this.playCachedBuffer(ctx, key)) {
      this.renderLetterTone(ctx, ctx.currentTime, this.getLiveDestination(ctx), letter);
    }
  }

  public playTrainWhistle(): void {
    if (this.isMuted || !this.canTrigger('train_whistle', 250)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (!this.playCachedBuffer(ctx, 'train_whistle')) {
      this.renderTrainWhistle(ctx, ctx.currentTime, this.getLiveDestination(ctx));
    }
  }

  public playAnimalCall(animalType: AnimalCallType): void {
    if (this.isMuted || !this.canTrigger(`animal_${animalType}`, 140)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    const key = `animal_${animalType}`;
    if (!this.playCachedBuffer(ctx, key)) {
      this.renderAnimalCall(ctx, ctx.currentTime, this.getLiveDestination(ctx), animalType);
    }
  }

  public startKidBgm(): void {
    if (this.isMusicPlaying) return;
    const ctx = this.initContext();
    if (!ctx) return;

    this.musicGainNode = ctx.createGain();
    this.musicGainNode.gain.value = this.isMuted ? 0 : 0.045;
    this.musicGainNode.connect(this.getLiveDestination(ctx));
    this.isMusicPlaying = true;

    let step = 0;

    const playBeat = () => {
      if (!this.isMusicPlaying || !this.ctx || !this.musicGainNode) return;
      const noteIdx = step % BGM_SCALE_NOTES.length;
      const noteFreq = BGM_SCALE_NOTES[noteIdx];
      step = (step + 1) % 16;

      if (step % 2 === 0) {
        if (!this.playCachedBuffer(this.ctx, `bgm_${noteIdx}`, this.musicGainNode)) {
          this.renderBgmBeat(this.ctx, this.ctx.currentTime, this.musicGainNode, noteFreq);
        }
      }
    };

    this.musicInterval = window.setInterval(playBeat, 280);
  }

  public playCorrect(): void {
    this.playStar(1);
  }

  public playCelebration(): void {
    this.playVictory();
  }

  public playError(): void {
    this.playOops();
  }

  public playCrunch(): void {
    if (this.isMuted || !this.canTrigger('crunch', 60)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (!this.playCachedBuffer(ctx, 'crunch')) {
      this.renderCrunch(ctx, ctx.currentTime, this.getLiveDestination(ctx));
    }
  }

  public playLaser(): void {
    if (this.isMuted || !this.canTrigger('laser', 60)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (!this.playCachedBuffer(ctx, 'laser')) {
      this.renderLaser(ctx, ctx.currentTime, this.getLiveDestination(ctx));
    }
  }

  public playCoin(): void {
    if (this.isMuted || !this.canTrigger('coin', 50)) return;
    const ctx = this.initContext();
    if (!ctx) return;

    if (!this.playCachedBuffer(ctx, 'coin')) {
      this.renderCoin(ctx, ctx.currentTime, this.getLiveDestination(ctx));
    }
  }

  public stopKidBgm(): void {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    this.isMusicPlaying = false;
  }
}

export const soundEngine = new SoundEngine();
