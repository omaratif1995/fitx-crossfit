// Built-in CrossFit Gym Timer Engine (EMOM / AMRAP / For Time / Intervals / Countdown)
// Uses Web Audio API synthesized tones (100% offline) + Screen Wake Lock API

export class WorkoutTimer {
  constructor({ onTick, onFinish, onStateChange }) {
    this.onTick = onTick;
    this.onFinish = onFinish;
    this.onStateChange = onStateChange;

    this.mode = 'emom';       // 'emom' | 'amrap' | 'fortime' | 'intervals' | 'countdown'
    this.label = 'EMOM 16';
    this.soundEnabled = true;

    // Configurable parameters
    this.config = {
      seconds: 900,
      intervalSec: 60,
      rounds: 16,
      workSec: 60,
      restSec: 60
    };

    // Runtime state
    this.status = 'idle';     // 'idle' | 'countdown' | 'running' | 'paused' | 'done'
    this.preCountSec = 5;
    this.elapsedMs = 0;
    this.lastFrameTime = null;
    this.rafId = null;
    this.lastBeepKey = '';
    this.wakeLock = null;
    this.audioCtx = null;
  }

  configure({ mode, label, seconds, intervalSec, rounds, workSec, restSec }) {
    this.stop(false);
    this.mode = mode || this.mode;
    this.label = label || this.getDefaultLabel();
    if (seconds !== undefined) this.config.seconds = Math.max(10, Number(seconds));
    if (intervalSec !== undefined) this.config.intervalSec = Math.max(10, Number(intervalSec));
    if (rounds !== undefined) this.config.rounds = Math.max(1, Number(rounds));
    if (workSec !== undefined) this.config.workSec = Math.max(5, Number(workSec));
    if (restSec !== undefined) this.config.restSec = Math.max(0, Number(restSec));
    this.emitTick();
    this.onStateChange?.(this.getSnapshot());
  }

  getDefaultLabel() {
    if (this.mode === 'emom') return `EMOM (${this.config.rounds} x ${this.config.intervalSec}s)`;
    if (this.mode === 'amrap') return `AMRAP ${Math.round(this.config.seconds / 60)} min`;
    if (this.mode === 'fortime') return `For Time (${Math.round(this.config.seconds / 60)}m Cap)`;
    if (this.mode === 'intervals') return `Intervals (${this.config.rounds}x ${this.config.workSec}s/${this.config.restSec}s)`;
    return `Countdown (${Math.round(this.config.seconds / 60)} min)`;
  }

  getTotalDurationSec() {
    if (this.mode === 'emom') return this.config.intervalSec * this.config.rounds;
    if (this.mode === 'intervals') return (this.config.workSec + this.config.restSec) * this.config.rounds;
    return this.config.seconds;
  }

  ensureAudio() {
    if (!this.soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && !this.audioCtx) {
        this.audioCtx = new AC();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
    } catch {
      // Audio unavailable
    }
  }

  beep(freq = 880, durationMs = 140, volume = 0.25) {
    if (!this.soundEnabled) return;
    this.ensureAudio();
    if (!this.audioCtx) return;
    try {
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
      // Ignore audio errors
    }
  }

  async requestWakeLock() {
    try {
      if ('wakeLock' in navigator && !this.wakeLock) {
        this.wakeLock = await navigator.wakeLock.request('screen');
      }
    } catch {
      // Optional browser capability
    }
  }

  releaseWakeLock() {
    try {
      if (this.wakeLock) {
        this.wakeLock.release();
        this.wakeLock = null;
      }
    } catch {
      // Ignore
    }
  }

  start() {
    this.ensureAudio();
    this.requestWakeLock();
    if (this.status === 'idle' || this.status === 'done') {
      this.elapsedMs = 0;
      this.preCountSec = 5;
      this.status = 'countdown';
      this.lastBeepKey = '';
      this.beep(660, 120);
    } else if (this.status === 'paused') {
      this.status = this.preCountSec > 0 ? 'countdown' : 'running';
    }
    this.lastFrameTime = performance.now();
    this.onStateChange?.(this.getSnapshot());
    this.loop();
  }

  pause() {
    if (this.status === 'running' || this.status === 'countdown') {
      this.status = 'paused';
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
      this.releaseWakeLock();
      this.onStateChange?.(this.getSnapshot());
    }
  }

  stop(notify = true) {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.status = 'idle';
    this.elapsedMs = 0;
    this.preCountSec = 5;
    this.lastBeepKey = '';
    this.releaseWakeLock();
    if (notify) {
      this.emitTick();
      this.onStateChange?.(this.getSnapshot());
    }
  }

  loop = () => {
    if (this.status !== 'running' && this.status !== 'countdown') return;
    const now = performance.now();
    const dt = now - this.lastFrameTime;
    this.lastFrameTime = now;

    if (this.status === 'countdown') {
      this.preCountSec -= dt / 1000;
      const ceilPre = Math.ceil(this.preCountSec);
      if (ceilPre >= 1 && ceilPre <= 3) {
        const k = `pre-${ceilPre}`;
        if (k !== this.lastBeepKey) {
          this.lastBeepKey = k;
          this.beep(740, 110);
        }
      }
      if (this.preCountSec <= 0) {
        this.preCountSec = 0;
        this.status = 'running';
        this.elapsedMs = 0;
        this.lastBeepKey = 'go';
        this.beep(1120, 280, 0.35);
        this.onStateChange?.(this.getSnapshot());
      }
    } else if (this.status === 'running') {
      this.elapsedMs += dt;
      const totalMs = this.getTotalDurationSec() * 1000;
      this.checkCueBeeps();
      if (this.elapsedMs >= totalMs) {
        this.elapsedMs = totalMs;
        this.status = 'done';
        this.beep(1046, 180, 0.35);
        setTimeout(() => this.beep(1318, 360, 0.35), 210);
        this.releaseWakeLock();
        this.emitTick();
        this.onStateChange?.(this.getSnapshot());
        this.onFinish?.(this.getSnapshot());
        return;
      }
    }

    this.emitTick();
    this.rafId = requestAnimationFrame(this.loop);
  };

  checkCueBeeps() {
    const secElapsed = Math.floor(this.elapsedMs / 1000);
    const totalSec = this.getTotalDurationSec();
    const remainingTotal = totalSec - secElapsed;

    if (remainingTotal <= 3 && remainingTotal >= 1) {
      const k = `end-${remainingTotal}`;
      if (k !== this.lastBeepKey) {
        this.lastBeepKey = k;
        this.beep(760, 100);
      }
      return;
    }

    if (this.mode === 'emom') {
      const remInRound = this.config.intervalSec - (secElapsed % this.config.intervalSec);
      if (remInRound <= 3 && remInRound >= 1 && secElapsed > 0) {
        const k = `emom-${secElapsed}`;
        if (k !== this.lastBeepKey) {
          this.lastBeepKey = k;
          this.beep(720, 90);
        }
      } else if (secElapsed > 0 && secElapsed % this.config.intervalSec === 0) {
        const k = `emom-go-${secElapsed}`;
        if (k !== this.lastBeepKey) {
          this.lastBeepKey = k;
          this.beep(1080, 220, 0.32);
        }
      }
    } else if (this.mode === 'intervals') {
      const cycle = this.config.workSec + this.config.restSec;
      const pos = secElapsed % cycle;
      if (pos === 0 && secElapsed > 0) {
        const k = `int-work-${secElapsed}`;
        if (k !== this.lastBeepKey) {
          this.lastBeepKey = k;
          this.beep(1100, 240, 0.32);
        }
      } else if (this.config.restSec > 0 && pos === this.config.workSec) {
        const k = `int-rest-${secElapsed}`;
        if (k !== this.lastBeepKey) {
          this.lastBeepKey = k;
          this.beep(520, 240, 0.3);
        }
      }
    }
  }

  getSnapshot() {
    const totalSec = this.getTotalDurationSec();
    const elapsedSec = Math.floor(this.elapsedMs / 1000);
    const remainingTotal = Math.max(0, totalSec - elapsedSec);
    const progressPct = totalSec > 0 ? Math.min(100, (this.elapsedMs / (totalSec * 1000)) * 100) : 0;

    if (this.status === 'countdown') {
      return {
        status: this.status,
        mode: this.mode,
        label: this.label,
        phaseText: 'GET READY',
        phaseKind: 'countdown',
        displayTime: `00:0${Math.max(1, Math.ceil(this.preCountSec))}`,
        subText: 'Brace your core & get in position',
        progressPct: 0
      };
    }

    if (this.status === 'done') {
      return {
        status: this.status,
        mode: this.mode,
        label: this.label,
        phaseText: 'COMPLETE!',
        phaseKind: 'work',
        displayTime: formatClock(this.mode === 'fortime' ? totalSec : 0),
        subText: `Finished ${this.label} — log your score!`,
        progressPct: 100
      };
    }

    if (this.mode === 'emom') {
      const round = Math.min(this.config.rounds, Math.floor(elapsedSec / this.config.intervalSec) + 1);
      const remRound = this.status === 'idle'
        ? this.config.intervalSec
        : this.config.intervalSec - (elapsedSec % this.config.intervalSec);
      return {
        status: this.status,
        mode: this.mode,
        label: this.label,
        phaseText: `ROUND ${round} OF ${this.config.rounds}`,
        phaseKind: 'work',
        displayTime: formatClock(remRound),
        subText: `Total remaining: ${formatClock(remainingTotal)}`,
        progressPct
      };
    }

    if (this.mode === 'intervals') {
      const cycle = this.config.workSec + this.config.restSec;
      const round = Math.min(this.config.rounds, Math.floor(elapsedSec / cycle) + 1);
      const pos = elapsedSec % cycle;
      const isWork = this.status === 'idle' ? true : pos < this.config.workSec;
      const remSeg = this.status === 'idle'
        ? this.config.workSec
        : isWork
          ? this.config.workSec - pos
          : cycle - pos;
      return {
        status: this.status,
        mode: this.mode,
        label: this.label,
        phaseText: isWork ? `WORK • ROUND ${round}/${this.config.rounds}` : `REST • ROUND ${round}/${this.config.rounds}`,
        phaseKind: isWork ? 'work' : 'rest',
        displayTime: formatClock(remSeg),
        subText: `Total remaining: ${formatClock(remainingTotal)}`,
        progressPct
      };
    }

    if (this.mode === 'fortime') {
      return {
        status: this.status,
        mode: this.mode,
        label: this.label,
        phaseText: 'FOR TIME',
        phaseKind: 'work',
        displayTime: formatClock(elapsedSec),
        subText: `Time cap: ${formatClock(totalSec)} (${formatClock(remainingTotal)} left)`,
        progressPct
      };
    }

    // AMRAP or Countdown
    return {
      status: this.status,
      mode: this.mode,
      label: this.label,
      phaseText: this.mode === 'amrap' ? 'AMRAP' : 'COUNTDOWN',
      phaseKind: 'work',
      displayTime: formatClock(remainingTotal),
      subText: `Elapsed: ${formatClock(elapsedSec)} / ${formatClock(totalSec)}`,
      progressPct
    };
  }

  emitTick() {
    this.onTick?.(this.getSnapshot());
  }
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
