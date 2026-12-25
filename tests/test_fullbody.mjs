// Checks every day x level x length x back state of the 7-day program.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EXERCISES } from '../js/data/exercises.js';
import { JOINTS, ONE_SIDED } from '../js/data/fullbody.js';
import { ARCHETYPE_ORDER } from '../js/data/program.js';
import { buildFullBodyWorkout } from '../js/engine/fullbody.js';
import { recommendSession, resolveWorkout, workoutName } from '../js/engine/coach.js';
import { buildWorkoutTimeline } from '../js/engine/session.js';
import { EXERCISE_VISUAL_MAP } from '../js/ui/animations.js';

const root = new URL('../', import.meta.url);
const file = (p) => fs.existsSync(new URL(p, root)) && fs.statSync(new URL(p, root)).size > 3000;
const RISKY = ['kb_swing', 'kb_rdl', 'box_jump', 'sandbag_squat', 'sandbag_carry', 'burpee_stepback', 'wall_ball'];
let n = 0;

// Every picture has a known origin (never a photo of a real person), and every exercise has its picture.
const sources = JSON.parse(fs.readFileSync(new URL('tools/pictures/SOURCES.json', root), 'utf8'));
const known = [...sources.ai_made_gemini, ...sources.own_3d_figure].sort();
const pictures = fs.readdirSync(new URL('assets/exercises/', root)).map((f) => f.replace('.webp', '')).sort();
assert.deepEqual(pictures, known, 'picture without a known origin');
for (const [id, v] of Object.entries(EXERCISE_VISUAL_MAP)) assert.ok(known.includes(v.img), `picture of ${id}`);
for (const id of Object.keys(EXERCISES)) assert.ok(EXERCISE_VISUAL_MAP[id], `${id} has no picture`);

for (let dayId = 1; dayId <= 7; dayId++) for (let level = 1; level <= 4; level++) for (const durationMin of [30, 45, 60]) for (const backStatus of ['green', 'yellow']) {
  const w = buildFullBodyWorkout({ dayId, level, durationMin, backStatus });
  const where = `day ${dayId} level ${level} ${durationMin} min ${backStatus}`;
  const total = w.segments.reduce((s, x) => s + x.durationSec, 0);
  assert.ok(Math.abs(total - durationMin * 60) <= 60, `${where}: ${(total / 60).toFixed(1)} min`);
  assert.deepEqual([...JOINTS].filter((j) => !w.joints.includes(j)), [], `${where}: joint missing`);
  // Order: warm-up, mobility, lifting; sweat is the last part before the shower.
  assert.deepEqual(w.blocks.map((b) => b.id).filter((id) => id !== 'pump'), ['warm', 'mobility', 'muscle', 'sweat'], where);
  assert.ok(w.segments.every((s, i, all) => !i || s.blockIdx >= all[i - 1].blockIdx), `${where}: parts mixed`);
  for (const s of w.segments) if (s.kind === 'work' && s.blockIdx === 4) assert.ok(s.durationSec <= (w.easy ? 75 : { 1: 45, 2: 50, 3: 55, 4: 60 }[level]), `${where}: sweat ${s.durationSec}s`);
  for (const b of w.blocks) assert.equal(new Set(b.items.map((i) => i.exId)).size, b.items.length, `${where}: ${b.title} repeats an exercise`);
  for (const s of w.segments) {
    assert.ok(EXERCISES[s.exId], `${where}: ${s.exId}`);
    const img = EXERCISE_VISUAL_MAP[s.exId];
    assert.ok(file(`assets/exercises/${img.img}.webp`), `picture ${s.exId}`);
    if (s.audioExId) assert.ok(file(`assets/audio/ex/${s.audioExId}.mp3`), `voice ${s.audioExId}`);
    if (s.audioCue) assert.ok(file(`assets/audio/${s.audioCue}.mp3`), `voice ${s.audioCue}`);
    if (s.kind === 'work') assert.equal(!!s.sides, ONE_SIDED.has(s.exId));
    if (backStatus === 'yellow' && s.kind === 'work') assert.ok(!RISKY.includes(s.exId), `${where}: ${s.exId} with a tight back`);
  }
  n++;
}

// A swap changes only that exercise and keeps the number of steps, so the position stays right.
{
  const a = buildFullBodyWorkout({ dayId: 5, durationMin: 45 });
  const b = buildFullBodyWorkout({ dayId: 5, durationMin: 45, swaps: { a0: 'box_step_up' } });
  assert.equal(a.segments.length, b.segments.length);
  assert.ok(b.segments.some((s) => s.exId === 'box_step_up') && !b.segments.some((s) => s.exId === 'bulgarian_split_squat'));
}

// The other plans: 60 minutes must really be longer than 45.
for (const archetypeId of ARCHETYPE_ORDER) for (const phase of [1, 2, 3, 4]) {
  const len = (durationMin) => buildWorkoutTimeline(resolveWorkout({ archetypeId, phase, durationMin })).reduce((s, x) => s + x.durationSec, 0) / 60;
  assert.ok(len(60) > len(45) + 8 && len(60) <= 72, `${archetypeId} level ${phase}: 45 -> ${len(45)}, 60 -> ${len(60)}`);
}

// Smart Pick understands a logged program day.
const rec = recommendSession({ history: [{ id: '1', dateISO: '2026-12-23', archetypeId: 'FB3', backStatus: 'green' }], settings: { mode: 'dynamic', focus: 'auto', backStatus: 'green' }, referenceDateISO: '2026-12-24' });
assert.ok(rec.archetypeId && !/undefined/.test(rec.reason), rec.reason);
assert.equal(workoutName('FB3'), 'Sandbag & Push-Up');
console.log(`OK: ${n} workouts of the 7-day program checked`);
