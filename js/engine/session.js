// Guided Workout Timeline Compiler & Live Session Runner (v5)
// - Expands ALL compound moves (McGill Big 3, Band+Scap, Rig Hang+Hip Stretch) into 1-exercise-per-screen steps
// - Calculates realistic gym-zone walk/setup transition times when moving between stations (Mat -> Rower = 25s!)
// - Supports both Auto-Flow (hands-free) and My Pace (wait until user taps Ready/Next)

import { EXERCISES } from '../data/exercises.js';
import { getExerciseMeta } from '../ui/animations.js';

const BLOCK_NAMES = ['Warm-Up', 'Strength', 'Conditioning', 'Stretch'];

export function shortName(name) {
  return String(name || '').split('(')[0].split('—')[0].trim();
}

export function cleanCue(item) {
  const meta = getExerciseMeta(item.exId);
  return meta.steps?.[0] || item.cue || 'Keep core braced and move with control.';
}

export function getStationZone(exId) {
  if (!exId) return 'mat';
  if (exId.startsWith('c2_rower')) return 'rower';
  if (exId.startsWith('air_bike')) return 'bike';
  if (exId.startsWith('back_ext')) return 'back_bench';
  if (['strict_pullup_cluster', 'weighted_pullup', 'banded_pullup', 'ring_row', 'ring_pushup', 'ring_dip', 'rope_climb', 'hanging_knee_raise', 'toes_to_bar', 'scap_pullup', 'rig_hang', 'pallof_press', 'chest_stretch'].includes(exId)) {
    return 'rig';
  }
  if (['box_jump', 'box_step_up', 'bulgarian_split_squat', 'kb_row'].includes(exId)) return 'box';
  if (['goblet_squat', 'double_kb_front_squat', 'sandbag_squat', 'cossack_squat', 'wall_ball', 'kb_thruster', 'half_kneeling_kb_press', 'double_kb_push_press', 'kb_rdl', 'kb_swing', 'sandbag_clean', 'sandbag_carry', 'suitcase_carry', 'battle_ropes', 'kb_floor_press', 'kb_curl', 'kb_triceps'].includes(exId)) {
    return 'weights';
  }
  return 'mat';
}

export function getTransitionInfo(fromExId, toItem) {
  const fromZone = getStationZone(fromExId);
  const toZone = getStationZone(toItem?.exId);

  if (fromZone === toZone) {
    return {
      seconds: 10,
      title: `Next: ${shortName(toItem.name)}`,
      rx: toItem.rx,
      audioCue: 'switch'
    };
  }
  if (toZone === 'rower') {
    return {
      seconds: 25,
      title: 'Walk to Concept2 Rower',
      rx: 'Strap feet in, set damper 4–5, sit tall',
      audioCue: 'walk_rower'
    };
  }
  if (toZone === 'bike') {
    return {
      seconds: 25,
      title: 'Walk to Air Bike',
      rx: 'Adjust seat height & grip handles',
      audioCue: 'walk_bike'
    };
  }
  if (toZone === 'rig') {
    return {
      seconds: 20,
      title: 'Head to Pull-Up Rig / Rings',
      rx: `Set up for ${shortName(toItem.name)}`,
      audioCue: 'walk_rig'
    };
  }
  if (toZone === 'mat') {
    return {
      seconds: 15,
      title: 'Back to Floor Mat',
      rx: `Get set for ${shortName(toItem.name)}`,
      audioCue: 'walk_mat'
    };
  }
  return {
    seconds: 20,
    title: `Set Up: ${shortName(toItem.name)}`,
    rx: `Grab: ${toItem.equipment}`,
    audioCue: 'walk_weights'
  };
}

function makeSubItem(baseItem, subExId, customRx) {
  const ex = EXERCISES[subExId];
  if (!ex) return baseItem;
  return {
    ...baseItem,
    exId: subExId,
    name: ex.name,
    equipment: ex.equipment,
    rx: customRx,
    cue: ex.cue,
    scale: ex.scale,
    rxPlus: ex.rxPlus
  };
}

/**
 * Expands compound slots (McGill Big 3, Band Pull-Aparts + Scap Pull-Ups, Spine Hang + Hip Stretch)
 * into clean 1-exercise-per-screen items so the user ALWAYS knows the exact single move to do!
 */
function expandItemsForLiveFlow(items) {
  const expanded = [];
  for (const it of items) {
    if (it.exId === 'mcgill_big3') {
      expanded.push(
        { item: makeSubItem(it, 'mcgill_curlup', '3 holds × 8 sec (hands under low back)'), fixedSec: 30 },
        { item: makeSubItem(it, 'mcgill_sideplank_left', 'Hold 20 sec — Left elbow down'), fixedSec: 20 },
        { item: makeSubItem(it, 'mcgill_sideplank_right', 'Hold 20 sec — Right elbow down'), fixedSec: 20 },
        { item: makeSubItem(it, 'mcgill_birddog', '3 holds/side × 6–8 sec (flat back)'), fixedSec: 35 }
      );
    } else if (it.exId === 'shoulder_band_prep' && /scap|pull-up|kip/i.test(it.rx || '')) {
      expanded.push(
        { item: makeSubItem(it, 'shoulder_band_prep', '15 crisp Band Pull-Aparts'), fixedSec: 35 },
        { item: makeSubItem(it, 'scap_pullup', '6–8 slow straight-arm Scapular Pull-Ups'), fixedSec: 30 }
      );
    } else if (it.exId === 'spine_decompression') {
      expanded.push(
        { item: makeSubItem(it, 'rig_hang', '35–45 sec relaxed Passive Hang'), fixedSec: 40 },
        { item: makeSubItem(it, 'hip_9090', '25 sec per side — Half-Kneeling Hip Stretch'), fixedSec: 50 }
      );
    } else {
      expanded.push({ item: it, fixedSec: null });
    }
  }
  return expanded;
}

export function buildWorkoutTimeline(workout) {
  const segments = [];
  const firstExpanded = expandItemsForLiveFlow(workout.blocks[0]?.items || []);
  const firstMove = firstExpanded[0]?.item;

  // Opening 5-sec Get Ready countdown
  segments.push({
    id: 'start-prep',
    kind: 'prep',
    blockIdx: 0,
    blockLabel: 'Get Ready',
    title: firstMove ? shortName(firstMove.name) : 'Warm-Up',
    rx: firstMove?.rx || 'Get in position',
    equipment: firstMove?.equipment || 'Floor mat',
    exId: firstMove?.exId || 'mcgill_curlup',
    cue: firstMove ? cleanCue(firstMove) : 'Take a deep breath and brace your core.',
    item: firstMove || null,
    durationSec: 5,
    autoAdvance: true,
    roundLabel: `Level ${workout.phaseInfo.id} • ${workout.shortTitle}`,
    audioCue: 'get_ready',
    audioExId: null
  });

  let lastExId = firstMove?.exId || 'mcgill_curlup';

  // 60-minute sessions get about 40% more rounds (before, 60 min was identical to 45).
  const isLong = workout.totalMinutes >= 52 && workout.archetypeId !== 'RED_RECOVERY';
  const scaleRounds = (n) => (workout.totalMinutes <= 34 ? Math.max(4, Math.round(n * 0.7)) : isLong ? Math.round(n * 1.4) : n);

  workout.blocks.forEach((block, blockIdx) => {
    const blockLabel = BLOCK_NAMES[blockIdx] || block.title;
    const expanded = expandItemsForLiveFlow(block.items || []);
    if (!expanded.length) return;
    const rawItems = block.items || [];

    // Realistic walk & setup transition between major blocks (Blocks 2, 3, 4)
    if (blockIdx > 0) {
      const nextFirst = expanded[0].item;
      const tInfo = getTransitionInfo(lastExId, nextFirst);
      const restSec = Math.max(25, tInfo.seconds);
      const doneCue =
        blockIdx === 1 ? 'warmup_done' : blockIdx === 2 ? 'strength_done' : 'conditioning_done';
      segments.push({
        id: `trans-${block.id}`,
        kind: 'rest',
        blockIdx,
        blockLabel: `Next: ${blockLabel}`,
        title: tInfo.title,
        rx: tInfo.rx,
        equipment: nextFirst.equipment,
        exId: nextFirst.exId,
        cue: `${blockLabel} starts next. Tap "Go Now" whenever you’re set!`,
        item: nextFirst,
        durationSec: restSec,
        autoAdvance: true,
        roundLabel: `Move to Step ${blockIdx + 1} (${blockLabel})`,
        audioCue: doneCue,
        audioExId: null
      });
      lastExId = nextFirst.exId;
    }

    const t = block.timer || { mode: 'countdown', seconds: block.minutes * 60 };
    const totalBlockSec = Math.max(90, block.minutes * 60);

    // 1. EMOM
    if (t.mode === 'emom' && t.rounds && t.intervalSec) {
      const rounds = scaleRounds(t.rounds);
      const intervalSec = t.intervalSec;

      if (intervalSec >= 150 && rawItems.length > 1) {
        for (let r = 1; r <= rounds; r++) {
          const workEach = Math.min(55, Math.floor((intervalSec * 0.55) / rawItems.length));
          const switchEach = 15;
          const restLeft = Math.max(30, intervalSec - workEach * rawItems.length - switchEach * (rawItems.length - 1));

          rawItems.forEach((it, idx) => {
            if (idx > 0) {
              const tInfo = getTransitionInfo(lastExId, it);
              segments.push({
                id: `${block.id}-r${r}-sw${idx}`,
                kind: 'rest',
                blockIdx,
                blockLabel,
                title: tInfo.title,
                rx: tInfo.rx,
                equipment: it.equipment,
                exId: it.exId,
                cue: `Switch station — tap Go Now when ready.`,
                item: it,
                durationSec: Math.max(15, tInfo.seconds),
                autoAdvance: true,
                roundLabel: `Set ${r} of ${rounds} • Switch`,
                audioCue: tInfo.audioCue,
                audioExId: null
              });
            }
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
              roundLabel: `Set ${r} of ${rounds} • Move ${idx + 1}/${rawItems.length}`,
              audioCue: null,
              audioExId: it.exId
            });
            lastExId = it.exId;
          });

          if (r < rounds) {
            const nextMove = rawItems[0];
            segments.push({
              id: `${block.id}-r${r}-rest`,
              kind: 'rest',
              blockIdx,
              blockLabel,
              title: 'Recover & Catch Your Breath',
              rx: `Next: Set ${r + 1} (${shortName(nextMove.name)})`,
              equipment: nextMove.equipment,
              exId: nextMove.exId,
              cue: `Shake out your muscles. Tap Go Now if ready early.`,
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

      // Classic 1-min / 2-min alternating EMOM
      for (let r = 0; r < rounds; r++) {
        const it = rawItems[r % rawItems.length];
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
          audioCue: r >= rawItems.length ? 'go' : null,
          audioExId: r < rawItems.length ? it.exId : null
        });
        lastExId = it.exId;
      }
      return;
    }

    // 2. INTERVALS (Work / Rest with realistic station rest!)
    if (t.mode === 'intervals' && t.rounds && t.workSec) {
      const rounds = scaleRounds(t.rounds);
      for (let r = 0; r < rounds; r++) {
        const it = rawItems[r % rawItems.length];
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
          audioCue: r >= rawItems.length ? 'go' : null,
          audioExId: r < rawItems.length ? it.exId : null
        });
        lastExId = it.exId;

        if (t.restSec > 0 && r < rounds - 1) {
          const nextIt = rawItems[(r + 1) % rawItems.length];
          const tInfo = getTransitionInfo(lastExId, nextIt);
          segments.push({
            id: `${block.id}-int-r${r + 1}`,
            kind: 'rest',
            blockIdx,
            blockLabel,
            title: getStationZone(lastExId) !== getStationZone(nextIt.exId) ? tInfo.title : 'Easy Recovery / Rest',
            rx: `Next: ${shortName(nextIt.name)}`,
            equipment: nextIt.equipment,
            exId: nextIt.exId,
            cue: `Slow nasal breaths. Get set for ${shortName(nextIt.name)}.`,
            item: nextIt,
            durationSec: Math.max(t.restSec, tInfo.seconds),
            autoAdvance: true,
            roundLabel: `Rest • Round ${r + 1} of ${rounds}`,
            audioCue: getStationZone(lastExId) !== getStationZone(nextIt.exId) ? tInfo.audioCue : 'rest',
            audioExId: null
          });
        }
      }
      return;
    }

    // 3. AMRAP or FOR TIME (Self-paced CrossFit WOD — user moves at own pace between stations!)
    if (t.mode === 'amrap' || t.mode === 'fortime') {
      const wodSec = (t.seconds || totalBlockSec) + (isLong ? 300 : 0);
      const firstIt = rawItems[0];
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
        wodItems: rawItems,
        durationSec: wodSec,
        autoAdvance: true,
        roundLabel: t.mode === 'amrap' ? `AMRAP • ${Math.round(wodSec / 60)} min` : `For Time • ${Math.round(wodSec / 60)}m Cap`,
        audioCue: null,
        audioExId: firstIt.exId
      });
      lastExId = rawItems[rawItems.length - 1].exId;
      return;
    }

    // 4. WARM-UP / CIRCUIT / STRETCH (1 clear move per screen + realistic station switch times!)
    const hasMcGill = rawItems.some((x) => x.exId === 'mcgill_big3');
    const rounds = blockIdx === 0 ? (hasMcGill ? 1 : 2) : blockIdx === 3 ? 1 : 3;
    const defaultWork = blockIdx === 0 ? 45 : blockIdx === 3 ? 45 : 50;

    for (let r = 1; r <= rounds; r++) {
      expanded.forEach(({ item: it, fixedSec }, idx) => {
        const isFirstOfBlock = r === 1 && idx === 0;
        if (!isFirstOfBlock) {
          const tInfo = getTransitionInfo(lastExId, it);
          segments.push({
            id: `${block.id}-r${r}-sw${idx}`,
            kind: 'rest',
            blockIdx,
            blockLabel,
            title: tInfo.title,
            rx: tInfo.rx,
            equipment: it.equipment,
            exId: it.exId,
            cue: `Take your time setting up — tap "Go Now" if ready early!`,
            item: it,
            durationSec: tInfo.seconds,
            autoAdvance: true,
            roundLabel: rounds > 1 ? `Switch • Round ${r} of ${rounds}` : 'Next Exercise',
            audioCue: tInfo.audioCue,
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
          durationSec: fixedSec || defaultWork,
          autoAdvance: true,
          roundLabel: rounds > 1 ? `Round ${r} of ${rounds}` : `${blockLabel}`,
          audioCue: r > 1 ? 'go' : null,
          audioExId: r === 1 ? it.exId : null
        });
        lastExId = it.exId;
      });
    }
  });

  // Still short of the hour: easy bike before the stretch, as the plan text always promised.
  if (isLong) {
    const missing = Math.min(15 * 60, 60 * 60 - segments.reduce((sum, x) => sum + x.durationSec, 0));
    const at = segments.findIndex((x) => x.blockIdx === 3);
    if (missing >= 120 && at > 0) {
      const bike = EXERCISES.air_bike_z2;
      const item = { exId: bike.id, name: bike.name, equipment: bike.equipment, rx: 'Easy: you can still talk', cue: bike.cue, scale: bike.scale, rxPlus: bike.rxPlus, quickSwapIds: [] };
      const base = { blockIdx: 2, blockLabel: 'Easy Bike', equipment: bike.equipment, exId: bike.id, item, autoAdvance: true };
      segments.splice(at, 0,
        { ...base, id: 'bonus-walk', kind: 'rest', title: 'Walk to Air Bike', rx: 'Easy finish for your heart', cue: '', durationSec: 25, roundLabel: 'Easy finish', audioCue: 'walk_bike', audioExId: null },
        { ...base, id: 'bonus-bike', kind: 'work', title: shortName(bike.name), rx: item.rx, cue: '', durationSec: missing - 25, roundLabel: 'Easy finish', audioCue: null, audioExId: bike.id });
    }
  }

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
    this.status = 'idle';       // 'idle' | 'running' | 'paused' | 'waiting' | 'done'
    this.paceMode = 'auto';     // 'auto' | 'manual'
    this.lastFrame = null;
    this.rafId = null;
    this.wakeLock = null;

    this.wodStationIdx = 0;
    this.wodRound = 1;
    this.firedCues = new Set();
  }

  setPaceMode(mode) {
    this.paceMode = mode === 'manual' ? 'manual' : 'auto';
  }

  vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch {
      // Optional haptic feedback on Android
    }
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
    } else if (this.status === 'paused' || this.status === 'waiting') {
      this.status = 'running';
      this.vibrate(25);
      this.voice.cueGo();
    }
    this.lastFrame = performance.now();
    this.onUpdate?.(this.getSnapshot());
    this.tick();
  }

  pause() {
    if (this.status !== 'running') return;
    this.status = 'paused';
    if (this.rafId) clearTimeout(this.rafId);
    this.rafId = null;
    this.vibrate(20);
    this.voice.stopSpeech();
    this.releaseWakeLock();
    this.onUpdate?.(this.getSnapshot());
  }

  resume() {
    if (this.status === 'paused' || this.status === 'waiting') this.start();
  }

  stop() {
    if (this.rafId) clearTimeout(this.rafId);
    this.rafId = null;
    this.status = 'idle';
    this.voice.stopSpeech();
    this.releaseWakeLock();
  }

  addSeconds(extraSec = 15) {
    this.segRemainingMs += extraSec * 1000;
    this.vibrate(15);
    this.onUpdate?.(this.getSnapshot());
  }

  nextSegment() {
    this.vibrate(20);
    if (this.index + 1 >= this.segments.length) {
      this.finishWorkout();
      return;
    }
    const wasWaiting = this.status === 'waiting';
    if (wasWaiting) {
      this.status = 'running';
      this.lastFrame = performance.now();
    }
    this.enterSegment(this.index + 1, this.status === 'running');
    this.onSegmentChange?.(this.getSnapshot());
    if (wasWaiting && !this.rafId) this.tick();
  }

  prevSegment() {
    this.vibrate(20);
    const target = Math.max(0, this.index - 1);
    this.enterSegment(target, this.status === 'running');
    this.onSegmentChange?.(this.getSnapshot());
  }

  advanceWodStation() {
    const seg = this.segments[this.index];
    if (!seg || seg.kind !== 'wod' || !seg.wodItems?.length) return;
    this.vibrate(25);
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
    if (this.rafId) clearTimeout(this.rafId);
    this.rafId = null;
    this.status = 'done';
    this.segRemainingMs = 0;
    this.releaseWakeLock();
    this.vibrate([40, 40, 80]);
    this.voice.cueFinish();
    setTimeout(() => this.voice.playCue('workout_done', { interrupt: true }), 260);
    const snap = this.getSnapshot();
    this.onUpdate?.(snap);
    this.onComplete?.(snap);
  }

  tick = () => {
    if (this.status !== 'running') return;
    const now = performance.now();
    // Real time, also when the app is behind another one (there the phone calls us only once a second).
    // After a long freeze (screen off) go on from the same point instead of rushing through the plan.
    const gap = now - this.lastFrame;
    const dt = gap > 5000 ? 0 : gap;
    this.lastFrame = now;
    this.segRemainingMs -= dt;

    const seg = this.segments[this.index];
    const remSec = Math.ceil(this.segRemainingMs / 1000);
    const totalSec = seg?.durationSec || 30;

    if (remSec <= 3 && remSec >= 1 && !this.firedCues.has(`tick-${remSec}`)) {
      this.firedCues.add(`tick-${remSec}`);
      this.vibrate(15);
      this.voice.cueCountdownTick();
    }

    const halfSec = Math.floor(totalSec / 2);
    if (seg?.sides && remSec <= halfSec && remSec > 3 && !this.firedCues.has('halfway')) {
      this.firedCues.add('halfway');
      this.vibrate([40, 60, 40]);
      this.voice.cueGo();
      this.voice.playCue('switch_sides', { interrupt: true });
    }
    if (!seg?.sides && totalSec >= 55 && remSec <= halfSec && remSec > halfSec - 3 && !this.firedCues.has('halfway')) {
      this.firedCues.add('halfway');
      if (seg.kind === 'work' || seg.kind === 'wod') {
        this.voice.playCue('halfway', { interrupt: false });
      }
    }

    if (totalSec >= 30 && remSec <= 10 && remSec > 7 && !this.firedCues.has('ten')) {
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
      // In My Pace mode, pause cleanly after completing a work segment until user taps Next!
      if (this.paceMode === 'manual' && seg.kind === 'work') {
        this.segRemainingMs = 0;
        this.status = 'waiting';
        if (this.rafId) clearTimeout(this.rafId);
        this.rafId = null;
        this.voice.cueRest();
        this.onSegmentChange?.(this.getSnapshot());
        return;
      }
      this.enterSegment(this.index + 1, true);
      this.onSegmentChange?.(this.getSnapshot());
    } else {
      this.onUpdate?.(this.getSnapshot());
    }

    this.rafId = setTimeout(this.tick, 100);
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

    const afterSeg = this.segments[this.index + 2] || null;
    const cleanNextTitle = nextSeg ? nextSeg.title.replace(/^Next:\s*/i, '') : '';
    let upNextText = 'Workout Complete! 🎉';
    if (nextSeg) {
      if (nextSeg.kind === 'rest' && afterSeg && afterSeg.kind !== 'rest') {
        const afterName = afterSeg.title.replace(/^Next:\s*/i, '');
        const isWalk = /^(Walk|Head|Back to|Grab)/i.test(nextSeg.title);
        upNextText = nextSeg.breather
          ? `${nextSeg.durationSec}s rest → ${afterName}`
          : isWalk
          ? `${nextSeg.durationSec}s walk → ${afterName}`
          : `${nextSeg.durationSec}s switch → ${afterName} (${formatMMSS(afterSeg.durationSec)})`;
      } else {
        upNextText = `${cleanNextTitle} (${formatMMSS(nextSeg.durationSec)})`;
      }
    }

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
      paceMode: this.paceMode,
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

  // Android drops the screen lock when another app is opened; take it back on return.
  onVisible() {
    if (this.status !== 'running') return;
    this.wakeLock = null;
    this.requestWakeLock();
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
