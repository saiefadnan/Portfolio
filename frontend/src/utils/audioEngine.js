const MUTED_KEY = 'adnan-portfolio-muted';

const BASS_NOTES = [55.0, 55.0, 55.0, 55.0, 43.65, 43.65, 49.0, 41.2]; // A1, F1, G1, E1
const ARP_NOTES = [
  220.0, 261.63, 329.63, 392.0, 329.63, 261.63, 220.0, 293.66,
  174.61, 220.0, 261.63, 349.23, 196.0, 246.94, 293.66, 392.0,
];

function readMutedPref() {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTED_KEY) === '1';
  } catch {
    return false;
  }
}

function writeMutedPref(muted) {
  try {
    if (typeof localStorage === 'undefined') return;
    if (muted) localStorage.setItem(MUTED_KEY, '1');
    else localStorage.removeItem(MUTED_KEY);
  } catch {
    // Ignore storage quota/privacy mode failures
  }
}

class PortfolioAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.delayNode = null;
    this.enabled = false;
    this.userMuted = readMutedPref();
    this.armed = false;
    this.unlockHandler = null;
    this.stepTimer = null;
    this.step = 0;
    this.listeners = new Set();

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.enabled && !this.userMuted && this.ctx?.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      });
    }
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.0001;
      this.musicBus.connect(this.master);

      this.delayNode = this.ctx.createDelay(0.6);
      this.delayNode.delayTime.value = 0.26;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.28;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1800;
      this.delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.musicBus);
    }
    if (this.enabled && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    const state = this.getState();
    this.listeners.forEach((fn) => fn(this.enabled, state));
  }

  getState() {
    return {
      enabled: this.enabled,
      userMuted: this.userMuted,
      awaitingGesture: !this.enabled && !this.userMuted,
    };
  }

  isEnabled() {
    return this.enabled;
  }

  isUserMuted() {
    return this.userMuted;
  }

  toggle() {
    if (this.enabled) {
      this.userMuted = true;
      writeMutedPref(true);
      this.disarmAutoplay();
      this.stop();
    } else {
      this.userMuted = false;
      writeMutedPref(false);
      this.disarmAutoplay();
      this.start({ playClick: true });
    }
    return this.enabled;
  }

  armAutoplay() {
    if (this.armed || this.userMuted || this.enabled || typeof window === 'undefined') return;
    this.armed = true;
    const handleGesture = (event) => {
      if (this.userMuted || this.enabled) {
        this.disarmAutoplay();
        return;
      }
      if (window.__portfolioIntroActive) return;
      if (event?.target instanceof Element && event.target.closest('.site-nav__pulse')) {
        return;
      }
      this.start({ playClick: false });
    };
    this.unlockHandler = handleGesture;
    window.addEventListener('pointerdown', handleGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleGesture, { capture: true, passive: true });
    window.addEventListener('touchend', handleGesture, { capture: true, passive: true });
    window.addEventListener('click', handleGesture, { capture: true, passive: true });
  }

  disarmAutoplay() {
    if (!this.armed || !this.unlockHandler || typeof window === 'undefined') return;
    window.removeEventListener('pointerdown', this.unlockHandler, { capture: true });
    window.removeEventListener('keydown', this.unlockHandler, { capture: true });
    window.removeEventListener('touchend', this.unlockHandler, { capture: true });
    window.removeEventListener('click', this.unlockHandler, { capture: true });
    this.unlockHandler = null;
    this.armed = false;
  }

  initDefaultPlayback() {
    if (this.userMuted || this.enabled) return;
    if (typeof window !== 'undefined' && !window.__portfolioIntroActive) {
      this.start({ playClick: false });
    }
    if (!this.enabled) {
      this.armAutoplay();
    }
  }

  startIfDefault() {
    if (this.userMuted || this.enabled) return false;
    this.disarmAutoplay();
    this.start({ playClick: true });
    return this.enabled;
  }

  activatePlayback(ctx, playClick) {
    if (this.enabled) return;
    this.disarmAutoplay();
    this.enabled = true;
    this.notify();

    const now = ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), now);
    this.musicBus.gain.exponentialRampToValueAtTime(0.24, now + 0.55);
    if (playClick) this.playClick();

    if (!this.stepTimer) {
      this.step = 0;
      this.tick();
      this.stepTimer = window.setInterval(() => this.tick(), 132);
    }
  }

  start({ playClick = true } = {}) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'running') {
      this.activatePlayback(ctx, playClick);
      return;
    }
    ctx.resume().then(() => {
      if (!this.userMuted && this.ctx?.state === 'running' && !this.enabled) {
        this.activatePlayback(this.ctx, playClick);
      }
    }).catch(() => {
      this.armAutoplay();
    });
  }

  stop() {
    this.enabled = false;
    this.notify();
    if (this.stepTimer) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.ctx && this.musicBus) {
      const now = this.ctx.currentTime;
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), now);
      this.musicBus.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    }
  }

  tick() {
    if (!this.enabled || !this.ctx || document.hidden) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const stepIdx = this.step;
    this.step += 1;

    // 1. Deep pulsing synth bass on quarter/eighth groove
    if (stepIdx % 2 === 0) {
      const bassFreq = BASS_NOTES[Math.floor(stepIdx / 8) % BASS_NOTES.length];
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(bassFreq, now);
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(bassFreq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.22);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.25);
      sub.stop(now + 0.25);
    }

    // 2. Soft kick pulse every 4 steps once bar 2 starts
    if (stepIdx >= 16 && stepIdx % 4 === 0) {
      const kick = ctx.createOscillator();
      const kGain = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(115, now);
      kick.frequency.exponentialRampToValueAtTime(38, now + 0.14);
      kGain.gain.setValueAtTime(0.45, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      kick.connect(kGain);
      kGain.connect(this.musicBus);
      kick.start(now);
      kick.stop(now + 0.17);
    }

    // 3. Upbeat synth-pop arpeggio after intro bar (bar 3+)
    if (stepIdx >= 32) {
      const note = ARP_NOTES[stepIdx % ARP_NOTES.length];
      const arp = ctx.createOscillator();
      const aGain = ctx.createGain();
      const aFilter = ctx.createBiquadFilter();
      arp.type = 'triangle';
      arp.frequency.setValueAtTime(note, now);
      aFilter.type = 'lowpass';
      aFilter.frequency.setValueAtTime(2200, now);
      aFilter.frequency.exponentialRampToValueAtTime(650, now + 0.18);

      aGain.gain.setValueAtTime(0.001, now);
      aGain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      aGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

      arp.connect(aFilter);
      aFilter.connect(aGain);
      aGain.connect(this.musicBus);
      aGain.connect(this.delayNode);
      arp.start(now);
      arp.stop(now + 0.2);
    }
  }

  playClick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playHover() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.022);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  playTransition() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.16);
  }
}

export const audioEngine = new PortfolioAudioEngine();
