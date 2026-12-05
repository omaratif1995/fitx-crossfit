import assert from 'node:assert/strict';
import { EXERCISES, ENVIRONMENTS } from '../js/data/exercises.js';
import { ARCHETYPES, ARCHETYPE_ORDER, STATIC_PLANS } from '../js/data/program.js';
import { recommendSession, resolveWorkout } from '../js/engine/coach.js';
import { EXERCISE_VISUAL_MAP, renderExerciseAnimation } from '../js/ui/animations.js';

const baseSettings = {
  mode: 'dynamic',
  staticDays: 3,
  phase: 1,
  environment: 'fitx_rig',
  durationMin: 45,
  backStatus: 'green',
  focus: 'auto'
};

// 1. Validate every exercise has an animated visual & 3-step guide
for (const id of Object.keys(EXERCISES)) {
  assert.ok(EXERCISE_VISUAL_MAP[id]?.steps?.length === 3, `Missing visual/steps for ${id}`);
  assert.ok(renderExerciseAnimation(id).includes('<svg'), `Missing SVG for ${id}`);
}

// 2. Monday Back & Pull -> Wednesday Smart Pick avoids Back & Pull
{
  const monBack = [{ id: '1', dateISO: '2026-12-07', archetypeId: 'A4', phase: 1, backStatus: 'green' }];
  const wedAuto = recommendSession({ history: monBack, settings: baseSettings, referenceDateISO: '2026-12-09' });
  assert.notEqual(wedAuto.archetypeId, 'A4');
  assert.equal(wedAuto.muscleRecovery.back_pull.status, 'recent');

  // Unless user explicitly taps Back & Pull -> allows it with a recovery tip
  const wedManualBack = recommendSession({
    history: monBack,
    settings: { ...baseSettings, focus: 'back_pull' },
    referenceDateISO: '2026-12-09'
  });
  assert.equal(wedManualBack.archetypeId, 'A4');
  assert.ok(wedManualBack.warning);
}

// 3. Saturday Legs -> Sunday Cardio & Core
{
  const rec = recommendSession({
    history: [{ id: '1', dateISO: '2026-12-05', archetypeId: 'A1', phase: 1, backStatus: 'green' }],
    settings: baseSettings,
    referenceDateISO: '2026-12-06'
  });
  assert.equal(rec.archetypeId, 'A2');
  assert.equal(rec.muscleRecovery.legs.status, 'recovering');
}

// 4. 7-day gap -> Re-Entry Ramp
{
  const rec = recommendSession({
    history: [{ id: '1', dateISO: '2026-12-06', archetypeId: 'A1', phase: 1, backStatus: 'green' }],
    settings: baseSettings,
    referenceDateISO: '2026-12-13'
  });
  assert.equal(rec.reEntryRamp, true);
  assert.equal(rec.muscleRecovery.legs.status, 'fresh');
}

// 5. Yellow & Red Back safety swaps + Hotel profiles + Static Plans 2..6
{
  const wYellow = resolveWorkout({ archetypeId: 'A3', phase: 3, environment: 'fitx_rig', backStatus: 'yellow' });
  const ids = wYellow.blocks.flatMap((b) => b.items.map((i) => i.exId));
  assert.ok(!ids.includes('sandbag_clean') && !ids.includes('kb_swing'));

  for (const env of Object.keys(ENVIRONMENTS)) {
    const w = resolveWorkout({ archetypeId: 'A1', phase: 2, environment: env, backStatus: 'green' });
    assert.equal(w.blocks.length, 4);
  }
  for (const n of [2, 3, 4, 5, 6]) {
    assert.equal(STATIC_PLANS[n].schedule.filter((s) => s.archetypeId).length, n);
  }
}

console.log('✅ ALL V2 FITX FORGE CHECKS PASSED!');
