// Offline Guided Voice Coach + Crisp Web Audio Beeps
// Uses browser Web Speech API (speechSynthesis) + synthesized Web Audio tones (100% offline)

export class VoiceCoach {
  constructor() {
    this.mode = 'voice'; // 'voice' | 'beeps' | 'mute'
    this.audioCtx = null;
    this.preferredVoice = null;
    this.initVoiceSelection();
  }

  initVoiceSelection() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      this.preferredVoice =
        voices.find((v) => /en[-_](US|GB)/i.test(v.lang) && /natural|samantha|google|daniel|enhanced/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        voices[0] ||
        null;
    };
    pick();
    window.speechSynthesis.onvoiceschanged = pick;
  }

  setMode(mode) {
    this.mode = mode;
    if (mode !== 'voice') this.cancelSpeech();
  }

  // Must be called synchronously inside a user tap ("Start Workout") to unlock iOS/Android audio & speech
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
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        // Silent priming utterance unlocks iOS Safari speech queue
        const u = new SpeechSynthesisUtterance('');
        u.volume = 0;
        window.speechSynthesis.speak(u);
      }
    } catch {
      // ignore
    }
  }

  cancelSpeech() {
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  speak(text, { interrupt = true } = {}) {
    if (this.mode !== 'voice' || !text) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (interrupt) window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (this.preferredVoice) u.voice = this.preferredVoice;
      u.lang = this.preferredVoice?.lang || 'en-US';
      u.rate = 1.03;
      u.pitch = 1.0;
      u.volume = 1.0;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore speech errors
    }
  }

  beep(freq = 880, durationMs = 130, volume = 0.25) {
    if (this.mode === 'mute') return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.audioCtx) this.audioCtx = new AC();
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + durationMs / 1000);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + durationMs / 1000);
    } catch {
      // ignore
    }
  }

  cueCountdownTick() {
    this.beep(740, 95, 0.22);
  }

  cueGo() {
    this.beep(1120, 240, 0.32);
  }

  cueRest() {
    this.beep(520, 220, 0.26);
  }

  cueFinish() {
    this.beep(1046, 160, 0.3);
    setTimeout(() => this.beep(1318, 320, 0.32), 190);
  }
}
