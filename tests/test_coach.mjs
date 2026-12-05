import assert from 'node:assert/strict';
import { EXERCISES, ENVIRONMENTS } from '../js/data/exercises.js';
import { ARCHETYPES, ARCHETYPE_ORDER, PHASES, STATIC_PLANS } from '../js/data/program.js';
import { recommendSession, resolveWorkout } from '../js/engine/coach.js';

const baseSettings = {
  mode: 'dynamic',
  staticDays: 3,
  phase: 1,
  environment: 'fitx_rig',
  durationMin: 45,
  backStatus: 'green'
};

// 1. Validate every exercise ID referenced in all 4 phases x 6 archetypes exists!
for (const archId of ARCHETYPE_ORDER) {
  const arch = ARCHETYPES[archId];
  for (const phase of [1, 2, 3, 4]) {
    const spec = arch.phases[phase];
    assert.ok(spec && spec.blocks.length === 4, `${archId} Phase ${phase} must have 4 blocks`);
    const totalMin = spec.blocks.reduce((s, b) => s + b.minutes, 0);
    assert.ok(totalMin >= 42 && totalMin <= 48, `${archId} P${phase} total min (${totalMin}) should be ~45 min`);
    for (const block of spec.blocks) {
      for (const item of block.items) {
        assert.ok(EXERCISES[item.exId], `Missing exercise ${item.exId} in ${archId} P${phase} Block ${block.id}`);
      }
    }
  }
}

// 2. Scenario: Brand new user -> A1
{
  const rec = recommendSession({ history: [], settings: baseSettings, referenceDateISO: '2026-12-05' });
  assert.equal(rec.archetypeId, 'A1');
}

// 3. Scenario: Trained Saturday (A1) -> shows up Sunday (1 day later) -> A2 (Engine & Spine Armor!)
{
  const rec = recommendSession({
    history: [{ id: '1', dateISO: '2026-12-05', archetypeId: 'A1', phase: 1, backStatus: 'green' }],
    settings: baseSettings,
    referenceDateISO: '2026-12-06'
  });
  assert.equal(rec.archetypeId, 'A2', 'Saturday A1 -> Sunday should suggest A2 Engine & Spine Armor');
  assert.equal(rec.daysSince, 1);
}

// 4. Scenario: Trained Saturday (A1) -> shows up Monday (2 days later) -> A3 (Hinge + Overhead + WOD!)
{
  const rec = recommendSession({
    history: [{ id: '1', dateISO: '2026-12-05', archetypeId: 'A1', phase: 1, backStatus: 'green' }],
    settings: baseSettings,
    referenceDateISO: '2026-12-07'
  });
  assert.equal(rec.archetypeId, 'A3', 'Saturday A1 -> Monday should advance to next core pillar A3');
  assert.equal(rec.daysSince, 2);
}

// 5. Scenario: Trained Sunday (A1) -> skipped entire week -> back NEXT Sunday (7 days later) -> Re-Entry Ramp + A3 (with repeat option!)
{
  const rec = recommendSession({
    history: [{ id: '1', dateISO: '2026-12-06', archetypeId: 'A1', phase: 1, backStatus: 'green' }],
    settings: baseSettings,
    referenceDateISO: '2026-12-13'
  });
  assert.equal(rec.archetypeId, 'A3');
  assert.equal(rec.reEntryRamp, true, '7-day gap must activate Re-Entry Ramp');
  assert.equal(rec.alternatives[0], 'A1', 'First alternative after 7-day gap should offer Repeat Last Session');
}

// 6. Scenario: Trained 3 consecutive days (A1, A2, A3) -> 4th consecutive day -> forces A2 Engine & Spine Armor + streak warning
{
  const rec = recommendSession({
    history: [
      { id: '3', dateISO: '2026-12-07', archetypeId: 'A3', phase: 1, backStatus: 'green' },
      { id: '2', dateISO: '2026-12-06', archetypeId: 'A2', phase: 1, backStatus: 'green' },
      { id: '1', dateISO: '2026-12-05', archetypeId: 'A1', phase: 1, backStatus: 'green' }
    ],
    settings: baseSettings,
    referenceDateISO: '2026-12-08'
  });
  assert.equal(rec.archetypeId, 'A2');
  assert.ok(rec.warning && rec.warning.includes('3 consecutive'), 'Should warn on 3+ consecutive days');
}

// 7. Scenario: Yellow Back Check-in automatically swaps high/moderate shear moves (e.g. sandbag_clean & kb_swing)
{
  const wGreen = resolveWorkout({ archetypeId: 'A3', phase: 3, environment: 'fitx_rig', backStatus: 'green' });
  const wYellow = resolveWorkout({ archetypeId: 'A3', phase: 3, environment: 'fitx_rig', backStatus: 'yellow' });
  const greenIds = wGreen.blocks.flatMap((b) => b.items.map((i) => i.exId));
  const yellowIds = wYellow.blocks.flatMap((b) => b.items.map((i) => i.exId));
  assert.ok(greenIds.includes('sandbag_clean'));
  assert.ok(!yellowIds.includes('sandbag_clean'), 'Yellow back must swap sandbag_clean');
  assert.ok(!yellowIds.includes('kb_swing'), 'Yellow back must swap kb_swing');
}

// 8. Scenario: Red Back Check-in -> RED_RECOVERY session
{
  const rec = recommendSession({
    history: [],
    settings: { ...baseSettings, backStatus: 'red' },
    referenceDateISO: '2026-12-05'
  });
  assert.equal(rec.archetypeId, 'RED_RECOVERY');
  assert.equal(rec.isRedRecovery, true);
}

// 9. Scenario: Hotel Gym & Hotel Room equipment profiles cleanly substitute FitX rig exercises
{
  for (const env of Object.keys(ENVIRONMENTS)) {
    const w = resolveWorkout({ archetypeId: 'A1', phase: 2, environment: env, backStatus: 'green' });
    assert.equal(w.blocks.length, 4);
    if (env === 'hotel_room') {
      const names = w.blocks.flatMap((b) => b.items.map((i) => i.name)).join(' | ');
      assert.ok(!names.includes('Concept2'), 'Hotel Room should not require Concept2 Rower');
    }
  }
}

// 10. Scenario: Static plans exist for 2, 3, 4, 5, 6 days/week with exact count of training days
{
  for (const n of [2, 3, 4, 5, 6]) {
    const plan = STATIC_PLANS[n];
    const activeDays = plan.schedule.filter((s) => s.archetypeId !== null).length;
    assert.equal(activeDays, n, `Static plan ${n}x/wk must have exactly ${n} training days`);
  }
}

console.log('✅ ALL 10 FITX FORGE ENGINE & DATA CHECKS PASSED!');
