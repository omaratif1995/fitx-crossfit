// Guided Workout Timeline Compiler & Live Auto-Advancing Session Runner
// Pairs every timed exercise & transition with natural pre-recorded neural voice MP3 clips!

import { getExerciseMeta } from '../ui/animations.js';

const BLOCK_NAMES = ['Warm-Up', 'Strength', 'Conditioning', 'Stretch'];

function shortName(name) {
  return String(name || '').split('(')[0].split('—')[0].trim();
}

function cleanCue(item) {
  const meta = getExerciseMeta(item.exId);
  return meta.steps?.[0] || item.cue || 'Keep core braced and move with control.';
}

export function buildWorkoutTimeline(workout) {
  const segments = [];
  const firstBlock = workout.blocks[0];
  const firstMove = firstBlock?.items?.[0];

  // Opening 5-sec Get Ready countdown
  segments.push({
    id: 'start-prep',
    kind: 'prep',
    blockIdx: 0,
    blockLabel: 'Get Ready',
    title: firstMove ? shortName(firstMove.name) : 'Warm-Up',
    rx: firstMove?.rx || 'Get in position',
    equipment: firstMove?.equipment || 'Floor mat',
    exId: firstMove?.exId || 'mcgill_big3',
    cue: firstMove ? cleanCue(firstMove) : 'Take a deep breath and brace your core.',
    item: firstMove || null,
    durationSec: 5,
    autoAdvance: true,
    roundLabel: `Level ${workout.phaseInfo.id} • ${workout.shortTitle}`,
    audioCue: 'get_ready',
    audioExId: null
  });

  workout.blocks.forEach((block, blockIdx) => {
    const blockLabel = BLOCK_NAMES[blockIdx] || block.title;
    const items = block.items || [];
    if (!items.length) return;

    // Transition rest between major blocks
    if (blockIdx > 0) {
      const nextFirst = items[0];
      const restSec = blockIdx === 3 ? 20 : 35;
      const doneCue =
        blockIdx === 1 ? 'warmup_done' : blockIdx === 2 ? 'strength_done' : 'conditioning_done';
      segments.push({
        id: `trans-${block.id}`,
        kind: 'rest',
        blockIdx,
        blockLabel: `Next: ${blockLabel}`,
        title: `Set up ${shortName(nextFirst.name)}`,
        rx: `Grab: ${nextFirst.equipment}`,
        equipment: nextFirst.equipment,
        exId: nextFirst.exId,
        cue: `${blockLabel} starts next — ${block.format}`,
        item: nextFirst,
        durationSec: restSec,
        autoAdvance: true,
        roundLabel: `Transition to Step ${blockIdx + 1}`,
        audioCue: doneCue,
        audioExId: null
      });
    }

    const t = block.timer || { mode: 'countdown', seconds: block.minutes * 60 };
    const totalBlockSec = Math.max(90, block.minutes * 60);

    // 1. EMOM
    if (t.mode === 'emom' && t.rounds && t.intervalSec) {
      const rounds = workout.totalMinutes <= 34 ? Math.max(4, Math.round(t.rounds * 0.7)) : t.rounds;
      const intervalSec = t.intervalSec;

      if (intervalSec >= 150 && items.length > 1) {
        for (let r = 1; r <= rounds; r++) {
          const workEach = Math.min(50, Math.floor((intervalSec * 0.6) / items.length));
          const restLeft = Math.max(25, intervalSec - workEach * items.length);

          items.forEach((it, idx) => {
            segments.push({
              id: `${block.id}-r${r}-i${idx}`,
              kind: 'work',
              blockIdx,
              blockLabel,
              title: shortName(it.name),
              rx: it.rx,
              equipment: it.equipment,
              exId: it.exId,
              cue: cleanCue(it),
              item: it,
              durationSec: workEach,
              autoAdvance: true,
              roundLabel: `Set ${r} of ${rounds} • Move ${idx + 1}/${items.length}`,
              audioCue: null,
              audioExId: it.exId
            });
          });

          if (r < rounds) {
            const nextMove = items[0];
            segments.push({
              id: `${block.id}-r${r}-rest`,
              kind: 'rest',
              blockIdx,
              blockLabel,
              title: 'Recover & Breathe',
              rx: `Set ${r + 1} starts when timer hits zero`,
              equipment: nextMove.equipment,
              exId: nextMove.exId,
              cue: `Shake it out. Next up: ${shortName(nextMove.name)}.`,
              item: nextMove,
              durationSec: restLeft,
              autoAdvance: true,
              roundLabel: `Rest after Set ${r} of ${rounds}`,
              audioCue: 'rest',
              audioExId: null
            });
          }
        }
        return;
      }

      for (let r = 0; r < rounds; r++) {
        const it = items[r % items.length];
        segments.push({
          id: `${block.id}-m${r + 1}`,
          kind: 'work',
          blockIdx,
          blockLabel,
          title: shortName(it.name),
          rx: it.rx,
          equipment: it.equipment,
          exId: it.exId,
          cue: cleanCue(it),
          item: it,
          durationSec: intervalSec,
          autoAdvance: true,
          roundLabel: `Minute ${r + 1} of ${rounds}`,
          audioCue: r >= items.length ? 'go' : null,
          audioExId: r < items.length ? it.exId : null
        });
      }
      return;
    }

    // 2. INTERVALS
    if (t.mode === 'intervals' && t.rounds && t.workSec) {
      const rounds = workout.totalMinutes <= 34 ? Math.max(4, Math.round(t.rounds * 0.75)) : t.rounds;
      for (let r = 0; r < rounds; r++) {
        const it = items[r % items.length];
        segments.push({
          id: `${block.id}-int-w${r + 1}`,
          kind: 'work',
          blockIdx,
          blockLabel,
          title: shortName(it.name),
          rx: it.rx,
          equipment: it.equipment,
          exId: it.exId,
          cue: cleanCue(it),
          item: it,
          durationSec: t.workSec,
          autoAdvance: true,
          roundLabel: `Work • Round ${r + 1} of ${rounds}`,
          audioCue: r >= items.length ? 'go' : null,
          audioExId: r < items.length ? it.exId : null
        });

        if (t.restSec > 0 && r < rounds - 1) {
          const nextIt = items[(r + 1) % items.length];
          segments.push({
            id: `${block.id}-int-r${r + 1}`,
            kind: 'rest',
            blockIdx,
            blockLabel,
            title: 'Easy Recovery',
            rx: `Next: ${shortName(nextIt.name)}`,
            equipment: nextIt.equipment,
            exId: nextIt.exId,
            cue: `Slow nasal breaths. Get ready for ${shortName(nextIt.name)}.`,
            item: nextIt,
            durationSec: t.restSec,
            autoAdvance: true,
            roundLabel: `Rest • Round ${r + 1} of ${rounds}`,
            audioCue: 'rest',
            audioExId: null
          });
        }
      }
      return;
    }

    // 3. AMRAP or FOR TIME (Self-paced CrossFit WOD)
    if (t.mode === 'amrap' || t.mode === 'fortime') {
      const wodSec = t.seconds || totalBlockSec;
      const firstIt = items[0];
      segments.push({
        id: `${block.id}-wod`,
        kind: 'wod',
        wodMode: t.mode,
        blockIdx,
        blockLabel,
        title: block.title,
        rx: block.format,
        equipment: firstIt.equipment,
        exId: firstIt.exId,
        cue: cleanCue(firstIt),
        item: firstIt,
        wodItems: items,
        durationSec: wodSec,
        autoAdvance: true,
        roundLabel: t.mode === 'amrap' ? `AMRAP • ${Math.round(wodSec / 60)} min` : `For Time • ${Math.round(wodSec / 60)}m Cap`,
        audioCue: null,
        audioExId: firstIt.exId
      });
      return;
    }

    // 4. CIRCUIT / WARM-UP / STRETCH
    const rounds = blockIdx === 0 ? 2 : blockIdx === 3 ? (items.length === 1 ? 1 : 2) : 3;
    const switchSec = items.length > 1 ? 10 : 0;
    const totalSwitches = Math.max(0, rounds * items.length - 1);
    const availableWork = Math.max(items.length * rounds * 25, totalBlockSec - totalSwitches * switchSec);
    const workPerMove = Math.max(25, Math.min(95, Math.round(availableWork / (rounds * items.length))));

    for (let r = 1; r <= rounds; r++) {
      items.forEach((it, idx) => {
        const isVeryFirst = r === 1 && idx === 0;
        if (!isVeryFirst && switchSec > 0) {
          segments.push({
            id: `${block.id}-r${r}-sw${idx}`,
            kind: 'rest',
            blockIdx,
            blockLabel,
            title: shortName(it.name),
            rx: it.rx,
            equipment: it.equipment,
            exId: it.exId,
            cue: `Get set — ${cleanCue(it)}`,
            item: it,
            durationSec: switchSec,
            autoAdvance: true,
            roundLabel: `Switch • Round ${r} of ${rounds}`,
            audioCue: 'switch',
            audioExId: null
          });
        }

        segments.push({
          id: `${block.id}-r${r}-m${idx}`,
          kind: 'work',
          blockIdx,
          blockLabel,
          title: shortName(it.name),
          rx: it.rx,
          equipment: it.equipment,
          exId: it.exId,
          cue: cleanCue(it),
          item: it,
          durationSec: workPerMove,
          autoAdvance: true,
          roundLabel: rounds > 1 ? `Round ${r} of ${rounds}` : `${blockLabel}`,
          audioCue: r > 1 ? 'go' : null,
          audioExId: r === 1 ? it.exId : null
        });
      });
    }
  });

  return segments;
}

export class GuidedSessionRunner {
  constructor({ voice, onUpdate, onSegmentChange, onComplete }) {
    this.voice = voice;
    this.onUpdate = onUpdate;
    this.onSegmentChange = onSegmentChange;
    this.onComplete = onComplete;

    this.segments = [];
    this.index = 0;
    this.segRemainingMs = 0;
    this.status = 'idle';
    this.lastFrame = null;
    this.rafId = null;
    this.wakeLock = null;

    this.wodStationIdx = 0;
    this.wodRound = 1;
    this.firedCues = new Set();
  }

  load(segments, startIndex = 0) {
    this.stop();
    this.segments = segments || [];
    this.index = Math.max(0, Math.min(startIndex, this.segments.length - 1));
    this.wodStationIdx = 0;
    this.wodRound = 1;
    this.enterSegment(this.index, false);
  }

  start() {
    if (!this.segments.length) return;
    this.voice.unlock();
    this.requestWakeLock();
    if (this.status === 'idle' || this.status === 'done') {
      this.status = 'running';
      this.enterSegment(this.index, true);
    } else if (this.status === 'paused') {
      this.status = 'running';
      this.voice.cueGo();
    }
    this.lastFrame = performance.now();
    this.onUpdate?.(this.getSnapshot());
    this.tick();
  }

  pause() {
    if (this.status !== 'running') return;
    this.status = 'paused';
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.voice.stopSpeech();
    this.releaseWakeLock();
    this.onUpdate?.(this.getSnapshot());
  }

  resume() {
    if (this.status === 'paused') this.start();
  }

  stop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.status = 'idle';
    this.voice.stopSpeech();
    this.releaseWakeLock();
  }

  addSeconds(extraSec = 15) {
    this.segRemainingMs += extraSec * 1000;
    this.onUpdate?.(this.getSnapshot());
  }

  nextSegment() {
    if (this.index + 1 >= this.segments.length) {
      this.finishWorkout();
      return;
    }
    this.enterSegment(this.index + 1, this.status === 'running');
    this.onSegmentChange?.(this.getSnapshot());
  }

  prevSegment() {
    const target = Math.max(0, this.index - 1);
    this.enterSegment(target, this.status === 'running');
    this.onSegmentChange?.(this.getSnapshot());
  }

  advanceWodStation() {
    const seg = this.segments[this.index];
    if (!seg || seg.kind !== 'wod' || !seg.wodItems?.length) return;
    this.wodStationIdx++;
    if (this.wodStationIdx >= seg.wodItems.length) {
      this.wodStationIdx = 0;
      this.wodRound++;
      this.voice.cueGo();
      this.voice.playCue('next_round', { interrupt: true });
    } else {
      const nextIt = seg.wodItems[this.wodStationIdx];
      this.voice.cueCountdownTick();
      this.voice.playExercise(nextIt.exId, { interrupt: true });
    }
    this.onSegmentChange?.(this.getSnapshot());
  }

  enterSegment(idx, announce = true) {
    this.index = idx;
    const seg = this.segments[idx];
    this.segRemainingMs = (seg?.durationSec || 30) * 1000;
    this.firedCues = new Set();
    this.wodStationIdx = 0;
    this.wodRound = 1;

    if (announce && seg) {
      if (seg.kind === 'rest') this.voice.cueRest();
      else if (seg.kind === 'work' || seg.kind === 'wod') this.voice.cueGo();
      else this.voice.cueCountdownTick();

      setTimeout(() => {
        if (this.status !== 'running' || this.index !== idx) return;
        if (seg.audioExId) this.voice.playExercise(seg.audioExId, { interrupt: true });
        else if (seg.audioCue) this.voice.playCue(seg.audioCue, { interrupt: true });
      }, 220);
    }
    this.onUpdate?.(this.getSnapshot());
  }

  finishWorkout() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.status = 'done';
    this.segRemainingMs = 0;
    this.releaseWakeLock();
    this.voice.cueFinish();
    setTimeout(() => this.voice.playCue('workout_done', { interrupt: true }), 260);
    const snap = this.getSnapshot();
    this.onUpdate?.(snap);
    this.onComplete?.(snap);
  }

  tick = () => {
    if (this.status !== 'running') return;
    const now = performance.now();
    const dt = Math.min(250, now - this.lastFrame);
    this.lastFrame = now;
    this.segRemainingMs -= dt;

    const seg = this.segments[this.index];
    const remSec = Math.ceil(this.segRemainingMs / 1000);
    const totalSec = seg?.durationSec || 30;

    // 3-2-1 countdown chimes
    if (remSec <= 3 && remSec >= 1 && !this.firedCues.has(`tick-${remSec}`)) {
      this.firedCues.add(`tick-${remSec}`);
      this.voice.cueCountdownTick();
    }

    // Halfway neural voice cue on longer work / WOD blocks
    const halfSec = Math.floor(totalSec / 2);
    if (totalSec >= 55 && remSec === halfSec && !this.firedCues.has('halfway')) {
      this.firedCues.add('halfway');
      if (seg.kind === 'work' || seg.kind === 'wod') {
        this.voice.playCue('halfway', { interrupt: false });
      }
    }

    // 10-second finish strong cue
    if (totalSec >= 30 && remSec === 10 && !this.firedCues.has('ten')) {
      this.firedCues.add('ten');
      if (seg.kind === 'work' || seg.kind === 'wod') {
        this.voice.playCue('ten_seconds', { interrupt: false });
      }
    }

    if (this.segRemainingMs <= 0) {
      if (this.index + 1 >= this.segments.length) {
        this.finishWorkout();
        return;
      }
      this.enterSegment(this.index + 1, true);
      this.onSegmentChange?.(this.getSnapshot());
    } else {
      this.onUpdate?.(this.getSnapshot());
    }

    this.rafId = requestAnimationFrame(this.tick);
  };

  getTotalDurationSec() {
    return this.segments.reduce((s, seg) => s + (seg.durationSec || 0), 0);
  }

  getTotalRemainingSec() {
    let rem = Math.max(0, Math.ceil(this.segRemainingMs / 1000));
    for (let i = this.index + 1; i < this.segments.length; i++) {
      rem += this.segments[i].durationSec || 0;
    }
    return rem;
  }

  getSnapshot() {
    const seg = this.segments[this.index] || null;
    const nextSeg = this.segments[this.index + 1] || null;
    const totalSec = this.getTotalDurationSec();
    const totalRemSec = this.getTotalRemainingSec();
    const overallPct = totalSec > 0 ? Math.min(100, ((totalSec - totalRemSec) / totalSec) * 100) : 0;
    const segTotalMs = (seg?.durationSec || 1) * 1000;
    const segPct = Math.min(100, Math.max(0, ((segTotalMs - this.segRemainingMs) / segTotalMs) * 100));

    let activeItem = seg?.item || null;
    let displayTitle = seg?.title || '';
    let displayRx = seg?.rx || '';
    let displayExId = seg?.exId || 'goblet_squat';
    let displayCue = seg?.cue || '';

    const cleanNextTitle = nextSeg ? nextSeg.title.replace(/^Next:\s*/i, '') : '';
    let upNextText = nextSeg
      ? `${cleanNextTitle} (${formatMMSS(nextSeg.durationSec)})`
      : 'Workout Complete! 🎉';

    if (seg?.kind === 'wod' && seg.wodItems?.length) {
      activeItem = seg.wodItems[this.wodStationIdx] || seg.wodItems[0];
      const nextWodItem = seg.wodItems[(this.wodStationIdx + 1) % seg.wodItems.length];
      displayTitle = shortName(activeItem.name);
      displayRx = activeItem.rx;
      displayExId = activeItem.exId;
      displayCue = cleanCue(activeItem);
      upNextText = `${shortName(nextWodItem.name)} (${nextWodItem.rx})`;
    }

    return {
      status: this.status,
      index: this.index,
      totalSegments: this.segments.length,
      seg,
      nextSeg,
      activeItem,
      displayTitle,
      displayRx,
      displayExId,
      displayCue,
      upNextText,
      wodRound: this.wodRound,
      wodStationIdx: this.wodStationIdx,
      segRemainingSec: Math.max(0, Math.ceil(this.segRemainingMs / 1000)),
      segClock: formatMMSS(Math.ceil(this.segRemainingMs / 1000)),
      totalRemainingClock: formatMMSS(totalRemSec),
      segPct,
      overallPct
    };
  }

  async requestWakeLock() {
    try {
      if ('wakeLock' in navigator && !this.wakeLock) {
        this.wakeLock = await navigator.wakeLock.request('screen');
      }
    } catch {
      // Optional
    }
  }

  releaseWakeLock() {
    try {
      if (this.wakeLock) {
        this.wakeLock.release();
        this.wakeLock = null;
      }
    } catch {
      // ignore
    }
  }
}

export function formatMMSS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
