// Builds one day of the 7-day full-body program, by the clock, to the chosen length.
import { EXERCISES } from '../data/exercises.js';
import { PHASES } from '../data/program.js';
import { FULLBODY_DAYS, ONE_SIDED, SHAPES, SWEAT_RX, JOINT_MAP, PLAIN_NAMES } from '../data/fullbody.js';
import { getStationZone, getTransitionInfo, shortName, cleanCue } from './session.js';

// Mobility comes right after the warm-up; the workout ends with the sweat part, so the shower can follow at once.
const PARTS = [
  { key: 'warm', label: 'Warm-Up' },
  { key: 'mobility', label: 'Move Every Joint' },
  { key: 'muscle', label: 'Muscle' },
  { key: 'pump', label: 'Arms & Core' },
  { key: 'sweat', label: 'Sweat' }
];
const PART = Object.fromEntries(PARTS.map((p, i) => [p.key, i]));
const PART_CUE = { mobility: 'joints_next', muscle: 'warmup_done', pump: 'arms_next', sweat: 'last_part' };

const LEVEL_REPS = {
  1: { two: '8–10 slow reps, stop with 3 left in you', one: '8 slow reps each side' },
  2: { two: '8–12 slow reps, stop with 2 left in you', one: '8–10 slow reps each side' },
  3: { two: '8–12 reps, heavy, stop with 1–2 left', one: '8–10 heavy reps each side' },
  4: { two: '6–10 reps, very heavy, stop with 1 left', one: '6–10 heavy reps each side' }
};
const SWEAT_WORK = { 1: 35, 2: 40, 3: 45, 4: 50 };

export function getFullBodyDay(id) {
  return FULLBODY_DAYS.find((d) => d.id === Number(id)) || FULLBODY_DAYS[0];
}

/** Monday = 1 ... Sunday = 7 */
export function weekdayId(date = new Date()) {
  return date.getDay() === 0 ? 7 : date.getDay();
}

function liftRx(exId, level, easy) {
  if (exId === 'back_ext_iso') return 'Hold a straight line, rest when you need to';
  if (exId === 'shoulder_band_prep') return '12–15 slow reps';
  if (exId === 'dead_bug') return 'Slow, change sides every rep';
  if (exId === 'box_step_up') return easy ? 'Easy pace, change legs every rep' : 'Change legs every rep, lower slowly';
  if (exId === 'strict_pullup_cluster') return '2–3 clean reps, drop, breathe, go again';
  const oneSide = ONE_SIDED.has(exId);
  if (easy) return oneSide ? 'Light: 8–10 easy reps each side' : 'Light: 10–12 easy reps';
  return oneSide ? LEVEL_REPS[level].one : LEVEL_REPS[level].two;
}

function mobilityRx(exId) {
  return ONE_SIDED.has(exId) ? 'Slow and easy, both sides' : 'Slow and easy, keep breathing';
}

function makeItem(slotKey, baseId, rxFor, { swaps, backStatus, used }) {
  let exId = swaps[slotKey] && EXERCISES[swaps[slotKey]] ? swaps[slotKey] : baseId;
  if (exId === baseId && backStatus === 'yellow' && EXERCISES[baseId].yellowBackAlt) {
    exId = EXERCISES[baseId].yellowBackAlt;
    if (used.has(exId)) exId = ['glute_bridge', 'suitcase_carry', 'dead_bug', 'ring_row'].find((id) => !used.has(id));
  }
  used.add(exId);
  const ex = EXERCISES[exId];
  return {
    slotKey, originalExId: baseId, exId, name: PLAIN_NAMES[exId] || ex.name, equipment: ex.equipment, rx: rxFor(exId),
    cue: ex.cue, scale: ex.scale, rxPlus: ex.rxPlus,
    quickSwapIds: [...new Set([baseId, ...(EXERCISES[baseId].quickSwaps || [])])].filter((id) => EXERCISES[id] && id !== exId)
  };
}

export function buildFullBodyWorkout({ dayId, level = 1, durationMin = 45, backStatus = 'green', swaps = {} }) {
  const day = getFullBodyDay(dayId);
  const shape = SHAPES[durationMin] || SHAPES[45];
  const lv = Math.min(4, Math.max(1, level));
  const easy = !!day.easy;
  const pick = (slot) => (Array.isArray(slot) ? slot[lv - 1] : slot);
  const group = (key, slots, rxFor) => {
    // Ids planned in this part count as used, so a back-safe swap never doubles one of them.
    const used = new Set(slots.map(pick));
    return slots.map((slot, i) => makeItem(`${key}${i}`, pick(slot), rxFor, { swaps, backStatus, used }));
  };
  const lift = (id) => liftRx(id, lv, easy);
  const sweat = (id) => SWEAT_RX[id] || (ONE_SIDED.has(id) ? 'Steady pace, both sides' : 'Steady pace');

  const warmCardio = pick(day.sweat[0]).startsWith('c2') ? 'air_bike_z2' : 'c2_rower_z2';
  const items = {
    warmCardio: group('w', [warmCardio], () => 'Easy pace, get warm')[0],
    a: group('a', day.a, lift),
    b: group('b', day.b, lift),
    pump: shape.pump ? group('p', day.pump, lift) : [],
    sweat: group('s', day.sweat, sweat),
    mobility: group('m', shape.mobility, mobilityRx)
  };

  const segs = [];
  let last = items.warmCardio.exId;
  const work = (part, it, sec, roundLabel, announce = true) => {
    segs.push({
      id: `s${segs.length}`, kind: 'work', blockIdx: part, blockLabel: PARTS[part].label,
      title: shortName(it.name), rx: it.rx, equipment: it.equipment, exId: it.exId, cue: cleanCue(it), item: it,
      durationSec: sec, autoAdvance: true, roundLabel, sides: ONE_SIDED.has(it.exId),
      audioCue: announce ? null : 'go', audioExId: announce ? it.exId : null
    });
    last = it.exId;
  };
  const move = (part, it, { min = 15, roundLabel = 'Next exercise', cue = null, breather = false } = {}) => {
    const info = getTransitionInfo(last, it);
    const same = getStationZone(last) === getStationZone(it.exId);
    segs.push({
      id: `s${segs.length}`, kind: 'rest', blockIdx: part, blockLabel: PARTS[part].label,
      title: breather ? 'Rest' : same ? `Next: ${shortName(it.name)}` : info.title,
      rx: breather ? `Then: ${shortName(it.name)}` : info.rx,
      equipment: it.equipment, exId: it.exId, cue: 'Tap “Go now” when you are ready.', item: it,
      durationSec: Math.max(min, info.seconds), autoAdvance: true, roundLabel, breather,
      audioCue: cue || (breather ? 'rest' : info.audioCue), audioExId: null
    });
    last = it.exId;
  };
  const setSec = (it) => (ONE_SIDED.has(it.exId) ? 60 : 45);

  // Get ready
  segs.push({
    id: 'start-prep', kind: 'prep', blockIdx: 0, blockLabel: 'Get Ready', title: shortName(items.warmCardio.name),
    rx: items.warmCardio.rx, equipment: items.warmCardio.equipment, exId: items.warmCardio.exId,
    cue: '', item: items.warmCardio, durationSec: 10, autoAdvance: true, roundLabel: 'Get ready',
    audioCue: 'get_ready', audioExId: null
  });

  // 1. Warm-up on an easy machine
  work(PART.warm, items.warmCardio, 150, 'Warm-up');
  const warmSeg = segs[segs.length - 1];

  // 2. Mobility: one move flows into the next, no separate rest screens
  const mobilitySegs = [];
  items.mobility.forEach((it, i) => {
    if (i === 0) move(PART.mobility, it, { min: 20, cue: PART_CUE.mobility });
    work(PART.mobility, it, ONE_SIDED.has(it.exId) ? shape.hold + 18 : shape.hold, `Move ${i + 1} of ${items.mobility.length}`);
    mobilitySegs.push(segs[segs.length - 1]);
  });

  // 3. Muscle: two pairs of lifts
  const pairs = (part, list, rounds, label, cueFirst) => {
    for (let r = 1; r <= rounds; r++) {
      list.forEach((it, i) => {
        const first = r === 1 && i === 0;
        move(part, it, {
          min: first ? 30 : i === 0 ? 40 : 15,
          breather: !first && i === 0,
          cue: first ? cueFirst : null,
          roundLabel: `${label} • Round ${r} of ${rounds}`
        });
        work(part, it, setSec(it), `${label} • Round ${r} of ${rounds}`, r === 1);
      });
    }
  };
  pairs(PART.muscle, items.a, shape.a, 'Pair 1', PART_CUE.muscle);
  pairs(PART.muscle, items.b, shape.b, 'Pair 2', null);

  // 4. Arms & core
  if (shape.pump) pairs(PART.pump, items.pump, shape.pump, 'Arms & core', PART_CUE.pump);

  // 5. Sweat stations, the end of the workout
  const sweatSec = easy ? 60 : SWEAT_WORK[lv];
  for (let r = 1; r <= shape.sweat; r++) {
    items.sweat.forEach((it, i) => {
      const first = r === 1 && i === 0;
      move(PART.sweat, it, {
        min: first ? 30 : i === 0 ? 40 : 20, breather: !first && i === 0, cue: first ? PART_CUE.sweat : null,
        roundLabel: `Station ${i + 1} of ${items.sweat.length} • Round ${r} of ${shape.sweat}`
      });
      work(PART.sweat, it, sweatSec, `Station ${i + 1} of ${items.sweat.length} • Round ${r} of ${shape.sweat}`, r === 1);
    });
  }

  fitToLength(segs, durationMin * 60, { warmSeg, mobilitySegs, sweatMax: easy ? 75 : sweatSec + 10 });

  const blocks = PARTS.map((p, idx) => {
    const own = segs.filter((s) => s.blockIdx === idx);
    const list = { warm: [items.warmCardio], mobility: items.mobility, muscle: [...items.a, ...items.b], pump: items.pump, sweat: items.sweat }[p.key];
    const rounds = { muscle: shape.a, pump: shape.pump, sweat: shape.sweat }[p.key];
    return {
      id: p.key, idx, title: p.label, items: list, rounds: rounds || 1,
      minutes: Math.max(1, Math.round(own.reduce((s, x) => s + x.durationSec, 0) / 60))
    };
  }).filter((b) => b.items.length);

  return {
    archetypeId: `FB${day.id}`, fullBodyDay: day.id, easy, title: day.title, shortTitle: `${day.name}: ${day.title}`,
    phaseInfo: PHASES[lv - 1], totalMinutes: durationMin, blocks, segments: segs,
    joints: [...new Set(items.mobility.flatMap((it) => JOINT_MAP[it.exId] || []))]
  };
}

// Stretch or trim rests, the first easy cardio and the holds until the clock matches the chosen length.
function fitToLength(segs, target, { warmSeg, mobilitySegs, sweatMax }) {
  const total = () => segs.reduce((s, x) => s + x.durationSec, 0);
  const spread = (list, min, max) => {
    const open = list.filter(Boolean);
    let guard = 400;
    while (guard-- > 0) {
      const diff = target - total();
      if (Math.abs(diff) < 1) return;
      const step = Math.sign(diff);
      let moved = false;
      for (const s of open) {
        if (Math.abs(target - total()) < 1) return;
        const next = s.durationSec + step;
        if (next >= min(s) && next <= max(s)) { s.durationSec = next; moved = true; }
      }
      if (!moved) return;
    }
  };
  spread(segs.filter((s) => s.breather), () => 30, () => 60);
  spread([warmSeg], () => 90, () => 180);
  spread(mobilitySegs, (s) => (s.sides ? 40 : 25), (s) => (s.sides ? 64 : 45));
  // Anything still missing goes into the sweat stations, a few seconds each.
  spread(segs.filter((s) => s.kind === 'work' && s.blockIdx === PART.sweat), (s) => s.durationSec, () => sweatMax);
  spread([warmSeg], () => 90, () => 240);
}
