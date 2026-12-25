// Offline-first LocalStorage state management + JSON backup export/import

const STORAGE_KEY = 'forge_athletic_state_v1';

export const DEFAULT_STATE = {
  settings: {
    mode: 'dynamic',          // 'dynamic' | 'static'
    staticDays: 3,            // 2 | 3 | 4 | 5 | 6
    phase: 1,                 // 1 | 2 | 3 | 4
    environment: 'gym_rig',   // 'gym_rig' | 'full_gym' | 'hotel_gym' | 'hotel_room'
    durationMin: 45,          // 30 | 45 | 60
    backStatus: 'green',      // 'green' | 'yellow' | 'red'
    focus: 'auto',            // 'auto' | 'full_body' | 'legs' | 'back_pull' | 'push' | 'cardio_core'
    voiceMode: 'voice',       // 'voice' | 'beeps' | 'mute'
    paceMode: 'auto',         // 'auto' | 'manual' (My Pace)
    soundEnabled: true
  },
  benchmarks: {
    strictPullups: 4,         // Default starting baseline (3–5 strict)
    gobletOrFrontSquatKg: '',
    row2kTime: '',
    airBike10MinCal: '',
    sorensenHoldSec: ''
  },
  history: [],                // Logged workouts
  weights: {},                // Last kettlebell/sandbag weight per exercise (kg)
  fbSwaps: { date: '', days: {} }, // Swaps inside today's 7-day program workout
  live: null,                 // Unfinished workout, so it can be continued after a phone call
  // Transient per-day session progress (checked blocks & manual swaps)
  todayProgress: {
    dateISO: '',
    archetypeId: '',
    completedBlocks: {},
    manualSwaps: {}
  }
};

export function getLocalDateISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
      benchmarks: { ...DEFAULT_STATE.benchmarks, ...(parsed.benchmarks || {}) },
      history: Array.isArray(parsed.history) ? parsed.history : [],
      weights: { ...(parsed.weights || {}) },
      fbSwaps: { ...DEFAULT_STATE.fbSwaps, ...(parsed.fbSwaps || {}) },
      live: parsed.live || null,
      todayProgress: {
        ...DEFAULT_STATE.todayProgress,
        ...(parsed.todayProgress || {})
      }
    };
  } catch (err) {
    console.warn('Failed to load state, using defaults:', err);
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Failed to save state:', err);
  }
}

export function exportStateJSON(state) {
  const payload = {
    app: 'forge-athletic',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: state
  };
  return JSON.stringify(payload, null, 2);
}

export function importStateJSON(jsonString) {
  const parsed = JSON.parse(jsonString);
  const data = parsed && parsed.data ? parsed.data : parsed;
  if (!data || !data.settings || !Array.isArray(data.history)) {
    throw new Error('Invalid Forge Athletic backup file.');
  }
  return {
    settings: { ...DEFAULT_STATE.settings, ...data.settings },
    benchmarks: { ...DEFAULT_STATE.benchmarks, ...(data.benchmarks || {}) },
    history: data.history,
    weights: { ...(data.weights || {}) },
    fbSwaps: { date: '', days: {} },
    live: null,
    todayProgress: { ...DEFAULT_STATE.todayProgress, ...(data.todayProgress || {}) }
  };
}
