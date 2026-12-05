// Dynamic & Static Workout Recommendation Engine + Equipment & Back-Safety Resolver

import { EXERCISES, ENVIRONMENTS } from '../data/exercises.js';
import {
  ARCHETYPES,
  ARCHETYPE_ORDER,
  CORE_PILLARS,
  PHASES,
  SPINE_SAFE_RECOVERY,
  STATIC_PLANS
} from '../data/program.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function diffDays(olderISO, newerISO) {
  const a = parseISODate(olderISO);
  const b = parseISODate(newerISO);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function formatFriendlyDate(iso, todayISO) {
  if (!iso) return 'Never';
  const days = diffDays(iso, todayISO);
  const dt = parseISODate(iso);
  const weekday = WEEKDAYS[dt.getDay()];
  if (days === 0) return `Today (${weekday})`;
  if (days === 1) return `Yesterday (${weekday})`;
  if (days < 0) return `${weekday}, ${iso}`;
  if (days < 7) return `${days} days ago (${weekday})`;
  return `${weekday}, ${iso} (${days}d ago)`;
}

function getSortedHistory(history, upToISO) {
  return [...history]
    .filter((h) => h && h.dateISO && (!upToISO || h.dateISO <= upToISO))
    .sort((a, b) => {
      if (a.dateISO !== b.dateISO) return b.dateISO.localeCompare(a.dateISO);
      return (b.timestamp || 0) - (a.timestamp || 0);
    });
}

function computeConsecutiveStreak(sortedHistory, referenceDateISO) {
  if (!sortedHistory.length) return 0;
  const uniqueDates = [...new Set(sortedHistory.map((h) => h.dateISO))];
  let streak = 0;
  let expectedGap = diffDays(uniqueDates[0], referenceDateISO);
  // Streak counts if trained today (0) or yesterday (1)
  if (expectedGap > 1) return 0;
  let prev = uniqueDates[0];
  streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const gap = diffDays(uniqueDates[i], prev);
    if (gap === 1) {
      streak++;
      prev = uniqueDates[i];
    } else {
      break;
    }
  }
  return streak;
}

function pickNextCorePillar(lastArchetypeId, recentHistory) {
  // Find least recently completed core pillar (A1, A3, A4), never repeating last
  const recentOrder = recentHistory
    .map((h) => h.archetypeId)
    .filter((id) => CORE_PILLARS.includes(id));

  // If last was a core pillar, rotate forward A1 -> A3 -> A4 -> A1
  if (CORE_PILLARS.includes(lastArchetypeId)) {
    const idx = CORE_PILLARS.indexOf(lastArchetypeId);
    return CORE_PILLARS[(idx + 1) % CORE_PILLARS.length];
  }

  // Otherwise pick the core pillar done longest ago (or never done)
  for (const pillar of CORE_PILLARS) {
    if (!recentOrder.includes(pillar)) return pillar;
  }
  let oldestPillar = CORE_PILLARS[0];
  let maxIdx = -1;
  for (const pillar of CORE_PILLARS) {
    const idx = recentOrder.indexOf(pillar);
    if (idx > maxIdx) {
      maxIdx = idx;
      oldestPillar = pillar;
    }
  }
  return oldestPillar;
}

function pickNextInFullCycle(lastArchetypeId, sortedHistory) {
  // Choose next session in 6-archetype cycle avoiding consecutive heavy overlap
  if (!ARCHETYPES[lastArchetypeId]) return 'A1';
  const idx = ARCHETYPE_ORDER.indexOf(lastArchetypeId);
  return ARCHETYPE_ORDER[(idx + 1) % ARCHETYPE_ORDER.length];
}

function countSessionsLast14Days(sortedHistory, referenceDateISO) {
  return sortedHistory.filter((h) => {
    const d = diffDays(h.dateISO, referenceDateISO);
    return d >= 0 && d <= 14;
  }).length;
}

/**
 * Core Coach Brain:
 * Determines the ideal workout for `referenceDateISO` in either Dynamic or Static mode,
 * explains WHY it picked it, flags re-entry ramps or fatigue warnings, and offers smart alternatives.
 */
export function recommendSession({
  history = [],
  settings,
  referenceDateISO,
  manualArchetypeId = null
}) {
  const sorted = getSortedHistory(history, referenceDateISO);
  const last = sorted[0] || null;
  const daysSince = last ? diffDays(last.dateISO, referenceDateISO) : null;
  const streak = computeConsecutiveStreak(sorted, referenceDateISO);
  const recent14 = countSessionsLast14Days(sorted, referenceDateISO);
  const dt = parseISODate(referenceDateISO);
  const todayWeekday = WEEKDAYS[dt.getDay()];

  // 1. RED LOWER BACK OVERRIDE (unless user explicitly selected another workout AND overrides)
  if (settings.backStatus === 'red' && !manualArchetypeId) {
    return {
      archetypeId: 'RED_RECOVERY',
      isRedRecovery: true,
      isRestDay: false,
      reEntryRamp: false,
      alreadyTrainedToday: daysSince === 0,
      daysSince,
      lastSession: last,
      streak,
      headline: 'Back-Safe Maintenance Activated',
      reason:
        'You checked in with lower-back pain (Red). Today automatically switches to zero-spinal-load decompression, gentle upright cardio, and spine-neutral upper-body maintenance. If pain is sharp, pinching, or radiates down a leg, pause training and see a physio/doctor.',
      warning: null,
      alternatives: ['A2', 'A1', 'A4']
    };
  }

  // 2. MANUAL OVERRIDE (user tapped a specific session chip or chose a day from Static Plans)
  if (manualArchetypeId && ARCHETYPES[manualArchetypeId]) {
    const chosen = ARCHETYPES[manualArchetypeId];
    const reEntryRamp = daysSince !== null && daysSince >= 7;
    return {
      archetypeId: manualArchetypeId,
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp,
      alreadyTrainedToday: daysSince === 0,
      daysSince,
      lastSession: last,
      streak,
      headline: `Custom Pick: ${chosen.code} — ${chosen.shortTitle}`,
      reason: last
        ? `Manually selected. Your last logged workout was ${formatFriendlyDate(last.dateISO, referenceDateISO)} (${ARCHETYPES[last.archetypeId]?.shortTitle || last.archetypeId}).`
        : 'Manually selected session. Ready to launch with your active equipment and lower-back settings.',
      warning:
        daysSince === 1 && last.archetypeId === manualArchetypeId
          ? 'Heads up: You already did this exact session yesterday. Consider switching to Day 2 (Engine & Spine Armor) or a complementary pattern for better recovery.'
          : null,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== manualArchetypeId)
    };
  }

  // 3. STATIC WEEKLY PLAN MODE (2, 3, 4, 5, or 6 days/week)
  if (settings.mode === 'static') {
    const plan = STATIC_PLANS[settings.staticDays] || STATIC_PLANS[3];
    const dayEntry = plan.schedule.find((s) => s.day === todayWeekday) || plan.schedule[0];

    if (!dayEntry.archetypeId) {
      // Scheduled Rest Day — still compute a smart fallback if user wants to train anyway
      const dynamicFallback = last ? pickNextCorePillar(last.archetypeId, sorted) : 'A2';
      return {
        archetypeId: dynamicFallback,
        isRedRecovery: false,
        isRestDay: true,
        reEntryRamp: false,
        alreadyTrainedToday: daysSince === 0,
        daysSince,
        lastSession: last,
        streak,
        headline: `${todayWeekday} is a Rest / Active Recovery Day`,
        reason: `Your Static ${plan.daysPerWeek}-Day Plan schedules recovery on ${todayWeekday} (${dayEntry.note}). Rest is where your lower back heals and pull-up strength adapts! If you still feel fresh and want to train, preview ${ARCHETYPES[dynamicFallback].code} below.`,
        warning: null,
        alternatives: ['A2', 'A1', 'A3', 'A4', 'A5', 'A6']
      };
    }

    const chosen = ARCHETYPES[dayEntry.archetypeId];
    return {
      archetypeId: dayEntry.archetypeId,
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp: daysSince !== null && daysSince >= 7,
      alreadyTrainedToday: daysSince === 0,
      daysSince,
      lastSession: last,
      streak,
      headline: `Static ${plan.daysPerWeek}-Day Plan • ${todayWeekday}`,
      reason: `On your ${plan.daysPerWeek}x/week plan, ${todayWeekday} is ${chosen.code}: ${chosen.shortTitle}. (${dayEntry.note})`,
      warning:
        daysSince === 0
          ? 'You already logged a workout today — awesome work! Only add a second session if it is easy Zone 2 or mobility.'
          : null,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== dayEntry.archetypeId)
    };
  }

  // 4. DYNAMIC COACH MODE ("Pick up where I stopped")
  // Case A: First ever session
  if (!last) {
    return {
      archetypeId: 'A1',
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp: false,
      alreadyTrainedToday: false,
      daysSince: null,
      lastSession: null,
      streak: 0,
      headline: 'Start Here: Core Pillar 1',
      reason:
        'Welcome to FitX Forge! No workouts logged yet, so Dynamic Coach starts you on Day 1 (Squat + Strict Pull-Ups + Metcon) with built-in lower-back armor. After you log it, every future session adapts automatically to whenever you show up.',
      warning: null,
      alternatives: ['A2', 'A3', 'A4', 'A5', 'A6']
    };
  }

  const lastArch = ARCHETYPES[last.archetypeId];
  const lastLabel = lastArch ? `${lastArch.code} (${lastArch.shortTitle})` : 'Back-Safe Maintenance';

  // Case B: Already trained TODAY (daysSince === 0)
  if (daysSince === 0) {
    const tomorrowPick = last.archetypeId === 'A2' ? pickNextCorePillar(last.archetypeId, sorted) : 'A2';
    return {
      archetypeId: tomorrowPick,
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp: false,
      alreadyTrainedToday: true,
      daysSince: 0,
      lastSession: last,
      streak,
      headline: 'Today’s Workout Done — Next Up Preview',
      reason: `You already completed ${lastLabel} today! Rest up, hydrate, and get good sleep. If you train again tomorrow, your next recommended session is ${ARCHETYPES[tomorrowPick].code} (${ARCHETYPES[tomorrowPick].shortTitle}).`,
      warning: null,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== tomorrowPick)
    };
  }

  // Case C: Consecutive Day (daysSince === 1, e.g. trained Saturday -> showing up Sunday!)
  if (daysSince === 1) {
    let pick;
    let reason;
    let warning = null;

    if (streak >= 3 && last.archetypeId !== 'A2') {
      pick = 'A2';
      reason = `You’ve trained ${streak} days in a row (yesterday: ${lastLabel}). To protect your lower back and avoid CNS burnout, today automatically shifts to Day 2: Engine & Spine Armor (Zone 2 aerobic flush + back-extension & core work).`;
      warning = `Streak check: ${streak} consecutive training days. Consider keeping today strictly Zone 2 (RPE 6–7) or taking a rest day tomorrow!`;
    } else if (last.archetypeId === 'A1') {
      pick = 'A2';
      reason = `You trained yesterday (${lastLabel}). Your quads, grip, and lats are recovering, so today shifts to Day 2: Engine & Spine Armor — zero squat/pull overlap while building huge run/swim cardio and bulletproofing your lower back.`;
    } else if (last.archetypeId === 'A2' || last.archetypeId === 'RED_RECOVERY') {
      // Yesterday was aerobic/back armor -> fresh for next core strength/metcon pillar!
      const prevNonA2 = sorted.find((h) => h.archetypeId !== 'A2' && h.archetypeId !== 'RED_RECOVERY');
      pick = prevNonA2 ? pickNextCorePillar(prevNonA2.archetypeId, sorted) : 'A3';
      reason = `Yesterday was ${lastLabel} (low joint stress), so your legs and upper body are primed today for ${ARCHETYPES[pick].code}: ${ARCHETYPES[pick].shortTitle}.`;
    } else if (last.archetypeId === 'A3') {
      pick = 'A4';
      reason = `Yesterday was ${lastLabel} (posterior hinge & overhead). Today avoids axial hinging and rotates to Day 4: Gymnastics Skill & Unilateral Legs (rings, rope, split squats, core) so your lower back stays fresh.`;
    } else if (last.archetypeId === 'A4') {
      pick = 'A5';
      reason = `Yesterday was ${lastLabel} (upper gymnastics & single-leg work). Today shifts cleanly to Day 5: Threshold Engine & Sandbag Grind to push your aerobic gear and work capacity.`;
    } else if (last.archetypeId === 'A5') {
      pick = 'A2';
      reason = `Yesterday was high-output ${lastLabel}. Today rotates to Day 2: Engine & Spine Armor (Zone 2 + back armor) — or pick Day 6 Benchmark below if you feel 100% charged.`;
    } else {
      pick = 'A2';
      reason = `Yesterday was ${lastLabel}. Today rotates to Day 2: Engine & Spine Armor to flush fatigue and keep your spine fresh before the next strength cycle.`;
    }

    return {
      archetypeId: pick,
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp: false,
      alreadyTrainedToday: false,
      daysSince: 1,
      lastSession: last,
      streak,
      headline: `Back-to-Back Smart Rotation (Trained Yesterday)`,
      reason,
      warning,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== pick)
    };
  }

  // Case D: Normal Recovery Gap (daysSince === 2 to 5, e.g. Saturday -> Monday!)
  if (daysSince >= 2 && daysSince <= 5) {
    // If training <= 3x/week (recent14 <= 6), prioritize cycling the 3 Core Pillars + Engine so nothing vital is skipped.
    // If training 4–6x/week (recent14 > 6), walk cleanly through the full 6-archetype cycle.
    let pick;
    let reason;

    if (recent14 <= 6) {
      if (last.archetypeId === 'A1') pick = 'A3';
      else if (last.archetypeId === 'A3') pick = 'A4';
      else if (last.archetypeId === 'A4') pick = 'A1';
      else pick = pickNextCorePillar(last.archetypeId, sorted);

      reason = `Last trained ${formatFriendlyDate(last.dateISO, referenceDateISO)} (${lastLabel}). With ${daysSince} days of full recovery at ~2–3 sessions/week, Dynamic Coach prioritizes your next Core Pillar: ${ARCHETYPES[pick].code} (${ARCHETYPES[pick].shortTitle}) so you hit squats, pull-ups, hinges, and metcons evenly. Want pure cardio & back care instead? Tap Day 2 below.`;
    } else {
      pick = pickNextInFullCycle(last.archetypeId, sorted);
      reason = `Last trained ${formatFriendlyDate(last.dateISO, referenceDateISO)} (${lastLabel}). You have ${daysSince} days of recovery and strong weekly momentum (${recent14} sessions in 14d), so we advance cleanly to ${ARCHETYPES[pick].code}: ${ARCHETYPES[pick].shortTitle}.`;
    }

    return {
      archetypeId: pick,
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp: false,
      alreadyTrainedToday: false,
      daysSince,
      lastSession: last,
      streak,
      headline: `Recovered (${daysSince}d Gap) — Next Up`,
      reason,
      warning: null,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== pick)
    };
  }

  // Case E: Extended Gap (daysSince >= 6, e.g. trained last Sunday -> back NEXT Sunday or after travel!)
  const nextPillar = pickNextCorePillar(last.archetypeId, sorted);
  const repeatOption = ARCHETYPES[last.archetypeId] ? last.archetypeId : 'A1';
  const alts = [
    ...(repeatOption !== nextPillar ? [repeatOption] : []),
    ...ARCHETYPE_ORDER.filter((id) => id !== nextPillar && id !== repeatOption)
  ];

  return {
    archetypeId: nextPillar,
    isRedRecovery: false,
    isRestDay: false,
    reEntryRamp: true,
    alreadyTrainedToday: false,
    daysSince,
    lastSession: last,
    streak: 0,
    headline: `Welcome Back (${daysSince} Days Since Last Session)`,
    reason: `Your last workout was ${formatFriendlyDate(last.dateISO, referenceDateISO)} (${lastLabel}). You are fully rested, so Dynamic Coach picks up on the next Core Pillar (${ARCHETYPES[nextPillar].code}: ${ARCHETYPES[nextPillar].shortTitle}) with an automatic Re-Entry Ramp (cap effort at RPE 7 / trim 1 set) so you build momentum without soreness or lower-back flare-ups. Prefer repeating ${ARCHETYPES[repeatOption].code} instead? One tap below!`,
    warning: `Re-Entry Ramp Active (${daysSince}-day break): Leave 2–3 reps in reserve today and prioritize crisp form & warm-up.`,
    alternatives: alts
  };
}

/**
 * Resolves a concrete workout for display: applies Equipment Profile swaps,
 * Yellow/Red Lower-Back safety substitutions, Duration scaling (30/45/60 min),
 * Re-Entry Ramp notes, and user manual swaps.
 */
export function resolveWorkout({
  archetypeId,
  phase = 1,
  environment = 'fitx_rig',
  backStatus = 'green',
  durationMin = 45,
  reEntryRamp = false,
  manualSwaps = {}
}) {
  const isRedRecovery = archetypeId === 'RED_RECOVERY';
  const arch = isRedRecovery ? SPINE_SAFE_RECOVERY : ARCHETYPES[archetypeId] || ARCHETYPES.A1;
  const phaseSpec = isRedRecovery ? SPINE_SAFE_RECOVERY : arch.phases[phase] || arch.phases[1];
  const envInfo = ENVIRONMENTS[environment] || ENVIRONMENTS.fitx_rig;
  const phaseInfo = PHASES.find((p) => p.id === phase) || PHASES[0];

  const blocks = phaseSpec.blocks.map((block) => {
    // Scale minutes for 30 / 45 / 60 min preference while always keeping Spine Warm-Up intact!
    let scaledMin = block.minutes;
    let durationNote = null;
    let timer = block.timer ? { ...block.timer } : null;

    if (durationMin === 30) {
      if (block.id === 'A') scaledMin = Math.max(5, block.minutes - 1);
      else if (block.id === 'B') {
        scaledMin = Math.max(10, Math.round(block.minutes * 0.68));
        durationNote = '30-Min Express: trim 1–2 sets or cap block at ' + scaledMin + ' min.';
      } else if (block.id === 'C') {
        scaledMin = Math.max(10, Math.round(block.minutes * 0.65));
        durationNote = '30-Min Express: shorten conditioning cap to ' + scaledMin + ' min.';
        if (timer && timer.seconds) timer.seconds = scaledMin * 60;
      } else if (block.id === 'D') {
        scaledMin = 3;
        durationNote = '30-Min Express: 1 crisp 45s rig hang + 90/90 hip reset.';
      }
    } else if (durationMin === 60) {
      if (block.id === 'B') {
        scaledMin = block.minutes + 5;
        durationNote = '60-Min Extended: add +1–2 quality strength/pull-up sets (+5 min).';
      } else if (block.id === 'C') {
        scaledMin = block.minutes + 7;
        durationNote = '60-Min Extended: add 7-min easy Zone 2 Row/Air Bike flush after conditioning (huge run/swim bonus!).';
      } else if (block.id === 'D') {
        scaledMin = block.minutes + 3;
      }
    }

    if (reEntryRamp && (block.id === 'B' || block.id === 'C')) {
      durationNote = (durationNote ? durationNote + ' • ' : '') + 'Re-Entry Ramp: trim ~15% volume & cap at RPE 7.';
    }

    const items = block.items.map((item, idx) => {
      const slotKey = `${block.id}-${idx}`;
      let activeExId = manualSwaps[slotKey] || item.exId;
      let swapBadge = manualSwaps[slotKey] ? 'Manual Swap' : null;
      let ex = EXERCISES[activeExId] || EXERCISES[item.exId];

      // Automatic Lower-Back Yellow / Red Protection (unless user manually swapped)
      if (!manualSwaps[slotKey] && !isRedRecovery) {
        if (backStatus === 'yellow' && ex.yellowBackAlt && EXERCISES[ex.yellowBackAlt]) {
          ex = EXERCISES[ex.yellowBackAlt];
          activeExId = ex.id;
          swapBadge = 'Yellow-Back Safe Swap';
        } else if (backStatus === 'red' && ex.redBackAlt && EXERCISES[ex.redBackAlt]) {
          ex = EXERCISES[ex.redBackAlt];
          activeExId = ex.id;
          swapBadge = 'Red-Back Safe Swap';
        }
      }

      // Apply Equipment Environment Override (fitx_full, hotel_gym, hotel_room)
      let displayName = ex.name;
      let displayEquip = ex.equipment;
      let envSwapped = false;
      if (environment !== 'fitx_rig' && ex.alts && ex.alts[environment]) {
        displayName = ex.alts[environment].name;
        displayEquip = ex.alts[environment].equipment;
        envSwapped = true;
      }

      // Build available quick swap options for this slot
      const quickSwapIds = [...new Set([item.exId, ...(EXERCISES[item.exId]?.quickSwaps || [])])].filter(
        (id) => EXERCISES[id] && id !== activeExId
      );

      return {
        slotKey,
        originalExId: item.exId,
        exId: activeExId,
        name: displayName,
        equipment: displayEquip,
        rx: item.rx,
        backRisk: ex.backRisk,
        cue: ex.cue,
        scale: ex.scale,
        rxPlus: ex.rxPlus,
        swapBadge,
        envSwapped,
        quickSwapIds
      };
    });

    return {
      ...block,
      minutes: scaledMin,
      durationNote,
      timer,
      items
    };
  });

  const totalMinutes = blocks.reduce((acc, b) => acc + b.minutes, 0);

  return {
    archetypeId: arch.id,
    code: arch.code,
    shortTitle: arch.shortTitle,
    title: arch.title,
    category: arch.category,
    color: arch.color,
    athleticCarryover: arch.athleticCarryover || 'Protects your lower back while preserving upper-body strength and aerobic blood flow.',
    rpe: backStatus === 'yellow' ? 'RPE 6.5–7 (Yellow Back Check-In: smooth control, zero lumbar strain)' : phaseSpec.rpe,
    phaseInfo,
    envInfo,
    totalMinutes,
    blocks
  };
}

/**
 * Evaluate readiness for advancing to the next Phase
 */
export function evaluatePhaseProgress(history, currentPhase, benchmarks) {
  const phaseSessions = history.filter((h) => (h.phase || 1) === currentPhase);
  const last5 = history.slice(0, 5);
  const greenRecent = last5.filter((h) => h.backStatus === 'green').length;
  const phaseObj = PHASES.find((p) => p.id === currentPhase) || PHASES[0];
  const pct = Math.min(100, Math.round((phaseSessions.length / phaseObj.targetSessions) * 100));

  return {
    phaseObj,
    sessionsInPhase: phaseSessions.length,
    targetSessions: phaseObj.targetSessions,
    percentComplete: pct,
    greenRecent,
    last5Count: last5.length,
    readyToLevelUp:
      currentPhase < 4 &&
      phaseSessions.length >= phaseObj.targetSessions &&
      (last5.length === 0 || greenRecent >= Math.min(4, last5.length)),
    strictPullups: Number(benchmarks?.strictPullups || 0)
  };
}
