// Dynamic Muscle-Recovery & Focus-Aware Workout Recommendation Engine

import { EXERCISES, ENVIRONMENTS } from '../data/exercises.js';
import {
  ARCHETYPES,
  ARCHETYPE_ORDER,
  CORE_PILLARS,
  PHASES,
  SPINE_SAFE_RECOVERY,
  STATIC_PLANS
} from '../data/program.js';
import { FULLBODY_DAYS } from '../data/fullbody.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const FOCUS_OPTIONS = [
  { id: 'auto', label: 'Smart Pick', icon: '✨', desc: 'Automatically picks fresh muscles based on your last workout' },
  { id: 'full_body', label: 'Full Body', icon: '🔥', desc: 'Balanced conditioning, squats, carries & pull/push' },
  { id: 'legs', label: 'Legs', icon: '🦵', desc: 'Squats, wall balls, box work & conditioning' },
  { id: 'back_pull', label: 'Back & Pull', icon: '🧗', desc: 'Pull-ups, rings, rope pulls & core' },
  { id: 'push', label: 'Push', icon: '💪', desc: 'Shoulders, ring push/dips, hip power & WOD' },
  { id: 'cardio_core', label: 'Cardio & Core', icon: '🫀', desc: 'Rowing, Air Bike, lower-back care & carries' }
];

export const MUSCLE_GROUPS = [
  { id: 'legs', label: 'Legs', archetypeId: 'A1' },
  { id: 'back_pull', label: 'Back & Pull', archetypeId: 'A4' },
  { id: 'push', label: 'Push', archetypeId: 'A3' },
  { id: 'cardio_core', label: 'Cardio & Core', archetypeId: 'A2' }
];

const FOCUS_TO_ARCHETYPE = {
  legs: 'A1',
  cardio_core: 'A2',
  push: 'A3',
  back_pull: 'A4',
  full_body: 'A5'
};

export function isFullBodyId(id) {
  return /^FB[1-7]$/.test(id || '');
}

/** Readable name for any logged workout. */
export function workoutName(id) {
  if (isFullBodyId(id)) return FULLBODY_DAYS[Number(id[2]) - 1].title;
  return ARCHETYPES[id]?.shortTitle || 'Gentle Back Session';
}

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function diffDays(olderISO, newerISO) {
  const a = parseISODate(olderISO);
  const b = parseISODate(newerISO);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function getWeekdayName(iso) {
  return WEEKDAYS[parseISODate(iso).getDay()];
}

export function formatFriendlyDate(iso, todayISO) {
  if (!iso) return 'Never';
  const days = diffDays(iso, todayISO);
  const weekday = getWeekdayName(iso);
  if (days === 0) return `Today (${weekday})`;
  if (days === 1) return `Yesterday (${weekday})`;
  if (days < 0) return `${weekday}, ${iso}`;
  if (days < 7) return `${days}d ago (${weekday})`;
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
  if (diffDays(uniqueDates[0], referenceDateISO) > 1) return 0;
  let streak = 1;
  let prev = uniqueDates[0];
  for (let i = 1; i < uniqueDates.length; i++) {
    if (diffDays(uniqueDates[i], prev) === 1) {
      streak++;
      prev = uniqueDates[i];
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Computes live recovery status for each body area (Legs, Back & Pull, Push, Cardio & Core)
 * so the app visibly explains WHY it suggests a fresh muscle group today.
 */
export function computeMuscleRecovery(history = [], referenceDateISO) {
  const sorted = getSortedHistory(history, referenceDateISO);
  const statusMap = {};

  for (const group of MUSCLE_GROUPS) {
    let lastPrimary = null;
    for (const entry of sorted) {
      const arch = ARCHETYPES[entry.archetypeId];
      // A day of the 7-day program trains everything.
      const primary = arch?.primaryMuscles || (isFullBodyId(entry.archetypeId) ? MUSCLE_GROUPS.map((g) => g.id) : []);
      if (primary.includes(group.id)) {
        lastPrimary = entry;
        break;
      }
    }

    if (!lastPrimary) {
      statusMap[group.id] = {
        ...group,
        status: 'fresh',
        badge: 'Fresh',
        daysAgo: null,
        lastDateISO: null,
        dayLabel: null
      };
      continue;
    }

    const daysAgo = diffDays(lastPrimary.dateISO, referenceDateISO);
    const dayLabel = daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : getWeekdayName(lastPrimary.dateISO);

    let status = 'fresh';
    let badge = 'Fresh';
    if (daysAgo <= 1) {
      status = 'recovering';
      badge = `Recovering (${dayLabel})`;
    } else if (daysAgo === 2) {
      status = 'recent';
      badge = `Worked ${dayLabel}`;
    }

    statusMap[group.id] = {
      ...group,
      status,
      badge,
      daysAgo,
      lastDateISO: lastPrimary.dateISO,
      dayLabel
    };
  }

  return statusMap;
}

function pickFreshestPillar(muscleRecovery, excludeId = null) {
  // Rank core pillars (Legs A1, Back & Pull A4, Push A3) by freshness (longest daysAgo / never trained first)
  const candidates = ['legs', 'back_pull', 'push'].filter((id) => FOCUS_TO_ARCHETYPE[id] !== excludeId);
  candidates.sort((a, b) => {
    const ra = muscleRecovery[a];
    const rb = muscleRecovery[b];
    const scoreA = ra.daysAgo === null ? 999 : ra.daysAgo;
    const scoreB = rb.daysAgo === null ? 999 : rb.daysAgo;
    return scoreB - scoreA;
  });
  return FOCUS_TO_ARCHETYPE[candidates[0]] || 'A1';
}

/**
 * Core Coach Brain:
 * Combines Back Check-In, Focus Selection, Muscle Recovery, Dynamic Gaps, and Static Weekly Plans.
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
  const muscleRecovery = computeMuscleRecovery(sorted, referenceDateISO);
  const todayWeekday = getWeekdayName(referenceDateISO);
  const focus = settings.focus || 'auto';

  // 1. RED BACK CHECK-IN OVERRIDE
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
      muscleRecovery,
      headline: 'Back-Safe Relief Session',
      reason:
        'Your lower back hurts today, so we switched to gentle decompression, easy upright cardio, and spine-neutral upper body. Stop if anything feels sharp or radiates down a leg.',
      warning: null,
      alternatives: ['A2', 'A4', 'A1']
    };
  }

  // 2. MANUAL ARCHETYPE OVERRIDE (e.g., loaded a specific day from Weekly Plans)
  if (manualArchetypeId && ARCHETYPES[manualArchetypeId]) {
    const chosen = ARCHETYPES[manualArchetypeId];
    return {
      archetypeId: manualArchetypeId,
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp: daysSince !== null && daysSince >= 7,
      alreadyTrainedToday: daysSince === 0,
      daysSince,
      lastSession: last,
      streak,
      muscleRecovery,
      headline: `Selected: ${chosen.shortTitle}`,
      reason: last
        ? `Opened from your plans. Last trained ${formatFriendlyDate(last.dateISO, referenceDateISO)} (${workoutName(last.archetypeId)}).`
        : 'Ready to start with your active time, equipment, and back settings.',
      warning:
        daysSince === 1 && last.archetypeId === manualArchetypeId
          ? 'You already did this exact workout yesterday — consider switching to a fresh muscle group.'
          : null,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== manualArchetypeId)
    };
  }

  // 3. EXPLICIT USER FOCUS CHOICE (Legs, Back & Pull, Push, Cardio & Core, Full Body)
  if (focus !== 'auto') {
    let pick = FOCUS_TO_ARCHETYPE[focus] || 'A1';
    if (focus === 'full_body' && last && last.archetypeId === 'A5') {
      pick = 'A6'; // Rotate between Full Body Grind & CrossFit Challenge
    }
    const chosen = ARCHETYPES[pick];
    const focusObj = FOCUS_OPTIONS.find((f) => f.id === focus);
    const recState = muscleRecovery[focus];

    let warning = null;
    if (recState && (recState.status === 'recovering' || recState.status === 'recent')) {
      warning = `Heads up: you worked ${recState.label} ${recState.dayLabel === 'Yesterday' ? 'yesterday' : `on ${recState.dayLabel}`}. You can still train it today — just keep reps smooth and leave 2 reps in reserve!`;
    }

    return {
      archetypeId: pick,
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp: daysSince !== null && daysSince >= 7,
      alreadyTrainedToday: daysSince === 0,
      daysSince,
      lastSession: last,
      streak,
      muscleRecovery,
      headline: `Your Focus: ${focusObj?.label || chosen.shortTitle}`,
      reason: `Tailored to your ${focusObj?.label || chosen.shortTitle} pick (${settings.durationMin} min). Switch Focus back to "Smart Pick" anytime for automatic recovery rotation.`,
      warning,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== pick)
    };
  }

  // 4. STATIC WEEKLY PLAN MODE
  if (settings.mode === 'static') {
    const plan = STATIC_PLANS[settings.staticDays] || STATIC_PLANS[3];
    const dayEntry = plan.schedule.find((s) => s.day === todayWeekday) || plan.schedule[0];

    if (!dayEntry.archetypeId) {
      const fallback = pickFreshestPillar(muscleRecovery);
      return {
        archetypeId: fallback,
        isRedRecovery: false,
        isRestDay: true,
        reEntryRamp: false,
        alreadyTrainedToday: daysSince === 0,
        daysSince,
        lastSession: last,
        streak,
        muscleRecovery,
        headline: `${todayWeekday} = Scheduled Rest Day`,
        reason: `Your ${plan.daysPerWeek}-day weekly plan schedules rest on ${todayWeekday}. Want to train anyway? Tap Start below for fresh ${ARCHETYPES[fallback].shortTitle}, or switch to Cardio & Core.`,
        warning: null,
        alternatives: ['A2', 'A1', 'A4', 'A3', 'A5', 'A6']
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
      muscleRecovery,
      headline: `${todayWeekday} • ${plan.daysPerWeek}x/Week Plan`,
      reason: `Scheduled for ${todayWeekday}: ${chosen.shortTitle}.`,
      warning: null,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== dayEntry.archetypeId)
    };
  }

  // 5. SMART DYNAMIC COACH (focus === 'auto', mode === 'dynamic')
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
      muscleRecovery,
      headline: 'Smart Pick • Great First Session',
      reason:
        'All muscle groups are fresh! Start with Legs & Squats (plus crisp pull-ups & back-safe warm-up). After you finish, the app tracks what you trained so your next workout always hits fresh muscles.',
      warning: null,
      alternatives: ['A4', 'A3', 'A2', 'A5', 'A6']
    };
  }

  const lastArch = ARCHETYPES[last.archetypeId];
  const lastName = workoutName(last?.archetypeId);
  const lastDay = getWeekdayName(last.dateISO);

  // Trained today already
  if (daysSince === 0) {
    const nextPick = last.archetypeId === 'A2' ? pickFreshestPillar(muscleRecovery, 'A2') : 'A2';
    return {
      archetypeId: nextPick,
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp: false,
      alreadyTrainedToday: true,
      daysSince: 0,
      lastSession: last,
      streak,
      muscleRecovery,
      headline: 'Today Done! Previewing Next Session',
      reason: `Nice job finishing ${lastName} today! Rest and recover. Next time you come in, your fresh pick is ${ARCHETYPES[nextPick].shortTitle}.`,
      warning: null,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== nextPick)
    };
  }

  // Trained yesterday (1 day gap — e.g. Sat -> Sun)
  if (daysSince === 1) {
    let pick;
    let reason;
    let warning = null;

    if (streak >= 3 && last.archetypeId !== 'A2') {
      pick = 'A2';
      reason = `You trained ${streak} days in a row! Today shifts to Cardio & Back Care so your joints and lower back stay fresh while building stamina.`;
      warning = `${streak} days straight — keep effort easy-moderate today or take a rest day tomorrow.`;
    } else if (last.archetypeId === 'A2' || last.archetypeId === 'RED_RECOVERY') {
      pick = pickFreshestPillar(muscleRecovery);
      reason = `Yesterday was low-impact ${lastName}, so your ${ARCHETYPES[pick].shortTitle} muscles are 100% fresh today.`;
    } else if (last.archetypeId === 'A1') {
      pick = 'A2';
      reason = `You trained Legs yesterday (${lastDay}). Giving your legs a break today with Cardio & Back Care (or tap Back & Pull / Push above if you want upper body!).`;
    } else {
      pick = pickFreshestPillar(muscleRecovery, last.archetypeId);
      reason = `You trained ${lastName} yesterday (${lastDay}), so those muscles are recovering. Today switches to fresh ${ARCHETYPES[pick].shortTitle}.`;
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
      muscleRecovery,
      headline: `Smart Pick • Resting ${lastName}`,
      reason,
      warning,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== pick)
    };
  }

  // 2 to 5 days gap (e.g. Monday Back & Pull -> Wednesday!)
  if (daysSince >= 2 && daysSince <= 5) {
    const pick = pickFreshestPillar(muscleRecovery, last.archetypeId);
    const pickedName = ARCHETYPES[pick].shortTitle;
    return {
      archetypeId: pick,
      isRedRecovery: false,
      isRestDay: false,
      reEntryRamp: false,
      alreadyTrainedToday: false,
      daysSince,
      lastSession: last,
      streak,
      muscleRecovery,
      headline: `Smart Pick • Fresh ${pickedName}`,
      reason: `You trained ${lastName} on ${lastDay}, so we’re letting that area finish recovering and targeting fresh ${pickedName} today. Want ${lastName} anyway? Just tap its focus chip above.`,
      warning: null,
      alternatives: ARCHETYPE_ORDER.filter((id) => id !== pick)
    };
  }

  // 6+ days gap (e.g. Sunday -> Next Sunday)
  const nextPick = pickFreshestPillar(muscleRecovery, last.archetypeId);
  const repeatId = ARCHETYPES[last.archetypeId] ? last.archetypeId : 'A1';
  const alts = [
    ...(repeatId !== nextPick ? [repeatId] : []),
    ...ARCHETYPE_ORDER.filter((id) => id !== nextPick && id !== repeatId)
  ];

  return {
    archetypeId: nextPick,
    isRedRecovery: false,
    isRestDay: false,
    reEntryRamp: true,
    alreadyTrainedToday: false,
    daysSince,
    lastSession: last,
    streak: 0,
    muscleRecovery,
    headline: `Welcome Back (${daysSince}d Break)`,
    reason: `Last workout was ${lastName} ${daysSince} days ago. Every muscle group is fresh, so we’re jumping into ${ARCHETYPES[nextPick].shortTitle} at an easy-back-in pace (or tap Focus to pick any area!).`,
    warning: `Ease-Back-In Mode (${daysSince}d break): Keep effort at ~7/10 today to avoid heavy soreness.`,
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
  environment = 'gym_rig',
  backStatus = 'green',
  durationMin = 45,
  reEntryRamp = false,
  manualSwaps = {}
}) {
  const isRedRecovery = archetypeId === 'RED_RECOVERY';
  const arch = isRedRecovery ? SPINE_SAFE_RECOVERY : ARCHETYPES[archetypeId] || ARCHETYPES.A1;
  const phaseSpec = isRedRecovery ? SPINE_SAFE_RECOVERY : arch.phases[phase] || arch.phases[1];
  const envInfo = ENVIRONMENTS[environment] || ENVIRONMENTS.gym_rig;
  const phaseInfo = PHASES.find((p) => p.id === phase) || PHASES[0];

  const blocks = phaseSpec.blocks.map((block) => {
    let scaledMin = block.minutes;
    let durationNote = null;
    let timer = block.timer ? { ...block.timer } : null;

    if (durationMin === 30) {
      if (block.id === 'A') scaledMin = Math.max(5, block.minutes - 1);
      else if (block.id === 'B') {
        scaledMin = Math.max(10, Math.round(block.minutes * 0.68));
        durationNote = `30-Min Express: keep this block to ${scaledMin} min.`;
      } else if (block.id === 'C') {
        scaledMin = Math.max(10, Math.round(block.minutes * 0.65));
        durationNote = `30-Min Express: shorten conditioning to ${scaledMin} min.`;
        if (timer && timer.seconds) timer.seconds = scaledMin * 60;
      } else if (block.id === 'D') {
        scaledMin = 3;
      }
    } else if (durationMin === 60) {
      if (block.id === 'B') {
        scaledMin = block.minutes + 5;
        durationNote = '60-Min Bonus: add 1–2 extra quality sets.';
      } else if (block.id === 'C') {
        scaledMin = block.minutes + 7;
        durationNote = '60-Min Bonus: add 7 min easy Row/Air Bike Zone 2 at the end.';
      } else if (block.id === 'D') {
        scaledMin = block.minutes + 3;
      }
    }

    if (reEntryRamp && (block.id === 'B' || block.id === 'C')) {
      durationNote = (durationNote ? durationNote + ' • ' : '') + 'Ease-Back-In: trim 1 set & keep effort ~7/10.';
    }

    const items = block.items.map((item, idx) => {
      const slotKey = `${block.id}-${idx}`;
      let activeExId = manualSwaps[slotKey] || item.exId;
      let swapBadge = manualSwaps[slotKey] ? 'Swapped' : null;
      let ex = EXERCISES[activeExId] || EXERCISES[item.exId];

      if (!manualSwaps[slotKey] && !isRedRecovery) {
        if (backStatus === 'yellow' && ex.yellowBackAlt && EXERCISES[ex.yellowBackAlt]) {
          ex = EXERCISES[ex.yellowBackAlt];
          activeExId = ex.id;
          swapBadge = 'Back-Safe Swap';
        } else if (backStatus === 'red' && ex.redBackAlt && EXERCISES[ex.redBackAlt]) {
          ex = EXERCISES[ex.redBackAlt];
          activeExId = ex.id;
          swapBadge = 'Back-Safe Swap';
        }
      }

      let displayName = ex.name;
      let displayEquip = ex.equipment;
      let envSwapped = false;
      if (environment !== 'gym_rig' && ex.alts && ex.alts[environment]) {
        displayName = ex.alts[environment].name;
        displayEquip = ex.alts[environment].equipment;
        envSwapped = true;
      }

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
    athleticCarryover: arch.athleticCarryover || 'Gentle decompression and spine-safe movement.',
    rpe: backStatus === 'yellow' ? 'Easy-Moderate (Yellow Back Mode — smooth control)' : phaseSpec.rpe,
    phaseInfo,
    envInfo,
    totalMinutes,
    blocks
  };
}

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
