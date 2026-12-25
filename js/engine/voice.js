// Natural Studio Neural Coach Voice Player (Pre-recorded MP3s + Crisp Gym Chimes)
// Uses bundled offline MP3s generated with Apache-2.0 Kokoro-82M (<4.5s clips) — commercial-safe & zero robotic speechSynthesis!

export class VoiceCoach {
  constructor() {
    this.mode = 'voice'; // 'voice' | 'beeps' | 'mute'
    this.audioCtx = null;
    this.player = null;
    this.queue = [];
    this.isPlaying = false;
  }

  setMode(mode) {
    this.mode = mode;
    if (mode !== 'voice') this.stopSpeech();
  }

  // Must be called synchronously inside a user tap ("Start Workout") so iOS Safari & Android Chrome unlock playback!
  unlock() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        if (!this.audioCtx) this.audioCtx = new AC();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      }
    } catch {
      // ignore
    }

    try {
      if (!this.player) {
        this.player = new Audio();
        this.player.preload = 'auto';
        this.player.playsInline = true;
        this.player.addEventListener('ended', () => {
          this.isPlaying = false;
          this.drainQueue();
        });
        this.player.addEventListener('error', () => {
          this.isPlaying = false;
          this.drainQueue();
        });
      }
      // Prime HTMLAudioElement on user gesture with a tiny silent data URI
      this.player.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      const p = this.player.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      // ignore
    }
  }

  stopSpeech() {
    this.queue = [];
    this.isPlaying = false;
    try {
      if (this.player) {
        this.player.pause();
        this.player.currentTime = 0;
      }
    } catch {
      // ignore
    }
  }

  playClip(url, { interrupt = true } = {}) {
    if (this.mode !== 'voice' || !url) return;
    if (!this.player) this.unlock();
    if (interrupt) {
      this.queue = [url];
      this.isPlaying = false;
      try {
        this.player.pause();
      } catch {
        // ignore
      }
      this.drainQueue();
    } else {
      this.queue.push(url);
      if (!this.isPlaying) this.drainQueue();
    }
  }

  drainQueue() {
    if (this.isPlaying || !this.queue.length || this.mode !== 'voice') return;
    const nextUrl = this.queue.shift();
    if (!this.player) return;
    this.isPlaying = true;
    this.player.src = nextUrl;
    const p = this.player.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        this.isPlaying = false;
        this.drainQueue();
      });
    }
  }

  playCue(cueKey, opts = {}) {
    this.playClip(`./assets/audio/${cueKey}.mp3`, opts);
  }

  playExercise(exId, opts = {}) {
    if (!exId) return;
    this.playClip(`./assets/audio/ex/${exId}.mp3`, opts);
  }

  // Clean, pleasant gym-grade musical chimes (Web Audio API)
  tone(freq, durationMs, volume = 0.2, delaySec = 0, type = 'triangle') {
    if (this.mode === 'mute') return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.audioCtx) this.audioCtx = new AC();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      const start = this.audioCtx.currentTime + delaySec;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + durationMs / 1000);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(start);
      osc.stop(start + durationMs / 1000 + 0.02);
    } catch {
      // ignore
    }
  }

  cueCountdownTick() {
    this.tone(660, 90, 0.16, 0, 'sine');
  }

  cueGo() {
    // Bright ascending 2-note gym chime
    this.tone(659.25, 110, 0.18, 0, 'triangle');
    this.tone(987.77, 220, 0.22, 0.09, 'triangle');
  }

  cueRest() {
    // Calm descending 2-note chime
    this.tone(587.33, 130, 0.16, 0, 'sine');
    this.tone(440, 220, 0.16, 0.1, 'sine');
  }

  cueFinish() {
    // Celebratory 3-note chord arpeggio
    this.tone(523.25, 150, 0.2, 0, 'triangle');
    this.tone(659.25, 150, 0.2, 0.12, 'triangle');
    this.tone(783.99, 280, 0.24, 0.24, 'triangle');
  }
}
