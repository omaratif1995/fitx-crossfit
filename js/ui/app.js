import { ENVIRONMENTS, EXERCISES } from '../data/exercises.js';
import {
  ARCHETYPES,
  ARCHETYPE_ORDER,
  PHASES,
  STATIC_PLANS
} from '../data/program.js';
import {
  FOCUS_OPTIONS,
  MUSCLE_GROUPS,
  evaluatePhaseProgress,
  formatFriendlyDate,
  recommendSession,
  resolveWorkout
} from '../engine/coach.js';
import {
  GuidedSessionRunner,
  buildWorkoutTimeline,
  formatMMSS
} from '../engine/session.js';
import {
  exportStateJSON,
  getLocalDateISO,
  importStateJSON,
  loadState,
  saveState
} from '../engine/storage.js';
import { WorkoutTimer } from '../engine/timer.js';
import { VoiceCoach } from '../engine/voice.js';
import { getExerciseMeta, renderExerciseAnimation } from './animations.js';

// =========================================================
// APPLICATION STATE
// =========================================================
let state = loadState();
let activeTab = 'train';        // 'train' | 'plans' | 'timer' | 'me'
let planningDateISO = getLocalDateISO();
let manualArchetypeId = null;
let showFullPreview = false;
let selectedStaticPreview = state.settings.staticDays || 3;

// Live Guided Workout Player state
let liveActive = false;
let liveWorkout = null;

const mainEl = document.getElementById('main-content');
const phasePillEl = document.getElementById('btn-phase-pill');
const envPillEl = document.getElementById('btn-env-pill');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalContent = document.getElementById('modal-content');
const toastEl = document.getElementById('toast');

let toastTimer = null;

// Keep --app-h locked to the exact real visible height on Android Chrome, Samsung & iOS Safari!
function syncVisualViewport() {
  const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  document.documentElement.style.setProperty('--app-h', `${Math.round(h)}px`);
}
syncVisualViewport();
window.addEventListener('resize', syncVisualViewport);
window.visualViewport?.addEventListener('resize', syncVisualViewport);

// Voice Coach (Natural Neural MP3s + Crisp Gym Chimes, 100% offline)
const voice = new VoiceCoach();
voice.setMode(state.settings.voiceMode || 'voice');

// Live Guided Session Runner (drives automatic exercise-to-exercise transitions)
const runner = new GuidedSessionRunner({
  voice,
  onUpdate: (snap) => updateLiveDOM(snap),
  onSegmentChange: () => {
    if (liveActive) renderLivePlayer();
  },
  onComplete: () => {
    if (liveActive && liveWorkout) {
      const completed = liveWorkout;
      exitLivePlayer(false);
      openLogModal(completed);
    }
  }
});
runner.setPaceMode(state.settings.paceMode || 'auto');

// Standalone CrossFit Gym Timer (for the Timer tab)
const timer = new WorkoutTimer({
  onTick: (snap) => updateStandaloneTimerDOM(snap),
  onFinish: (snap) => {
    showToast(`⏱️ ${snap.label} finished!`);
    updateStandaloneTimerDOM(snap);
  },
  onStateChange: (snap) => updateStandaloneTimerDOM(snap)
});
timer.soundEnabled = state.settings.soundEnabled !== false;

function syncTodayProgress(dateISO, archetypeId) {
  if (
    state.todayProgress.dateISO !== dateISO ||
    state.todayProgress.archetypeId !== archetypeId
  ) {
    state.todayProgress = {
      dateISO,
      archetypeId,
      completedBlocks: {},
      manualSwaps: {}
    };
    saveState(state);
  }
}

function escapeHTML(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
}

function openModal(html) {
  modalContent.innerHTML = html;
  modalBackdrop.classList.remove('hidden');
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
  modalContent.innerHTML = '';
}

modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

// =========================================================
// TOP BAR & NAVIGATION
// =========================================================
function updateTopBar() {
  const envObj = ENVIRONMENTS[state.settings.environment] || ENVIRONMENTS.fitx_rig;
  phasePillEl.textContent = `Lv ${state.settings.phase}`;
  envPillEl.textContent = envObj.shortName;

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === activeTab);
  });
}

phasePillEl.addEventListener('click', () => openPhaseModal());
envPillEl.addEventListener('click', () => openEnvironmentModal());

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (liveActive) exitLivePlayer(false);
    activeTab = btn.dataset.tab;
    updateTopBar();
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
});

function getCurrentRecommendationAndWorkout() {
  const rec = recommendSession({
    history: state.history,
    settings: state.settings,
    referenceDateISO: planningDateISO,
    manualArchetypeId
  });
  syncTodayProgress(planningDateISO, rec.archetypeId);
  const workout = resolveWorkout({
    archetypeId: rec.archetypeId,
    phase: state.settings.phase,
    environment: state.settings.environment,
    backStatus: state.settings.backStatus,
    durationMin: state.settings.durationMin,
    reEntryRamp: rec.reEntryRamp,
    manualSwaps: state.todayProgress.manualSwaps
  });
  return { rec, workout };
}

function launchLiveWorkout(workout, startBlockIdx = 0) {
  // MUST unlock speech & Web Audio synchronously inside tap event for mobile Safari/Chrome
  voice.setMode(state.settings.voiceMode || 'voice');
  voice.unlock();

  const segments = buildWorkoutTimeline(workout);
  let startIndex = 0;
  if (startBlockIdx > 0) {
    const found = segments.findIndex((s) => s.blockIdx === startBlockIdx && s.kind !== 'rest');
    if (found >= 0) startIndex = found;
  }

  liveWorkout = workout;
  liveActive = true;
  syncVisualViewport();
  runner.setPaceMode(state.settings.paceMode || 'auto');
  document.body.classList.add('live-player-open');

  runner.load(segments, startIndex);
  renderLivePlayer();
  runner.start();
}

function exitLivePlayer(shouldRender = true) {
  runner.stop();
  liveActive = false;
  liveWorkout = null;
  document.body.classList.remove('live-player-open');
  if (shouldRender) render();
}

// =========================================================
// MAIN RENDER DISPATCHER
// =========================================================
function render() {
  updateTopBar();
  if (liveActive) {
    renderLivePlayer();
    return;
  }
  if (activeTab === 'train') renderTrainHome();
  else if (activeTab === 'plans') renderPlans();
  else if (activeTab === 'timer') renderTimer();
  else if (activeTab === 'me') renderMe();
}

// =========================================================
// TAB 1: MOBILE-FIRST TRAIN HOME SCREEN
// =========================================================
function renderTrainHome() {
  const todayISO = getLocalDateISO();
  const isCustomDate = planningDateISO !== todayISO;
  const { rec, workout } = getCurrentRecommendationAndWorkout();

  const previewItems = [
    ...(workout.blocks[1]?.items || []),
    ...(workout.blocks[2]?.items || []),
    ...(workout.blocks[0]?.items || [])
  ].slice(0, 3);

  const simpleSteps = ['Warm-Up', 'Strength', 'Conditioning', 'Stretch'];
  const levelShort = `Level ${state.settings.phase}`;
  const voiceBadge =
    state.settings.voiceMode === 'voice'
      ? '🗣️ Voice Coach On'
      : state.settings.voiceMode === 'beeps'
        ? '🔔 Beeps Only'
        : '🔇 Muted';

  mainEl.innerHTML = `
    <!-- Compact Daily Setup Card -->
    <section class="card">
      <div class="setup-stack">
        <!-- Row 1: Lower Back Check-In -->
        <div>
          <div class="field-label">
            <span>How does your lower back feel?</span>
            <button class="link-btn" id="btn-change-date" type="button">
              ${isCustomDate ? `📅 ${escapeHTML(planningDateISO)} (Reset)` : '🗓️ Test date'}
            </button>
          </div>
          <div class="segmented" role="group" aria-label="Lower back check-in">
            <button type="button" data-back="green" class="${state.settings.backStatus === 'green' ? 'active-green' : ''}">🟢 Good</button>
            <button type="button" data-back="yellow" class="${state.settings.backStatus === 'yellow' ? 'active-amber' : ''}">🟡 Tight</button>
            <button type="button" data-back="red" class="${state.settings.backStatus === 'red' ? 'active-red' : ''}">🔴 Hurts</button>
          </div>
        </div>

        <!-- Row 2: Time & Level side-by-side (fits cleanly on 360px+ phones) -->
        <div class="setup-two">
          <div>
            <div class="field-label"><span>Time</span></div>
            <div class="segmented" role="group" aria-label="Workout length">
              ${[30, 45, 60]
                .map(
                  (m) => `<button type="button" data-dur="${m}" class="${state.settings.durationMin === m ? 'active' : ''}">${m}m</button>`
                )
                .join('')}
            </div>
          </div>

          <div>
            <div class="field-label"><span>Level</span></div>
            <div class="segmented" role="group" aria-label="Difficulty level">
              ${[1, 2, 3, 4]
                .map(
                  (lv) => `<button type="button" data-lv="${lv}" class="${state.settings.phase === lv ? 'active-accent' : ''}">L${lv}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- Row 3: Focus Picker -->
        <div>
          <div class="field-label">
            <span>What do you want to train?</span>
            ${manualArchetypeId ? `<button class="link-btn" id="btn-reset-auto" type="button">↩ Smart Pick</button>` : `<span class="small muted">Auto skips tired muscles</span>`}
          </div>
          <div class="focus-grid" role="group" aria-label="Training focus">
            ${FOCUS_OPTIONS.map((f) => {
              const isSel = !manualArchetypeId && (state.settings.focus || 'auto') === f.id;
              return `
                <button type="button" class="focus-chip ${isSel ? 'selected' : ''}" data-focus="${f.id}">
                  <span class="focus-icon" aria-hidden="true">${f.icon}</span>
                  <span>${escapeHTML(f.label)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Row 4: Live Muscle Recovery Status -->
        <div>
          <div class="field-label">
            <span>Body Recovery</span>
            <span class="small muted">Tap to pick</span>
          </div>
          <div class="recovery-grid">
            ${MUSCLE_GROUPS.map((g) => {
              const st = rec.muscleRecovery[g.id];
              const dot = st.status === 'fresh' ? '🟢' : st.status === 'recent' ? '🟡' : '🔴';
              return `
                <button type="button" class="rec-pill" data-focus="${g.id}">
                  <span class="rec-pill-name">${escapeHTML(g.label)}</span>
                  <span class="rec-pill-state ${st.status}">${dot} ${escapeHTML(st.badge)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- Today's Ready-to-Run Workout Card -->
    <section class="card card-hero">
      <div class="hero-top">
        <span class="pill pill-accent">${escapeHTML(rec.headline)}</span>
        <span class="pill pill-cyan">${escapeHTML(workout.envInfo.shortName)}</span>
        <span class="pill pill-neutral">${escapeHTML(levelShort)}</span>
      </div>

      <h1 class="hero-title">${escapeHTML(workout.title)}</h1>
      <div class="hero-why">${escapeHTML(rec.reason)}</div>

      ${rec.warning ? `<div class="callout-warn">⚠️ ${escapeHTML(rec.warning)}</div>` : ''}
      ${
        state.settings.backStatus === 'yellow'
          ? `<div class="callout-warn">🟡 <strong>Tight Back Mode:</strong> Swapped heavy hinges &amp; jumps for spine-safe moves.</div>`
          : ''
      }

      <!-- Animated Previews -->
      <div class="thumb-strip">
        ${previewItems
          .map(
            (it) => `
          <div class="thumb-card">
            ${renderExerciseAnimation(it.exId, true)}
            <div class="thumb-label">${escapeHTML(it.name)}</div>
          </div>
        `
          )
          .join('')}
      </div>

      <!-- 4-Step Auto Flow (Tap any step to start right there!) -->
      <div class="journey-grid">
        ${workout.blocks
          .map(
            (b, idx) => `
          <button type="button" class="journey-step" data-start-step="${idx}">
            <span class="journey-step-num">${idx + 1}. ${escapeHTML(simpleSteps[idx] || b.title)}</span>
            <span class="journey-step-name">${b.minutes} min • ${b.items.length} moves</span>
            <span class="journey-step-time">${b.timer?.mode === 'amrap' || b.timer?.mode === 'fortime' ? 'Self-paced WOD' : 'Auto-guided'}</span>
          </button>
        `
          )
          .join('')}
      </div>

      <!-- Giant Clear Start Button reflecting Level, Focus, Time & Voice -->
      <button type="button" id="btn-start-guided" class="start-cta">
        <span class="start-cta-main">▶ Start ${escapeHTML(levelShort)} • ${escapeHTML(workout.shortTitle)} (${workout.totalMinutes}m)</span>
        <span class="start-cta-sub">Auto-advances step-by-step • ${escapeHTML(voiceBadge)}</span>
      </button>

      <div class="btn-row" style="margin-top:9px">
        <button type="button" id="btn-toggle-list" class="btn btn-ghost btn-sm" style="flex:1">
          ${showFullPreview ? '▲ Hide Exercises' : '👀 See All Moves'}
        </button>
        <button type="button" id="btn-cycle-voice-home" class="btn btn-ghost btn-sm" style="flex:1">
          ${escapeHTML(voiceBadge)}
        </button>
      </div>
    </section>

    ${showFullPreview ? renderFullPreviewList(workout, simpleSteps) : ''}
  `;

  // Wire listeners
  mainEl.querySelectorAll('[data-back]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.backStatus = btn.dataset.back;
      if (btn.dataset.back === 'red') manualArchetypeId = null;
      saveState(state);
      render();
    });
  });

  mainEl.querySelectorAll('[data-dur]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.durationMin = Number(btn.dataset.dur);
      saveState(state);
      render();
    });
  });

  mainEl.querySelectorAll('[data-lv]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.phase = Number(btn.dataset.lv);
      saveState(state);
      render();
      showToast(`Level ${state.settings.phase}: ${PHASES[state.settings.phase - 1].name.split(': ')[1]}`);
    });
  });

  mainEl.querySelectorAll('[data-focus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.focus = btn.dataset.focus;
      manualArchetypeId = null;
      saveState(state);
      render();
    });
  });

  document.getElementById('btn-reset-auto')?.addEventListener('click', () => {
    state.settings.focus = 'auto';
    manualArchetypeId = null;
    saveState(state);
    render();
  });

  document.getElementById('btn-change-date')?.addEventListener('click', () => {
    if (isCustomDate) {
      planningDateISO = getLocalDateISO();
      manualArchetypeId = null;
      render();
      showToast('Back to Today');
    } else {
      openDatePreviewModal();
    }
  });

  document.getElementById('btn-start-guided')?.addEventListener('click', () => {
    launchLiveWorkout(workout, 0);
  });

  mainEl.querySelectorAll('[data-start-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      launchLiveWorkout(workout, Number(btn.dataset.startStep));
    });
  });

  document.getElementById('btn-toggle-list')?.addEventListener('click', () => {
    showFullPreview = !showFullPreview;
    render();
  });

  document.getElementById('btn-cycle-voice-home')?.addEventListener('click', () => {
    cycleVoiceMode();
    render();
  });

  mainEl.querySelectorAll('[data-swap-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slotKey = btn.dataset.swapSlot;
      const item = workout.blocks.flatMap((b) => b.items).find((i) => i.slotKey === slotKey);
      if (item) openSwapModal(item);
    });
  });
}

function cycleVoiceMode() {
  const order = ['voice', 'beeps', 'mute'];
  const cur = state.settings.voiceMode || 'voice';
  const next = order[(order.indexOf(cur) + 1) % order.length];
  state.settings.voiceMode = next;
  voice.setMode(next);
  saveState(state);
  if (next === 'voice') {
    voice.unlock();
    voice.playCue('go', { interrupt: true });
    showToast('🗣️ Natural Voice Coach On');
  } else if (next === 'beeps') {
    voice.cueGo();
    showToast('🔔 Gym Chimes Only');
  } else {
    showToast('🔇 Audio Muted');
  }
}

function renderFullPreviewList(workout, simpleSteps) {
  return workout.blocks
    .map(
      (b, idx) => `
    <section class="list-block">
      <div class="section-header" style="margin-bottom:2px">
        <div>
          <span class="pill pill-cyan">${idx + 1}. ${escapeHTML(simpleSteps[idx] || b.title)}</span>
          <span class="small muted" style="margin-left:5px">${b.minutes}m</span>
        </div>
        <button type="button" class="link-btn" data-start-step="${idx}">Start here →</button>
      </div>
      <div class="small muted">${escapeHTML(b.format)}</div>
      ${b.items
        .map(
          (item) => `
        <div class="ex-row">
          ${renderExerciseAnimation(item.exId, true)}
          <div>
            <div class="ex-row-title">${escapeHTML(item.name)}</div>
            <div class="ex-row-rx">${escapeHTML(item.rx)}</div>
            <div class="ex-row-meta">
              ${escapeHTML(item.equipment)}
              ${item.quickSwapIds.length ? ` • <button type="button" class="link-btn" style="font-size:11px; color:var(--amber)" data-swap-slot="${escapeHTML(item.slotKey)}">Swap</button>` : ''}
            </div>
          </div>
        </div>
      `
        )
        .join('')}
    </section>
  `
    )
    .join('');
}

// =========================================================
// FULL-SCREEN LIVE AUTO-GUIDED WORKOUT PLAYER (100dvh FIT)
// =========================================================
function renderLivePlayer() {
  const snap = runner.getSnapshot();
  const seg = snap.seg;
  if (!seg) return;

  const isPaused = snap.status === 'paused';
  const isWaiting = snap.status === 'waiting';
  const isWod = seg.kind === 'wod';
  const isRest = seg.kind === 'rest';
  const voiceIcon =
    state.settings.voiceMode === 'voice'
      ? '🗣️'
      : state.settings.voiceMode === 'beeps'
        ? '🔔'
        : '🔇';
  const paceLabel = state.settings.paceMode === 'manual' ? '✋ Pace' : '⚡ Auto';

  const statusPill =
    isWaiting
      ? `<span class="pill pill-amber">✋ READY FOR NEXT</span>`
      : isPaused
        ? `<span class="pill pill-amber">⏸ PAUSED</span>`
        : seg.kind === 'prep'
          ? `<span class="pill pill-cyan">⏳ GET READY</span>`
          : isRest
            ? `<span class="pill pill-amber">🚶 TRANSITION / REST</span>`
            : isWod
              ? `<span class="pill pill-accent">🔥 WOD • Rd ${snap.wodRound}</span>`
              : `<span class="pill pill-accent">⚡ ${escapeHTML(seg.roundLabel)}</span>`;

  const meta = getExerciseMeta(snap.displayExId);
  const item = snap.activeItem;

  // Smart context-aware primary button in the bottom dock
  let primaryDockBtn;
  if (isWod) {
    primaryDockBtn = `<button type="button" id="btn-live-wod-next" class="ctrl-main-btn">✓ Done → Next Move</button>`;
  } else if (isWaiting) {
    primaryDockBtn = `<button type="button" id="btn-live-skip" class="ctrl-main-btn">▶ Ready — Start Next</button>`;
  } else if (isRest) {
    primaryDockBtn = `<button type="button" id="btn-live-go-now" class="ctrl-main-btn">▶ I’m Ready — Go Now</button>`;
  } else {
    primaryDockBtn = `<button type="button" id="btn-live-toggle" class="ctrl-main-btn ${isPaused ? 'is-paused' : ''}">${isPaused ? '▶ Play / Resume' : '⏸ Pause'}</button>`;
  }

  mainEl.innerHTML = `
    <div class="live-shell">
      <!-- 1. Pinned Top Bar + Overall Progress -->
      <div class="live-header-dock">
        <div class="live-topbar">
          <button type="button" id="btn-live-exit" class="btn btn-ghost btn-sm">✕ End</button>
          <div class="live-progress-meta">
            <div class="live-step-text">Lv ${liveWorkout.phaseInfo.id} • ${escapeHTML(seg.blockLabel)} (${snap.index + 1}/${snap.totalSegments})</div>
            <div class="live-total-left" id="live-total-left">${escapeHTML(snap.totalRemainingClock)} total left</div>
          </div>
          <div class="live-top-right">
            <button type="button" id="btn-live-pace" class="btn btn-ghost btn-sm" title="Switch Auto-Flow vs My Pace">${paceLabel}</button>
            <button type="button" id="btn-live-voice" class="btn btn-secondary btn-sm" title="Switch Voice / Chimes / Mute">${voiceIcon}</button>
          </div>
        </div>
        <div class="live-overall-bar">
          <div class="live-overall-fill" id="live-overall-fill" style="width:${snap.overallPct}%"></div>
        </div>
      </div>

      <!-- 2. Smoothly Scrollable Middle Content -->
      <div class="live-scroll-area">
        <div class="live-stage kind-${seg.kind} ${isPaused ? 'is-paused' : ''}">
          <div class="live-stage-head">
            ${statusPill}
            <div style="display:flex; gap:5px; align-items:center; min-width:0">
              <span class="pill pill-cyan">${escapeHTML(item?.equipment || seg.equipment || 'Bodyweight')}</span>
              ${item?.quickSwapIds?.length ? `<button type="button" id="btn-live-swap" class="pill pill-amber">🔄 Swap</button>` : ''}
            </div>
          </div>

          <div class="live-ex-title">${escapeHTML(snap.displayTitle)}</div>
          <div class="live-ex-rx">${escapeHTML(snap.displayRx)}</div>

          ${
            isWod && seg.wodItems?.length
              ? `
            <div class="wod-pills">
              ${seg.wodItems
                .map(
                  (it, idx) => `<span class="wod-pill ${idx === snap.wodStationIdx ? 'active' : ''}">${idx + 1}. ${escapeHTML(it.name.split('(')[0].trim())}</span>`
                )
                .join('')}
            </div>
          `
              : ''
          }

          <!-- Real 16:9 Single-Exercise Visual Card (double-tap left/right to prev/next) -->
          <div class="live-visual-tapzone" id="live-visual-tapzone">
            ${renderExerciseAnimation(snap.displayExId, false)}
            ${isPaused ? `<div class="paused-overlay">⏸ PAUSED — TAP TO RESUME</div>` : ''}
          </div>

          <!-- Big Live Countdown (Tap directly on timer to Pause/Play!) -->
          <button type="button" id="btn-clock-tap" class="live-clock-btn" aria-label="Tap timer to pause or resume">
            <div class="live-clock-digits" id="live-clock">${escapeHTML(snap.segClock)}</div>
            <div class="live-seg-track">
              <div class="live-seg-fill" id="live-seg-fill" style="width:${snap.segPct}%"></div>
            </div>
            <div class="gesture-hint">Tap timer to ${isPaused ? 'resume' : 'pause'} • Double-tap image edges to skip</div>
          </button>
        </div>

        <!-- Always-Available Clear 3-Step Form Guide & Scaling -->
        <div class="live-steps-card">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px">
            <span style="font-size:12px; font-weight:800; color:var(--text)">How to do it</span>
            <span class="pill pill-green" style="font-size:10.5px; padding:3px 8px">${escapeHTML(meta.muscles)}</span>
          </div>
          <ol class="step-list">
            ${meta.steps.map((s) => `<li>${escapeHTML(s)}</li>`).join('')}
          </ol>
          ${
            item
              ? `<div class="small muted" style="margin-top:8px; padding-top:8px; border-top:1px solid var(--border)">
                  <strong style="color:var(--green)">Easier:</strong> ${escapeHTML(item.scale)}<br/>
                  <strong style="color:var(--accent)">Harder:</strong> ${escapeHTML(item.rxPlus)}
                 </div>`
              : ''
          }
        </div>
      </div>

      <!-- 3. Always-Visible Pinned Bottom Dock (anchored inside real visualViewport!) -->
      <div class="live-bottom-dock">
        <div class="up-next-bar">
          <span class="up-next-tag">Up Next</span>
          <span class="up-next-val">${escapeHTML(snap.upNextText)}</span>
        </div>

        <div class="live-controls ${isWod ? 'wod-mode' : ''}">
          <button type="button" id="btn-live-prev" class="ctrl-icon-btn" title="Previous">⏮</button>
          ${primaryDockBtn}
          ${
            isWod || isRest
              ? `<button type="button" id="btn-live-toggle-sec" class="ctrl-icon-btn" title="Pause / Resume">${isPaused ? '▶' : '⏸'}</button>`
              : `<button type="button" id="btn-live-plus15" class="ctrl-icon-btn" title="Add 15 seconds">+15s</button>`
          }
          <button type="button" id="btn-live-skip-end" class="ctrl-icon-btn" title="Next step">⏭</button>
        </div>
      </div>
    </div>
  `;

  const togglePlayPause = () => {
    if (runner.status === 'running') runner.pause();
    else runner.resume();
    renderLivePlayer();
  };

  // Wire live controls
  document.getElementById('btn-live-exit')?.addEventListener('click', () => {
    runner.pause();
    openLiveExitModal();
  });

  document.getElementById('btn-live-voice')?.addEventListener('click', () => {
    cycleVoiceMode();
    renderLivePlayer();
  });

  document.getElementById('btn-live-pace')?.addEventListener('click', () => {
    const nextPace = state.settings.paceMode === 'manual' ? 'auto' : 'manual';
    state.settings.paceMode = nextPace;
    runner.setPaceMode(nextPace);
    saveState(state);
    showToast(nextPace === 'manual' ? '✋ My Pace: waits for you after each set' : '⚡ Auto-Flow: smooth hands-free timing');
    renderLivePlayer();
  });

  document.getElementById('btn-live-swap')?.addEventListener('click', () => {
    const wasRunning = runner.status === 'running';
    if (wasRunning) runner.pause();
    openSwapModal(item, () => {
      const { workout } = getCurrentRecommendationAndWorkout();
      const prevIdx = runner.index;
      liveWorkout = workout;
      const newSegs = buildWorkoutTimeline(workout);
      runner.load(newSegs, Math.min(prevIdx, newSegs.length - 1));
      if (wasRunning) runner.start();
      renderLivePlayer();
    });
  });

  // Tap clock or paused overlay to Play/Pause!
  document.getElementById('btn-clock-tap')?.addEventListener('click', togglePlayPause);
  document.getElementById('btn-live-toggle')?.addEventListener('click', togglePlayPause);
  document.getElementById('btn-live-toggle-sec')?.addEventListener('click', togglePlayPause);

  // Double-tap left/right half of visual card -> Prev / Next (or single tap while paused -> resume!)
  let lastImgTap = 0;
  document.getElementById('live-visual-tapzone')?.addEventListener('click', (e) => {
    if (runner.status === 'paused') {
      togglePlayPause();
      return;
    }
    const now = Date.now();
    if (now - lastImgTap < 340) {
      const rect = e.currentTarget.getBoundingClientRect();
      const isLeft = e.clientX - rect.left < rect.width * 0.45;
      if (isLeft) {
        runner.prevSegment();
        showToast('⏮ Previous move');
      } else {
        runner.nextSegment();
        showToast('⏭ Next move');
      }
      lastImgTap = 0;
    } else {
      lastImgTap = now;
    }
  });

  document.getElementById('btn-live-prev')?.addEventListener('click', () => runner.prevSegment());
  document.getElementById('btn-live-skip')?.addEventListener('click', () => runner.nextSegment());
  document.getElementById('btn-live-skip-end')?.addEventListener('click', () => runner.nextSegment());
  document.getElementById('btn-live-go-now')?.addEventListener('click', () => runner.nextSegment());
  document.getElementById('btn-live-plus15')?.addEventListener('click', () => {
    runner.addSeconds(15);
    showToast('+15 seconds added');
  });
  document.getElementById('btn-live-wod-next')?.addEventListener('click', () => runner.advanceWodStation());
}

// High-frequency 60fps DOM update (zero re-render flicker!)
function updateLiveDOM(snap) {
  if (!liveActive) return;
  const clockEl = document.getElementById('live-clock');
  if (!clockEl) return;
  clockEl.textContent = snap.segClock;
  const segFill = document.getElementById('live-seg-fill');
  if (segFill) segFill.style.width = `${snap.segPct}%`;
  const totalLeft = document.getElementById('live-total-left');
  if (totalLeft) totalLeft.textContent = `${snap.totalRemainingClock} total left`;
  const overallFill = document.getElementById('live-overall-fill');
  if (overallFill) overallFill.style.width = `${snap.overallPct}%`;
}

function openLiveExerciseInfoModal(snap, wasRunning) {
  const item = snap.activeItem;
  const meta = getExerciseMeta(snap.displayExId);
  const canSwap = item && item.quickSwapIds?.length > 0;

  openModal(`
    <div class="modal-header">
      <h3>${escapeHTML(snap.displayTitle)}</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:6px">
      <span class="pill pill-cyan">${escapeHTML(item?.equipment || 'Bodyweight')}</span>
      <span class="pill pill-green">${escapeHTML(meta.muscles)}</span>
    </div>
    <div style="font-family:var(--font-mono); font-size:13px; color:var(--accent); font-weight:800">${escapeHTML(snap.displayRx)}</div>

    <ol class="step-list">
      ${meta.steps.map((s) => `<li>${escapeHTML(s)}</li>`).join('')}
    </ol>

    ${
      item
        ? `
      <div class="card-subtle" style="font-size:12.5px; display:flex; flex-direction:column; gap:5px">
        <div><strong style="color:var(--green)">Easier:</strong> ${escapeHTML(item.scale)}</div>
        <div><strong style="color:var(--accent)">Harder:</strong> ${escapeHTML(item.rxPlus)}</div>
      </div>
    `
        : ''
    }

    <div class="btn-row">
      <button type="button" id="btn-info-resume" class="btn btn-primary" style="flex:1">▶ Back to Workout</button>
      ${canSwap ? `<button type="button" id="btn-info-swap" class="btn btn-secondary">🔄 Swap</button>` : ''}
    </div>
  `);

  const resumeBack = () => {
    closeModal();
    if (wasRunning) runner.resume();
    renderLivePlayer();
  };

  document.getElementById('m-close').addEventListener('click', resumeBack);
  document.getElementById('btn-info-resume').addEventListener('click', resumeBack);
  document.getElementById('btn-info-swap')?.addEventListener('click', () => {
    closeModal();
    openSwapModal(item, () => {
      // Rebuild live workout with swapped exercise while keeping current position
      const { workout } = getCurrentRecommendationAndWorkout();
      const prevIdx = runner.index;
      liveWorkout = workout;
      const newSegs = buildWorkoutTimeline(workout);
      runner.load(newSegs, Math.min(prevIdx, newSegs.length - 1));
      if (wasRunning) runner.start();
      renderLivePlayer();
    });
  });
}

function openLiveExitModal() {
  openModal(`
    <div class="modal-header">
      <h3>End Workout?</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="small muted">Save your workout so Body Recovery updates for next time, or resume right where you paused.</div>
    <button type="button" id="btn-exit-save" class="btn btn-primary btn-full">✅ Finish &amp; Save Workout</button>
    <button type="button" id="btn-exit-resume" class="btn btn-secondary btn-full">▶ Resume Workout</button>
    <button type="button" id="btn-exit-discard" class="btn btn-ghost btn-full" style="color:var(--red)">Exit Without Saving</button>
  `);

  document.getElementById('m-close').addEventListener('click', () => {
    closeModal();
    runner.resume();
    renderLivePlayer();
  });
  document.getElementById('btn-exit-resume').addEventListener('click', () => {
    closeModal();
    runner.resume();
    renderLivePlayer();
  });
  document.getElementById('btn-exit-save').addEventListener('click', () => {
    const w = liveWorkout;
    closeModal();
    exitLivePlayer(true);
    if (w) openLogModal(w);
  });
  document.getElementById('btn-exit-discard').addEventListener('click', () => {
    closeModal();
    exitLivePlayer(true);
  });
}

// =========================================================
// TAB 2: WEEKLY PLANS (DYNAMIC VS FIXED 2–6 DAYS/WEEK)
// =========================================================
function renderPlans() {
  const plan = STATIC_PLANS[selectedStaticPreview] || STATIC_PLANS[3];
  const todayWeekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];

  mainEl.innerHTML = `
    <section class="card">
      <div class="field-label"><span>How should your schedule work?</span></div>
      <div class="segmented" role="group" aria-label="Schedule style">
        <button type="button" id="btn-mode-dyn" class="${state.settings.mode === 'dynamic' ? 'active-accent' : ''}">
          ⚡ Dynamic (Adapts)
        </button>
        <button type="button" id="btn-mode-stat" class="${state.settings.mode === 'static' ? 'active-accent' : ''}">
          📅 Fixed (${state.settings.staticDays}x/wk)
        </button>
      </div>
      <div class="small muted" style="margin-top:8px">
        ${
          state.settings.mode === 'dynamic'
            ? 'Dynamic mode automatically watches which muscles you trained last and suggests fresh ones whenever you show up.'
            : `Fixed mode follows the ${state.settings.staticDays}-day Mon–Sun plan below.`
        }
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <div>
          <h2 style="font-size:17px">Weekly Templates</h2>
          <div class="small muted">Pick how many days/week you want to train</div>
        </div>
      </div>

      <div class="segmented" style="margin-bottom:10px">
        ${[2, 3, 4, 5, 6]
          .map(
            (n) => `<button type="button" data-plan-days="${n}" class="${selectedStaticPreview === n ? 'active-accent' : ''}">${n}x</button>`
          )
          .join('')}
      </div>

      <div class="card-subtle" style="margin-bottom:10px">
        <div style="font-weight:800; font-size:14px; margin-bottom:4px">${escapeHTML(plan.name)}</div>
        <div class="small muted" style="margin-bottom:9px">${escapeHTML(plan.bestFor)}</div>
        <button type="button" id="btn-activate-static" class="btn btn-primary btn-sm">
          ${state.settings.mode === 'static' && state.settings.staticDays === selectedStaticPreview ? '✓ Active Fixed Plan' : `Use This ${plan.daysPerWeek}-Day Plan`}
        </button>
      </div>

      <div class="day-list">
        ${plan.schedule
          .map((slot) => {
            const arch = slot.archetypeId ? ARCHETYPES[slot.archetypeId] : null;
            const isToday = slot.day === todayWeekday;
            return `
              <div class="plan-day ${!arch ? 'rest-day' : ''} ${isToday ? 'today-highlight' : ''}">
                <div class="plan-day-left">
                  <div class="day-badge">${escapeHTML(slot.day)}</div>
                  <div style="min-width:0">
                    <div class="plan-day-title">${arch ? escapeHTML(arch.shortTitle) : 'Rest / Light Walk or Swim'}</div>
                    <div class="plan-day-sub">${escapeHTML(arch ? arch.athleticCarryover : slot.note)}</div>
                  </div>
                </div>
                ${
                  arch
                    ? `<button type="button" class="btn btn-secondary btn-sm" data-load-arch="${arch.id}">Open</button>`
                    : `<span class="pill pill-neutral">Rest</span>`
                }
              </div>
            `;
          })
          .join('')}
      </div>
    </section>
  `;

  document.getElementById('btn-mode-dyn')?.addEventListener('click', () => {
    state.settings.mode = 'dynamic';
    state.settings.focus = 'auto';
    manualArchetypeId = null;
    saveState(state);
    showToast('Switched to Dynamic Smart Coach');
    renderPlans();
  });

  document.getElementById('btn-mode-stat')?.addEventListener('click', () => {
    state.settings.mode = 'static';
    state.settings.staticDays = selectedStaticPreview;
    state.settings.focus = 'auto';
    manualArchetypeId = null;
    saveState(state);
    showToast(`Switched to Fixed ${selectedStaticPreview}-Day Plan`);
    renderPlans();
  });

  mainEl.querySelectorAll('[data-plan-days]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedStaticPreview = Number(btn.dataset.planDays);
      renderPlans();
    });
  });

  document.getElementById('btn-activate-static')?.addEventListener('click', () => {
    state.settings.mode = 'static';
    state.settings.staticDays = selectedStaticPreview;
    state.settings.focus = 'auto';
    manualArchetypeId = null;
    saveState(state);
    showToast(`Following ${selectedStaticPreview}-Day Plan`);
    renderPlans();
  });

  mainEl.querySelectorAll('[data-load-arch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      manualArchetypeId = btn.dataset.loadArch;
      activeTab = 'train';
      updateTopBar();
      render();
      showToast(`Loaded ${ARCHETYPES[manualArchetypeId].shortTitle}`);
    });
  });
}

// =========================================================
// TAB 3: STANDALONE CROSSFIT TIMER
// =========================================================
function renderTimer() {
  const snap = timer.getSnapshot();

  mainEl.innerHTML = `
    <section class="timer-display-card">
      <div id="timer-phase" class="timer-phase-label ${snap.phaseKind}">${escapeHTML(snap.phaseText)}</div>
      <div id="timer-digits" class="timer-digits">${escapeHTML(snap.displayTime)}</div>
      <div id="timer-sub" class="timer-sub">${escapeHTML(snap.subText)}</div>
      <div class="timer-progress-track">
        <div id="timer-bar" class="timer-progress-fill" style="width:${snap.progressPct}%"></div>
      </div>

      <div class="btn-row" style="justify-content:center">
        <button id="btn-timer-toggle" class="btn btn-primary" style="min-width:130px" type="button">
          ${snap.status === 'running' || snap.status === 'countdown' ? '⏸ Pause' : '▶ Start'}
        </button>
        <button id="btn-timer-reset" class="btn btn-secondary" type="button">↺ Reset</button>
        <button id="btn-timer-sound" class="btn btn-ghost" type="button">
          ${state.settings.soundEnabled ? '🔊 Sound' : '🔇 Mute'}
        </button>
      </div>
    </section>

    <section class="card">
      <div class="field-label"><span>Timer Style</span><span class="small muted">${escapeHTML(snap.label)}</span></div>
      <div class="segmented">
        ${[
          ['emom', 'EMOM'],
          ['amrap', 'AMRAP'],
          ['fortime', 'Time'],
          ['intervals', 'Intvl'],
          ['countdown', 'Rest']
        ]
          .map(
            ([m, label]) => `<button type="button" data-tmode="${m}" class="${timer.mode === m ? 'active-accent' : ''}">${label}</button>`
          )
          .join('')}
      </div>
      <div class="timer-inputs">${renderTimerInputs()}</div>
    </section>

    <section class="card">
      <div class="field-label"><span>Quick Presets</span></div>
      <div class="btn-row">
        <button type="button" class="btn btn-ghost btn-sm" data-preset="emom16">EMOM 16</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="amrap12">12m AMRAP</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="cindy20">20m Cindy</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="tabata">Tabata 20/10</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="rest90">90s Rest</button>
      </div>
    </section>
  `;

  document.getElementById('btn-timer-toggle')?.addEventListener('click', () => {
    if (timer.status === 'running' || timer.status === 'countdown') timer.pause();
    else timer.start();
    updateStandaloneTimerDOM(timer.getSnapshot());
  });

  document.getElementById('btn-timer-reset')?.addEventListener('click', () => timer.stop(true));

  document.getElementById('btn-timer-sound')?.addEventListener('click', () => {
    state.settings.soundEnabled = !state.settings.soundEnabled;
    timer.soundEnabled = state.settings.soundEnabled;
    saveState(state);
    renderTimer();
  });

  mainEl.querySelectorAll('[data-tmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      timer.configure({ mode: btn.dataset.tmode, label: '' });
      timer.label = timer.getDefaultLabel();
      renderTimer();
    });
  });

  bindTimerInputListeners();

  const presets = {
    emom16: { mode: 'emom', intervalSec: 60, rounds: 16, label: 'EMOM 16' },
    amrap12: { mode: 'amrap', seconds: 720, label: '12-Min AMRAP' },
    cindy20: { mode: 'amrap', seconds: 1200, label: '20-Min Cindy' },
    tabata: { mode: 'intervals', workSec: 20, restSec: 10, rounds: 8, label: 'Tabata 8x20s/10s' },
    rest90: { mode: 'countdown', seconds: 90, label: '90-Sec Rest' }
  };

  mainEl.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      timer.configure(presets[btn.dataset.preset]);
      renderTimer();
    });
  });
}

function renderTimerInputs() {
  if (timer.mode === 'emom') {
    return `
      <div class="field"><label for="ti-interval">Every (sec)</label><input id="ti-interval" type="number" min="15" max="600" step="15" value="${timer.config.intervalSec}" /></div>
      <div class="field"><label for="ti-rounds">Rounds</label><input id="ti-rounds" type="number" min="1" max="60" value="${timer.config.rounds}" /></div>
    `;
  }
  if (timer.mode === 'intervals') {
    return `
      <div class="field"><label for="ti-work">Work (sec)</label><input id="ti-work" type="number" min="10" max="600" step="5" value="${timer.config.workSec}" /></div>
      <div class="field"><label for="ti-rest">Rest (sec)</label><input id="ti-rest" type="number" min="0" max="600" step="5" value="${timer.config.restSec}" /></div>
      <div class="field"><label for="ti-rounds">Rounds</label><input id="ti-rounds" type="number" min="1" max="40" value="${timer.config.rounds}" /></div>
    `;
  }
  const mins = Math.max(1, Math.round(timer.config.seconds / 60));
  return `
    <div class="field"><label for="ti-mins">Minutes</label><input id="ti-mins" type="number" min="1" max="90" value="${mins}" /></div>
    <div class="field"><label for="ti-secs">Seconds</label><input id="ti-secs" type="number" min="10" max="5400" step="10" value="${timer.config.seconds}" /></div>
  `;
}

function bindTimerInputListeners() {
  const apply = () => {
    const interval = document.getElementById('ti-interval');
    const rounds = document.getElementById('ti-rounds');
    const work = document.getElementById('ti-work');
    const rest = document.getElementById('ti-rest');
    const secs = document.getElementById('ti-secs');
    timer.configure({
      intervalSec: interval ? Number(interval.value) : undefined,
      rounds: rounds ? Number(rounds.value) : undefined,
      workSec: work ? Number(work.value) : undefined,
      restSec: rest ? Number(rest.value) : undefined,
      seconds: secs ? Number(secs.value) : undefined
    });
    timer.label = timer.getDefaultLabel();
    updateStandaloneTimerDOM(timer.getSnapshot());
  };

  document.getElementById('ti-mins')?.addEventListener('change', (e) => {
    const s = Math.max(10, Number(e.target.value) * 60);
    const secInput = document.getElementById('ti-secs');
    if (secInput) secInput.value = s;
    timer.configure({ seconds: s });
    timer.label = timer.getDefaultLabel();
    updateStandaloneTimerDOM(timer.getSnapshot());
  });

  ['ti-interval', 'ti-rounds', 'ti-work', 'ti-rest', 'ti-secs'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', apply);
  });
}

function updateStandaloneTimerDOM(snap) {
  const digitsEl = document.getElementById('timer-digits');
  if (!digitsEl) return;
  document.getElementById('timer-phase').textContent = snap.phaseText;
  document.getElementById('timer-phase').className = `timer-phase-label ${snap.phaseKind}`;
  digitsEl.textContent = snap.displayTime;
  document.getElementById('timer-sub').textContent = snap.subText;
  document.getElementById('timer-bar').style.width = `${snap.progressPct}%`;
  const btn = document.getElementById('btn-timer-toggle');
  if (btn) btn.textContent = snap.status === 'running' || snap.status === 'countdown' ? '⏸ Pause' : '▶ Start';
}

// =========================================================
// TAB 4: ME (PROFILE, HISTORY, LEVEL, EQUIPMENT & QUICK GUIDE)
// =========================================================
function renderMe() {
  const evalP = evaluatePhaseProgress(state.history, state.settings.phase, state.benchmarks);
  const todayISO = getLocalDateISO();
  const sorted = [...state.history].sort((a, b) => b.dateISO.localeCompare(a.dateISO));
  const greenRate = evalP.last5Count > 0 ? `${evalP.greenRecent}/${evalP.last5Count}` : '—';
  const envObj = ENVIRONMENTS[state.settings.environment] || ENVIRONMENTS.fitx_rig;

  mainEl.innerHTML = `
    <section class="stats-grid">
      <div class="stat-box"><div class="stat-value">${state.history.length}</div><div class="stat-label">Workouts Done</div></div>
      <div class="stat-box"><div class="stat-value" style="color:var(--cyan)">${escapeHTML(state.benchmarks.strictPullups || '4')}</div><div class="stat-label">Strict Pull-Ups</div></div>
      <div class="stat-box"><div class="stat-value" style="color:var(--green)">${evalP.percentComplete}%</div><div class="stat-label">Level ${state.settings.phase}</div></div>
      <div class="stat-box"><div class="stat-value" style="color:var(--amber)">${greenRate}</div><div class="stat-label">Good Back Days</div></div>
    </section>

    <section class="card" style="display:flex; flex-direction:column; gap:9px">
      <div class="plan-day" style="margin:0">
        <div style="min-width:0">
          <div class="plan-day-title">Level ${state.settings.phase}: ${escapeHTML(evalP.phaseObj.name.split(': ')[1] || evalP.phaseObj.name)}</div>
          <div class="plan-day-sub">${evalP.sessionsInPhase}/${evalP.targetSessions} workouts • ${escapeHTML(evalP.phaseObj.pullupGoal)}</div>
        </div>
        <button type="button" id="btn-me-phase" class="btn btn-secondary btn-sm">Change</button>
      </div>

      <div class="plan-day" style="margin:0">
        <div style="min-width:0">
          <div class="plan-day-title">Gym / Hotel: ${escapeHTML(envObj.shortName)}</div>
          <div class="plan-day-sub">${escapeHTML(envObj.name)}</div>
        </div>
        <button type="button" id="btn-me-env" class="btn btn-secondary btn-sm">Switch</button>
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <h3 style="font-size:15.5px">Workout History (${sorted.length})</h3>
        <button type="button" id="btn-log-past" class="btn btn-primary btn-sm">+ Log Past</button>
      </div>
      ${
        sorted.length === 0
          ? `<div class="small muted">No workouts logged yet. Tap <strong>+ Log Past</strong> (e.g. Back &amp; Pull on Monday) to see Smart Pick adapt automatically!</div>`
          : `<div class="day-list">
              ${sorted
                .slice(0, 15)
                .map((h) => {
                  const arch = ARCHETYPES[h.archetypeId];
                  const title = arch ? arch.shortTitle : 'Back-Safe Relief';
                  const backEmoji = h.backStatus === 'green' ? '🟢' : h.backStatus === 'yellow' ? '🟡' : '🔴';
                  return `
                    <div class="history-item">
                      <div class="history-top">
                        <div>
                          <div style="font-weight:800; font-size:13.5px">${escapeHTML(title)}</div>
                          <div class="small muted">${escapeHTML(formatFriendlyDate(h.dateISO, todayISO))} • Lv ${h.phase || 1}</div>
                        </div>
                        <div style="display:flex; align-items:center; gap:7px">
                          <span class="pill pill-neutral">${backEmoji}</span>
                          <button type="button" class="link-btn" style="color:var(--red)" data-del-log="${escapeHTML(h.id)}">✕</button>
                        </div>
                      </div>
                      ${h.score ? `<div class="small" style="color:var(--accent)">${escapeHTML(h.score)}</div>` : ''}
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </section>

    <section class="card">
      <div class="section-header"><h3 style="font-size:15.5px">Personal Bests</h3></div>
      <div class="timer-inputs" style="margin-top:0">
        <div class="field"><label for="bm-pullups">Max Pull-Ups</label><input id="bm-pullups" type="number" min="0" max="50" value="${escapeHTML(state.benchmarks.strictPullups)}" /></div>
        <div class="field"><label for="bm-squat">Squat Load</label><input id="bm-squat" type="text" value="${escapeHTML(state.benchmarks.gobletOrFrontSquatKg)}" placeholder="2x16kg" /></div>
        <div class="field"><label for="bm-row">2K Row</label><input id="bm-row" type="text" value="${escapeHTML(state.benchmarks.row2kTime)}" placeholder="7:45" /></div>
        <div class="field"><label for="bm-back">Back Hold (s)</label><input id="bm-back" type="number" min="0" max="300" value="${escapeHTML(state.benchmarks.sorensenHoldSec)}" placeholder="45" /></div>
      </div>
      <button type="button" id="btn-save-bm" class="btn btn-secondary btn-sm" style="margin-top:10px">💾 Save</button>
    </section>

    <section class="card" style="display:flex; flex-direction:column; gap:7px">
      <h3 style="font-size:15.5px; margin-bottom:2px">Quick Guide</h3>
      <details class="guide-details">
        <summary>🛡️ How this heals your lower back</summary>
        <ul class="guide-list">
          <li>Every session opens with spine-safe core bracing and finishes with rig hangs + hip openers.</li>
          <li>Use FitX’s <strong>45° back extension bench</strong> for flat neutral holds first (no arching), then add reps &amp; plates.</li>
          <li>Tap <strong>🟡 Tight</strong> or <strong>🔴 Hurts</strong> on Train and the session adapts instantly.</li>
        </ul>
      </details>
      <details class="guide-details">
        <summary>🧗 Pull-Ups (3–5 → 15+) &amp; Squats</summary>
        <ul class="guide-list">
          <li><strong>Pull-Ups:</strong> Level 1 builds clean sets of 2–3 reps + ring rows + bands. Level 4 adds FitX’s dip belt.</li>
          <li><strong>Squats:</strong> Front-loaded squats (Goblet → Double KB Front Squat) protect your back while building strong legs.</li>
        </ul>
      </details>
      <details class="guide-details">
        <summary>🏃 Running, Swimming &amp; Hotel Travel</summary>
        <ul class="guide-list">
          <li>Concept2 Rowing + Air Bike Zone 2 + strict pulling + split squats directly transfer to running &amp; swimming.</li>
          <li>Pack 2 resistance bands and switch top-right to <strong>Hotel Gym</strong> or <strong>Hotel Room</strong>.</li>
        </ul>
      </details>
    </section>

    <section class="card">
      <div class="btn-row">
        <button type="button" id="btn-export" class="btn btn-secondary btn-sm" style="flex:1">⬇ Export Backup</button>
        <label class="btn btn-ghost btn-sm" style="flex:1; cursor:pointer">
          ⬆ Import Backup
          <input id="input-import" type="file" accept="application/json" style="display:none" />
        </label>
      </div>
    </section>
  `;

  document.getElementById('btn-me-phase')?.addEventListener('click', () => openPhaseModal());
  document.getElementById('btn-me-env')?.addEventListener('click', () => openEnvironmentModal());
  document.getElementById('btn-log-past')?.addEventListener('click', () => openPastLogModal());

  document.getElementById('btn-save-bm')?.addEventListener('click', () => {
    state.benchmarks = {
      ...state.benchmarks,
      strictPullups: document.getElementById('bm-pullups').value,
      gobletOrFrontSquatKg: document.getElementById('bm-squat').value.trim(),
      row2kTime: document.getElementById('bm-row').value.trim(),
      sorensenHoldSec: document.getElementById('bm-back').value
    };
    saveState(state);
    showToast('Saved!');
    renderMe();
  });

  mainEl.querySelectorAll('[data-del-log]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.history = state.history.filter((h) => h.id !== btn.dataset.delLog);
      saveState(state);
      showToast('Workout removed');
      renderMe();
    });
  });

  document.getElementById('btn-export')?.addEventListener('click', () => {
    const blob = new Blob([exportStateJSON(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitx-forge-backup-${getLocalDateISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded');
  });

  document.getElementById('input-import')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      state = importStateJSON(await file.text());
      saveState(state);
      showToast('Backup restored!');
      render();
    } catch {
      showToast('Invalid backup file');
    }
  });
}

// =========================================================
// MODALS
// =========================================================
function openPhaseModal() {
  openModal(`
    <div class="modal-header">
      <h3>Choose Level (1–4)</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    ${PHASES.map(
      (p) => `
      <button type="button" class="option-card ${state.settings.phase === p.id ? 'selected' : ''}" data-sel-phase="${p.id}">
        <div class="option-card-title">
          <span>Level ${p.id}: ${escapeHTML(p.name.split(': ')[1] || p.name)}</span>
          <span class="pill pill-neutral">${escapeHTML(p.weeks)}</span>
        </div>
        <div class="option-card-desc">${escapeHTML(p.summary)}</div>
      </button>
    `
    ).join('')}
  `);

  document.getElementById('m-close').addEventListener('click', closeModal);
  modalContent.querySelectorAll('[data-sel-phase]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.phase = Number(btn.dataset.selPhase);
      saveState(state);
      closeModal();
      render();
      showToast(`Level ${state.settings.phase} selected`);
    });
  });
}

function openEnvironmentModal() {
  openModal(`
    <div class="modal-header">
      <h3>Where Are You Training?</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    ${Object.values(ENVIRONMENTS)
      .map(
        (env) => `
      <button type="button" class="option-card ${state.settings.environment === env.id ? 'selected' : ''}" data-sel-env="${env.id}">
        <div class="option-card-title">
          <span>${escapeHTML(env.name)}</span>
          ${state.settings.environment === env.id ? '<span class="pill pill-accent">Active</span>' : ''}
        </div>
        <div class="option-card-desc">${escapeHTML(env.desc)}</div>
      </button>
    `
      )
      .join('')}
  `);

  document.getElementById('m-close').addEventListener('click', closeModal);
  modalContent.querySelectorAll('[data-sel-env]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.environment = btn.dataset.selEnv;
      saveState(state);
      closeModal();
      render();
      showToast(`Switched to ${ENVIRONMENTS[btn.dataset.selEnv].shortName}`);
    });
  });
}

function openSwapModal(item, onAfterSwap = null) {
  const options = [...new Set([item.originalExId, ...item.quickSwapIds])]
    .map((id) => EXERCISES[id])
    .filter(Boolean);

  openModal(`
    <div class="modal-header">
      <h3>Swap Exercise</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="small muted">Machine busy or want another option? Pick one:</div>
    ${options
      .map((ex) => {
        const isCurrent = ex.id === item.exId;
        return `
          <button type="button" class="option-card ${isCurrent ? 'selected' : ''}" data-do-swap="${ex.id}">
            <div class="option-card-title">
              <span>${escapeHTML(ex.name)}</span>
              ${ex.id === item.originalExId ? '<span class="pill pill-neutral">Default</span>' : ''}
            </div>
            <div class="option-card-desc">${escapeHTML(ex.equipment)}</div>
          </button>
        `;
      })
      .join('')}
  `);

  document.getElementById('m-close').addEventListener('click', closeModal);
  modalContent.querySelectorAll('[data-do-swap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.doSwap;
      if (targetId === item.originalExId) delete state.todayProgress.manualSwaps[item.slotKey];
      else state.todayProgress.manualSwaps[item.slotKey] = targetId;
      saveState(state);
      closeModal();
      showToast(`Swapped to ${EXERCISES[targetId].name}`);
      if (onAfterSwap) onAfterSwap();
      else render();
    });
  });
}

function openDatePreviewModal() {
  const today = new Date();
  const quickDates = [
    { label: 'Today', offset: 0 },
    { label: '+1 Day', offset: 1 },
    { label: '+2 Days', offset: 2 },
    { label: '+7 Days', offset: 7 }
  ].map((q) => {
    const d = new Date(today);
    d.setDate(d.getDate() + q.offset);
    return { ...q, iso: getLocalDateISO(d) };
  });

  openModal(`
    <div class="modal-header">
      <h3>Preview Another Day</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="btn-row">
      ${quickDates.map((q) => `<button type="button" class="btn btn-secondary btn-sm" data-qdate="${q.iso}">${q.label}</button>`).join('')}
    </div>
    <div class="field">
      <label for="pick-date-input">Specific Date</label>
      <input id="pick-date-input" type="date" value="${escapeHTML(planningDateISO)}" />
    </div>
    <button type="button" id="btn-apply-date" class="btn btn-primary btn-full">Preview</button>
  `);

  document.getElementById('m-close').addEventListener('click', closeModal);
  modalContent.querySelectorAll('[data-qdate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      planningDateISO = btn.dataset.qdate;
      manualArchetypeId = null;
      closeModal();
      render();
    });
  });
  document.getElementById('btn-apply-date').addEventListener('click', () => {
    const val = document.getElementById('pick-date-input').value;
    if (val) {
      planningDateISO = val;
      manualArchetypeId = null;
      closeModal();
      render();
    }
  });
}

function openLogModal(workout) {
  openModal(`
    <div class="modal-header">
      <h3>Workout Complete! 🎉</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div style="font-weight:800; color:var(--accent)">Level ${workout.phaseInfo.id} • ${escapeHTML(workout.title)}</div>

    <div class="timer-inputs" style="margin-top:0">
      <div class="field"><label for="log-date">Date</label><input id="log-date" type="date" value="${escapeHTML(planningDateISO)}" /></div>
      <div class="field">
        <label for="log-back">How Did Your Back Feel?</label>
        <select id="log-back">
          <option value="green" ${state.settings.backStatus === 'green' ? 'selected' : ''}>🟢 Good</option>
          <option value="yellow" ${state.settings.backStatus === 'yellow' ? 'selected' : ''}>🟡 Tight</option>
          <option value="red" ${state.settings.backStatus === 'red' ? 'selected' : ''}>🔴 Hurt</option>
        </select>
      </div>
    </div>

    <div class="field">
      <label for="log-score">Weights / Score (Optional)</label>
      <input id="log-score" type="text" placeholder="e.g. 16kg KB, 8x2 pull-ups, 5 rounds" />
    </div>

    <button type="button" id="btn-submit-log" class="btn btn-primary btn-full">💾 Save &amp; Update Muscle Recovery</button>
  `);

  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('btn-submit-log').addEventListener('click', () => {
    const dateISO = document.getElementById('log-date').value || planningDateISO;
    state.history.unshift({
      id: `w-${Date.now()}`,
      timestamp: Date.now(),
      dateISO,
      archetypeId: workout.archetypeId,
      phase: state.settings.phase,
      environment: state.settings.environment,
      durationMin: state.settings.durationMin,
      rpe: 7,
      backStatus: document.getElementById('log-back').value,
      score: document.getElementById('log-score').value.trim(),
      notes: ''
    });
    manualArchetypeId = null;
    state.settings.focus = 'auto';
    saveState(state);
    closeModal();
    showToast('Saved! Muscle recovery updated.');
    render();
  });
}

function openPastLogModal() {
  const d = new Date();
  d.setDate(d.getDate() - 2);
  const defaultISO = getLocalDateISO(d);

  openModal(`
    <div class="modal-header">
      <h3>Log a Past Workout</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="small muted">Log what you trained earlier this week so Smart Pick rests those muscles next time.</div>

    <div class="field">
      <label for="past-arch">What Did You Train?</label>
      <select id="past-arch">
        ${ARCHETYPE_ORDER.map(
          (id) => `<option value="${id}">${escapeHTML(ARCHETYPES[id].shortTitle)} — ${escapeHTML(ARCHETYPES[id].title)}</option>`
        ).join('')}
      </select>
    </div>

    <div class="timer-inputs" style="margin-top:0">
      <div class="field"><label for="past-date">Date</label><input id="past-date" type="date" value="${defaultISO}" /></div>
      <div class="field">
        <label for="past-back">Back Feel</label>
        <select id="past-back">
          <option value="green">🟢 Good</option>
          <option value="yellow">🟡 Tight</option>
          <option value="red">🔴 Hurt</option>
        </select>
      </div>
    </div>

    <button type="button" id="btn-save-past" class="btn btn-primary btn-full">Save Past Workout</button>
  `);

  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('btn-save-past').addEventListener('click', () => {
    state.history.unshift({
      id: `w-${Date.now()}`,
      timestamp: Date.now(),
      dateISO: document.getElementById('past-date').value || defaultISO,
      archetypeId: document.getElementById('past-arch').value,
      phase: state.settings.phase,
      environment: state.settings.environment,
      durationMin: state.settings.durationMin,
      rpe: 7,
      backStatus: document.getElementById('past-back').value,
      score: '',
      notes: ''
    });
    manualArchetypeId = null;
    state.settings.focus = 'auto';
    saveState(state);
    closeModal();
    activeTab = 'train';
    showToast('Logged! Check how Smart Pick adapted.');
    render();
  });
}

// =========================================================
// SERVICE WORKER REGISTRATION & INITIAL BOOT
// =========================================================
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (swReloaded || liveSessionActive) return;
    swReloaded = true;
    window.location.reload();
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
}

render();
