// Guided Workout Timeline Compiler & Live Auto-Advancing Session Runner
// Converts any resolved 4-block workout (Level 1–4, 30/45/60 min) into a smooth,
// hands-free sequential flow with automatic transitions, rest windows, self-paced WOD support,
// and spoken coaching cues.

import { getExerciseMeta } from '../ui/animations.js';

const BLOCK_NAMES = ['Warm-Up', 'Strength', 'Conditioning', 'Stretch'];

function shortName(name) {
  return String(name || '').split('(')[0].split('—')[0].trim();
}

function cleanCue(item) {
  const meta = getExerciseMeta(item.exId);
  return meta.steps?.[0] || item.cue || 'Keep core braced and move with control.';
}

/**
 * Compiles a resolved workout into an ordered array of live timed segments ("steps").
 * Each segment has:
 *  - kind: 'prep' | 'work' | 'rest' | 'wod'
 *  - blockIdx: 0..3, blockLabel: 'Warm-Up' | 'Strength' | 'Conditioning' | 'Stretch'
 *  - title, rx, equipment, exId, cue, item (optional)
 *  - durationSec: number (auto-advances when reaching 0!)
 *  - autoAdvance: true (every segment auto-advances at 0; 'wod' also lets user tap "Next Move" to cycle stations!)
 *  - roundLabel: e.g. "Round 1 of 2" or "Minute 3 of 16"
 *  - wodItems: array of items when kind === 'wod' (AMRAP / For Time)
 *  - voiceStart: what the coach says when this segment begins
 */
export function buildWorkoutTimeline(workout) {
  const segments = [];
  const firstBlock = workout.blocks[0];
  const firstMove = firstBlock?.items?.[0];

  // Opening 5-sec "Get Ready" segment so hitting Start immediately begins moving!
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
    voiceStart: `Let's go! Level ${workout.phaseInfo.id}, ${workout.shortTitle}. Get ready for ${firstMove ? shortName(firstMove.name) : 'Warm-Up'}.`
  });

  workout.blocks.forEach((block, blockIdx) => {
    const blockLabel = BLOCK_NAMES[blockIdx] || block.title;
    const items = block.items || [];
    if (!items.length) return;

    // Transition rest between major blocks (Blocks 2, 3, 4)
    if (blockIdx > 0) {
      const nextFirst = items[0];
      const restSec = blockIdx === 3 ? 20 : 35;
      segments.push({
        id: `trans-${block.id}`,
        kind: 'rest',
        blockIdx,
        blockLabel: `Next: ${blockLabel}`,
        title: `Set Up: ${shortName(nextFirst.name)}`,
        rx: `Grab: ${nextFirst.equipment}`,
        equipment: nextFirst.equipment,
        exId: nextFirst.exId,
        cue: `${blockLabel} starts next — ${block.format}`,
        item: nextFirst,
        durationSec: restSec,
        autoAdvance: true,
        roundLabel: `Transition to Step ${blockIdx + 1}`,
        voiceStart: `${BLOCK_NAMES[blockIdx - 1]} complete! Take ${restSec} seconds to set up for ${blockLabel}. Grab your ${nextFirst.equipment}.`
      });
    }

    const t = block.timer || { mode: 'countdown', seconds: block.minutes * 60 };
    const totalBlockSec = Math.max(90, block.minutes * 60);

    // 1. EMOM (Auto-alternates exercises every interval!)
    if (t.mode === 'emom' && t.rounds && t.intervalSec) {
      const rounds = workout.totalMinutes <= 34 ? Math.max(4, Math.round(t.rounds * 0.7)) : t.rounds;
      const intervalSec = t.intervalSec;

      // Case 1A: Multi-minute set clock (e.g. E4MOM x4 or E3MOM x5 with 2–3 exercises per round)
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
              voiceStart: idx === 0
                ? `Set ${r} of ${rounds}. Go! ${shortName(it.name)}. ${it.rx}.`
                : `Switch to ${shortName(it.name)}. ${it.rx}.`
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
              rx: `Set ${r + 1} starts when clock hits zero`,
              equipment: nextMove.equipment,
              exId: nextMove.exId,
              cue: `Shake out your arms and legs. Next: ${shortName(nextMove.name)}.`,
              item: nextMove,
              durationSec: restLeft,
              autoAdvance: true,
              roundLabel: `Rest after Set ${r} of ${rounds}`,
              voiceStart: `Rest ${restLeft} seconds. Catch your breath before set ${r + 1}.`
            });
          }
        }
        return;
      }

      // Case 1B: Classic 1-min or 2-min EMOM (rotates items[r % items.length] every interval!)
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
          voiceStart: `Round ${r + 1} of ${rounds}. ${shortName(it.name)}. Finish your reps, then rest the remainder.`
        });
      }
      return;
    }

    // 2. INTERVALS (Alternates Work / Rest automatically!)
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
          voiceStart: `Work! Round ${r + 1} of ${rounds}. ${shortName(it.name)}.`
        });

        if (t.restSec > 0 && r < rounds - 1) {
          const nextIt = items[(r + 1) % items.length];
          segments.push({
            id: `${block.id}-int-r${r + 1}`,
            kind: 'rest',
            blockIdx,
            blockLabel,
            title: 'Easy Recovery / Rest',
            rx: `Next: ${shortName(nextIt.name)}`,
            equipment: nextIt.equipment,
            exId: nextIt.exId,
            cue: `Slow nasal breaths. Get ready for ${shortName(nextIt.name)}.`,
            item: nextIt,
            durationSec: t.restSec,
            autoAdvance: true,
            roundLabel: `Rest • Round ${r + 1} of ${rounds}`,
            voiceStart: `Rest ${t.restSec} seconds. Next up: ${shortName(nextIt.name)}.`
          });
        }
      }
      return;
    }

    // 3. AMRAP or FOR TIME (Self-paced CrossFit WOD with live master clock + 1-tap station flipper!)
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
        voiceStart: `${blockLabel}! ${block.format}. Start with ${shortName(firstIt.name)}. Tap Next Move as you finish each station. Go!`
      });
      return;
    }

    // 4. CIRCUIT / WARM-UP / STRETCH (Auto-guided rounds with 10s switch transitions!)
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
            title: `Next: ${shortName(it.name)}`,
            rx: it.rx,
            equipment: it.equipment,
            exId: it.exId,
            cue: `Get ready — ${cleanCue(it)}`,
            item: it,
            durationSec: switchSec,
            autoAdvance: true,
            roundLabel: `Switch • Round ${r} of ${rounds}`,
            voiceStart: `Switch! Next up: ${shortName(it.name)}.`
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
          voiceStart: `${shortName(it.name)}. ${cleanCue(it)}`
        });
      });
    }
  });

  return segments;
}

/**
 * Live Guided Session Runner:
 * Drives the entire compiled timeline smoothly at 60fps, fires voice cues & 3-2-1 beeps,
 * auto-transitions from exercise to exercise, and supports Pause/Resume/Skip/Prev/+15s
 * plus live station-advancing during self-paced AMRAP/For Time WODs.
 */
export class GuidedSessionRunner {
  constructor({ voice, onUpdate, onSegmentChange, onComplete }) {
    this.voice = voice;
    this.onUpdate = onUpdate;
    this.onSegmentChange = onSegmentChange;
    this.onComplete = onComplete;

    this.segments = [];
    this.index = 0;
    this.segRemainingMs = 0;
    this.status = 'idle'; // 'idle' | 'running' | 'paused' | 'done'
    this.lastFrame = null;
    this.rafId = null;
    this.wakeLock = null;

    // Self-paced WOD sub-state
    this.wodStationIdx = 0;
    this.wodRound = 1;

    // Cue deduplication per segment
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
      this.voice.beep(880, 100, 0.2);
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
    this.voice.cancelSpeech();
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
    this.voice.cancelSpeech();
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
      this.voice.beep(1040, 140, 0.26);
      this.voice.speak(`Round ${this.wodRound}! ${shortName(seg.wodItems[0].name)}.`);
    } else {
      const nextIt = seg.wodItems[this.wodStationIdx];
      this.voice.beep(880, 100, 0.2);
      this.voice.speak(`Next: ${shortName(nextIt.name)}. ${nextIt.rx}`);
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

      if (seg.voiceStart) {
        setTimeout(() => {
          if (this.status === 'running' && this.index === idx) {
            this.voice.speak(seg.voiceStart);
          }
        }, 160);
      }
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
    this.voice.speak('Time! Awesome workout. Great job today!');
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

    // 3-2-1 countdown beeps at the end of every segment
    if (remSec <= 3 && remSec >= 1 && !this.firedCues.has(`tick-${remSec}`)) {
      this.firedCues.add(`tick-${remSec}`);
      this.voice.cueCountdownTick();
    }

    // Halfway encouragement on long work / WOD segments (>= 60s)
    const halfSec = Math.floor(totalSec / 2);
    if (totalSec >= 60 && remSec === halfSec && !this.firedCues.has('halfway')) {
      this.firedCues.add('halfway');
      if (seg.kind === 'wod') {
        this.voice.speak(`Halfway through! ${Math.round(halfSec / 60)} minutes left. Keep moving!`);
      } else if (seg.kind === 'work') {
        this.voice.speak('Halfway! Stay smooth and keep your core tight.');
      }
    }

    // 10-second preview cue before the next segment!
    const nextSeg = this.segments[this.index + 1];
    if (totalSec >= 25 && remSec === 10 && nextSeg && !this.firedCues.has('next10')) {
      this.firedCues.add('next10');
      if (nextSeg.kind === 'work') {
        this.voice.speak(`10 seconds. Next up: ${nextSeg.title}.`);
      } else if (nextSeg.kind === 'rest') {
        this.voice.speak('10 seconds left.');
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

    // Resolve active exercise inside self-paced WOD
    let activeItem = seg?.item || null;
    let displayTitle = seg?.title || '';
    let displayRx = seg?.rx || '';
    let displayExId = seg?.exId || 'squat';
    let displayCue = seg?.cue || '';
    const cleanNextTitle = nextSeg ? nextSeg.title.replace(/^Next:\s*/i, '').replace(/^Set Up:\s*/i, 'Set up ') : '';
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
      upNextText = `Next Move: ${shortName(nextWodItem.name)} (${nextWodItem.rx})`;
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
