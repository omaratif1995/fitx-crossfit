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
  exportStateJSON,
  getLocalDateISO,
  importStateJSON,
  loadState,
  saveState
} from '../engine/storage.js';
import { WorkoutTimer } from '../engine/timer.js';
import { getExerciseMeta, renderExerciseAnimation } from './animations.js';

// =========================================================
// APPLICATION STATE
// =========================================================
let state = loadState();
let activeTab = 'train';       // 'train' | 'plans' | 'timer' | 'me'
let planningDateISO = getLocalDateISO();
let manualArchetypeId = null;

// Guided Workout Player state
let playerActive = false;
let playerBlockIdx = 0;        // 0..3
let playerExIdx = 0;           // 0..items.length-1
let showScaleTips = false;
let showFullPreview = false;
let selectedStaticPreview = state.settings.staticDays || 3;

const mainEl = document.getElementById('main-content');
const phasePillEl = document.getElementById('btn-phase-pill');
const envPillEl = document.getElementById('btn-env-pill');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalContent = document.getElementById('modal-content');
const toastEl = document.getElementById('toast');

let toastTimer = null;

// Built-in CrossFit Gym Timer (powers BOTH inline player timer & standalone Timer tab)
const timer = new WorkoutTimer({
  onTick: (snap) => updateTimerDOM(snap),
  onFinish: (snap) => {
    showToast(`⏱️ ${snap.label} done! Great work.`);
    updateTimerDOM(snap);
  },
  onStateChange: (snap) => updateTimerDOM(snap)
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
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2800);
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
  phasePillEl.textContent = `Level ${state.settings.phase}`;
  envPillEl.textContent = envObj.shortName;

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === activeTab);
  });
}

phasePillEl.addEventListener('click', () => openPhaseModal());
envPillEl.addEventListener('click', () => openEnvironmentModal());

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    if (activeTab !== 'train') playerActive = false;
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

function startGuidedWorkout(workout, startBlockIdx = 0) {
  playerActive = true;
  playerBlockIdx = startBlockIdx;
  playerExIdx = 0;
  showScaleTips = false;
  const block = workout.blocks[playerBlockIdx];
  if (block?.timer) {
    timer.configure(block.timer);
  }
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =========================================================
// MAIN RENDER DISPATCHER
// =========================================================
function render() {
  updateTopBar();
  if (activeTab === 'train') {
    if (playerActive) renderGuidedPlayer();
    else renderTrainHome();
  } else if (activeTab === 'plans') {
    renderPlans();
  } else if (activeTab === 'timer') {
    renderTimer();
  } else if (activeTab === 'me') {
    renderMe();
  }
}

// =========================================================
// TAB 1A: CALM, SIMPLE TRAIN HOME SCREEN
// =========================================================
function renderTrainHome() {
  const todayISO = getLocalDateISO();
  const isCustomDate = planningDateISO !== todayISO;
  const { rec, workout } = getCurrentRecommendationAndWorkout();

  // Pick 3 signature exercises from Blocks B & C for visual preview thumbnails
  const previewItems = [
    ...(workout.blocks[1]?.items || []),
    ...(workout.blocks[2]?.items || []),
    ...(workout.blocks[0]?.items || [])
  ].slice(0, 3);

  const simpleStepLabels = ['Warm-Up', 'Strength', 'Conditioning', 'Stretch'];

  mainEl.innerHTML = `
    <!-- 1. Simple 3-Question Check-In -->
    <section class="card">
      <div class="setup-row two-col">
        <div>
          <div class="field-label">
            <span>How does your lower back feel?</span>
          </div>
          <div class="segmented" role="group" aria-label="Lower back check-in">
            <button type="button" data-back="green" class="${state.settings.backStatus === 'green' ? 'active-green' : ''}">🟢 Good</button>
            <button type="button" data-back="yellow" class="${state.settings.backStatus === 'yellow' ? 'active-amber' : ''}">🟡 Tight</button>
            <button type="button" data-back="red" class="${state.settings.backStatus === 'red' ? 'active-red' : ''}">🔴 Hurts</button>
          </div>
        </div>

        <div>
          <div class="field-label">
            <span>How long today?</span>
            <button class="link-btn" id="btn-change-date" type="button" style="padding:0; font-size:11.5px">
              ${isCustomDate ? `📅 ${escapeHTML(planningDateISO)} (Reset)` : '🗓️ Test another day'}
            </button>
          </div>
          <div class="segmented" role="group" aria-label="Workout length">
            ${[30, 45, 60]
              .map(
                (m) => `<button type="button" data-dur="${m}" class="${state.settings.durationMin === m ? 'active' : ''}">${m} min</button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div style="margin-top:14px">
        <div class="field-label">
          <span>What do you want to train?</span>
          ${manualArchetypeId ? `<button class="link-btn" id="btn-reset-auto" type="button" style="padding:0">↩ Back to Smart Pick</button>` : `<span class="small muted">Smart Pick avoids tired muscles</span>`}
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

      <!-- Visual Muscle Recovery Strip -->
      <div style="margin-top:14px">
        <div class="field-label">
          <span>Body Recovery Status</span>
          <span class="small muted">Tap any fresh area to switch</span>
        </div>
        <div class="recovery-grid">
          ${MUSCLE_GROUPS.map((g) => {
            const st = rec.muscleRecovery[g.id];
            const dot = st.status === 'fresh' ? '🟢' : st.status === 'recent' ? '🟡' : '🔴';
            return `
              <button type="button" class="rec-pill" data-focus="${g.id}" title="Switch focus to ${escapeHTML(g.label)}">
                <span class="rec-pill-name">${escapeHTML(g.label)}</span>
                <span class="rec-pill-state ${st.status}">${dot} ${escapeHTML(st.badge)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <!-- 2. Today's Recommended Workout Card -->
    <section class="card card-hero">
      <div class="hero-top">
        <span class="pill pill-accent">${escapeHTML(rec.headline)}</span>
        <span class="pill pill-cyan">${escapeHTML(workout.envInfo.shortName)}</span>
        <span class="pill pill-neutral">${workout.totalMinutes} min</span>
      </div>

      <h1 class="hero-title">${escapeHTML(workout.title)}</h1>
      <div class="hero-why">${escapeHTML(rec.reason)}</div>

      ${rec.warning ? `<div class="callout-warn">⚠️ ${escapeHTML(rec.warning)}</div>` : ''}
      ${
        state.settings.backStatus === 'yellow'
          ? `<div class="callout-warn">🟡 <strong>Tight Back Mode:</strong> Heavy hinges &amp; jumps are automatically swapped to spine-safe moves today.</div>`
          : ''
      }

      <!-- Animated Visual Preview of Today's Key Moves -->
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

      <!-- 4-Step Overview (Tap any step to jump straight there) -->
      <div class="journey-grid">
        ${workout.blocks
          .map(
            (b, idx) => `
          <button type="button" class="journey-step" data-start-step="${idx}">
            <span class="journey-step-num">Step ${idx + 1}</span>
            <span class="journey-step-name">${escapeHTML(simpleStepLabels[idx] || b.title)}</span>
            <span class="journey-step-time">${b.minutes} min • ${b.items.length} moves</span>
          </button>
        `
          )
          .join('')}
      </div>

      <!-- Single Clear Primary CTA -->
      <button type="button" id="btn-start-guided" class="btn btn-primary btn-full">
        ▶ Start Guided Workout (${workout.totalMinutes} min)
      </button>

      <div class="btn-row" style="margin-top:10px">
        <button type="button" id="btn-toggle-list" class="btn btn-ghost btn-sm" style="flex:1">
          ${showFullPreview ? '▲ Hide Full List' : '👀 Preview All Exercises'}
        </button>
        <button type="button" id="btn-quick-log" class="btn btn-ghost btn-sm" style="flex:1">
          ✅ Quick Log Done
        </button>
      </div>
    </section>

    <!-- Optional Expanded Full Exercise List (with animated thumbnails) -->
    ${showFullPreview ? renderFullPreviewList(workout, simpleStepLabels) : ''}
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
    startGuidedWorkout(workout, 0);
  });

  mainEl.querySelectorAll('[data-start-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startGuidedWorkout(workout, Number(btn.dataset.startStep));
    });
  });

  document.getElementById('btn-toggle-list')?.addEventListener('click', () => {
    showFullPreview = !showFullPreview;
    render();
  });

  document.getElementById('btn-quick-log')?.addEventListener('click', () => {
    openLogModal(workout);
  });

  mainEl.querySelectorAll('[data-swap-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slotKey = btn.dataset.swapSlot;
      const item = workout.blocks.flatMap((b) => b.items).find((i) => i.slotKey === slotKey);
      if (item) openSwapModal(item);
    });
  });
}

function renderFullPreviewList(workout, simpleStepLabels) {
  return workout.blocks
    .map(
      (b, idx) => `
    <section class="list-block">
      <div class="section-header" style="margin-bottom:2px">
        <div>
          <span class="pill pill-cyan">Step ${idx + 1} • ${escapeHTML(simpleStepLabels[idx] || b.title)}</span>
          <span class="small muted" style="margin-left:6px">${b.minutes} min</span>
        </div>
        <button type="button" class="link-btn" data-start-step="${idx}">Start Step →</button>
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
              ${item.swapBadge ? ` • <span style="color:var(--amber)">${escapeHTML(item.swapBadge)}</span>` : ''}
              ${item.quickSwapIds.length ? ` • <button type="button" class="link-btn" style="padding:0; font-size:11.5px; color:var(--amber)" data-swap-slot="${escapeHTML(item.slotKey)}">Swap</button>` : ''}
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
// TAB 1B: GUIDED STEP-BY-STEP WORKOUT PLAYER
// =========================================================
function renderGuidedPlayer() {
  const { workout } = getCurrentRecommendationAndWorkout();
  const block = workout.blocks[playerBlockIdx] || workout.blocks[0];
  if (playerExIdx >= block.items.length) playerExIdx = 0;
  const item = block.items[playerExIdx];
  const meta = getExerciseMeta(item.exId);
  const snap = timer.getSnapshot();

  const simpleStepLabels = ['Warm-Up', 'Strength', 'Conditioning', 'Stretch'];
  const isLastBlock = playerBlockIdx === workout.blocks.length - 1;
  const nextLabel = isLastBlock
    ? '✅ Finish & Save Workout'
    : `Next: ${simpleStepLabels[playerBlockIdx + 1] || 'Step ' + (playerBlockIdx + 2)} →`;

  mainEl.innerHTML = `
    <!-- Top Progress Bar -->
    <section class="card" style="padding:13px 15px">
      <div class="player-header" style="margin-bottom:10px">
        <button type="button" id="btn-exit-player" class="btn btn-ghost btn-sm">← Overview</button>
        <div style="text-align:right">
          <div style="font-size:13px; font-weight:800">Step ${playerBlockIdx + 1} of ${workout.blocks.length} • ${escapeHTML(simpleStepLabels[playerBlockIdx] || block.title)}</div>
          <div class="small muted">${escapeHTML(block.title)} (${block.minutes} min)</div>
        </div>
      </div>

      <div class="step-dots">
        ${workout.blocks
          .map(
            (_, idx) => `<div class="step-dot ${idx < playerBlockIdx ? 'done' : idx === playerBlockIdx ? 'active' : ''}"></div>`
          )
          .join('')}
      </div>
    </section>

    <!-- Inline Block Format + Live Built-In Timer -->
    <section class="card" style="padding:14px 15px">
      <div style="font-size:13.5px; font-weight:750; margin-bottom:8px">${escapeHTML(block.format)}</div>
      ${block.durationNote ? `<div class="small" style="color:var(--amber); margin-bottom:8px">💡 ${escapeHTML(block.durationNote)}</div>` : ''}

      <div class="inline-timer-bar">
        <div>
          <div id="inline-timer-phase" class="small" style="color:var(--cyan); font-weight:800; text-transform:uppercase">${escapeHTML(snap.phaseText)}</div>
          <div id="inline-timer-digits" class="inline-timer-clock">${escapeHTML(snap.displayTime)}</div>
        </div>
        <div class="btn-row">
          <button type="button" id="btn-inline-toggle" class="btn btn-primary btn-sm">
            ${snap.status === 'running' || snap.status === 'countdown' ? '⏸ Pause' : '▶ Start'}
          </button>
          <button type="button" id="btn-inline-reset" class="btn btn-secondary btn-sm">↺</button>
        </div>
      </div>
    </section>

    <!-- Exercise Visual Demo + Simple 3-Step Guide -->
    <section class="card">
      ${
        block.items.length > 1
          ? `
        <div class="ex-tabs" style="margin-bottom:12px">
          ${block.items
            .map(
              (ex, i) => `
            <button type="button" class="ex-tab-btn ${i === playerExIdx ? 'active' : ''}" data-pick-ex="${i}">
              ${i + 1}. ${escapeHTML(ex.name.split('(')[0].trim())}
            </button>
          `
            )
            .join('')}
        </div>
      `
          : ''
      }

      <!-- Animated Movement Demonstration -->
      ${renderExerciseAnimation(item.exId, false)}

      <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:12px">
        <span class="pill pill-cyan">${escapeHTML(item.equipment)}</span>
        <span class="pill pill-green">${escapeHTML(meta.muscles)}</span>
        ${item.swapBadge ? `<span class="pill pill-amber">${escapeHTML(item.swapBadge)}</span>` : ''}
      </div>

      <h2 class="player-ex-title">${escapeHTML(item.name)}</h2>
      <div class="player-rx">${escapeHTML(item.rx)}</div>

      <ol class="step-list">
        ${meta.steps.map((s) => `<li>${escapeHTML(s)}</li>`).join('')}
      </ol>

      <div class="btn-row" style="margin-top:14px">
        ${
          block.items.length > 1
            ? `<button type="button" id="btn-next-ex" class="btn btn-secondary btn-sm">Next Move (${playerExIdx + 1}/${block.items.length}) →</button>`
            : ''
        }
        <button type="button" id="btn-toggle-scale" class="btn btn-ghost btn-sm">
          ${showScaleTips ? '▲ Hide Options' : '💡 Easier / Harder'}
        </button>
        ${
          item.quickSwapIds.length
            ? `<button type="button" id="btn-player-swap" class="btn btn-ghost btn-sm" style="color:var(--amber)">🔄 Swap</button>`
            : ''
        }
      </div>

      ${
        showScaleTips
          ? `
        <div class="card-subtle" style="margin-top:12px; display:flex; flex-direction:column; gap:6px; font-size:13px">
          <div><strong style="color:var(--green)">Make it easier:</strong> ${escapeHTML(item.scale)}</div>
          <div><strong style="color:var(--accent)">Make it harder:</strong> ${escapeHTML(item.rxPlus)}</div>
          <div><strong style="color:var(--cyan)">Coach note:</strong> ${escapeHTML(item.cue)}</div>
        </div>
      `
          : ''
      }
    </section>

    <!-- Bottom Step Navigation -->
    <div class="player-footer">
      <button type="button" id="btn-prev-step" class="btn btn-secondary">
        ${playerBlockIdx === 0 ? '← Exit' : '← Back'}
      </button>
      <button type="button" id="btn-next-step" class="btn btn-primary">
        ${escapeHTML(nextLabel)}
      </button>
    </div>
  `;

  document.getElementById('btn-exit-player')?.addEventListener('click', () => {
    timer.pause();
    playerActive = false;
    render();
  });

  document.getElementById('btn-inline-toggle')?.addEventListener('click', () => {
    if (timer.status === 'running' || timer.status === 'countdown') timer.pause();
    else timer.start();
    updateTimerDOM(timer.getSnapshot());
  });

  document.getElementById('btn-inline-reset')?.addEventListener('click', () => {
    timer.stop(true);
  });

  mainEl.querySelectorAll('[data-pick-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playerExIdx = Number(btn.dataset.pickEx);
      showScaleTips = false;
      renderGuidedPlayer();
    });
  });

  document.getElementById('btn-next-ex')?.addEventListener('click', () => {
    playerExIdx = (playerExIdx + 1) % block.items.length;
    showScaleTips = false;
    renderGuidedPlayer();
  });

  document.getElementById('btn-toggle-scale')?.addEventListener('click', () => {
    showScaleTips = !showScaleTips;
    renderGuidedPlayer();
  });

  document.getElementById('btn-player-swap')?.addEventListener('click', () => {
    openSwapModal(item);
  });

  document.getElementById('btn-prev-step')?.addEventListener('click', () => {
    timer.stop(false);
    if (playerBlockIdx === 0) {
      playerActive = false;
      render();
    } else {
      playerBlockIdx--;
      playerExIdx = 0;
      showScaleTips = false;
      if (workout.blocks[playerBlockIdx]?.timer) timer.configure(workout.blocks[playerBlockIdx].timer);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  document.getElementById('btn-next-step')?.addEventListener('click', () => {
    timer.stop(false);
    if (isLastBlock) {
      openLogModal(workout);
    } else {
      playerBlockIdx++;
      playerExIdx = 0;
      showScaleTips = false;
      if (workout.blocks[playerBlockIdx]?.timer) timer.configure(workout.blocks[playerBlockIdx].timer);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
          📅 Fixed Weekly (${state.settings.staticDays}x)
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
          <h2 style="font-size:18px">Weekly Schedule Templates</h2>
          <div class="small muted">Pick how many days per week you want to train</div>
        </div>
      </div>

      <div class="segmented" style="margin-bottom:12px">
        ${[2, 3, 4, 5, 6]
          .map(
            (n) => `<button type="button" data-plan-days="${n}" class="${selectedStaticPreview === n ? 'active-accent' : ''}">${n}x</button>`
          )
          .join('')}
      </div>

      <div class="card-subtle" style="margin-bottom:12px">
        <div style="font-weight:800; font-size:14.5px; margin-bottom:4px">${escapeHTML(plan.name)}</div>
        <div class="small muted" style="margin-bottom:10px">${escapeHTML(plan.bestFor)}</div>
        <button type="button" id="btn-activate-static" class="btn btn-primary btn-sm">
          ${state.settings.mode === 'static' && state.settings.staticDays === selectedStaticPreview ? '✓ Using This Fixed Schedule' : `Follow This ${plan.daysPerWeek}-Day Plan`}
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
    showToast(`Now following ${selectedStaticPreview}-Day Weekly Plan`);
    renderPlans();
  });

  mainEl.querySelectorAll('[data-load-arch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      manualArchetypeId = btn.dataset.loadArch;
      activeTab = 'train';
      playerActive = false;
      updateTopBar();
      render();
      showToast(`Opened ${ARCHETYPES[manualArchetypeId].shortTitle}`);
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
        <button id="btn-timer-toggle" class="btn btn-primary" style="min-width:140px" type="button">
          ${snap.status === 'running' || snap.status === 'countdown' ? '⏸ Pause' : '▶ Start'}
        </button>
        <button id="btn-timer-reset" class="btn btn-secondary" type="button">↺ Reset</button>
        <button id="btn-timer-sound" class="btn btn-ghost" type="button">
          ${state.settings.soundEnabled ? '🔊 Sound On' : '🔇 Muted'}
        </button>
      </div>
    </section>

    <section class="card">
      <div class="field-label"><span>Timer Style</span><span class="small muted">${escapeHTML(snap.label)}</span></div>
      <div class="segmented">
        ${[
          ['emom', 'EMOM'],
          ['amrap', 'AMRAP'],
          ['fortime', 'For Time'],
          ['intervals', 'Intervals'],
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
    updateTimerDOM(timer.getSnapshot());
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
    updateTimerDOM(timer.getSnapshot());
  };

  document.getElementById('ti-mins')?.addEventListener('change', (e) => {
    const s = Math.max(10, Number(e.target.value) * 60);
    const secInput = document.getElementById('ti-secs');
    if (secInput) secInput.value = s;
    timer.configure({ seconds: s });
    timer.label = timer.getDefaultLabel();
    updateTimerDOM(timer.getSnapshot());
  });

  ['ti-interval', 'ti-rounds', 'ti-work', 'ti-rest', 'ti-secs'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', apply);
  });
}

function updateTimerDOM(snap) {
  // Standalone Timer Tab elements
  const digitsEl = document.getElementById('timer-digits');
  if (digitsEl) {
    document.getElementById('timer-phase').textContent = snap.phaseText;
    document.getElementById('timer-phase').className = `timer-phase-label ${snap.phaseKind}`;
    digitsEl.textContent = snap.displayTime;
    document.getElementById('timer-sub').textContent = snap.subText;
    document.getElementById('timer-bar').style.width = `${snap.progressPct}%`;
    const btn = document.getElementById('btn-timer-toggle');
    if (btn) btn.textContent = snap.status === 'running' || snap.status === 'countdown' ? '⏸ Pause' : '▶ Start';
  }

  // Inline Guided Player Timer elements
  const inlineDigits = document.getElementById('inline-timer-digits');
  if (inlineDigits) {
    inlineDigits.textContent = snap.displayTime;
    document.getElementById('inline-timer-phase').textContent = snap.phaseText;
    const btn = document.getElementById('btn-inline-toggle');
    if (btn) btn.textContent = snap.status === 'running' || snap.status === 'countdown' ? '⏸ Pause' : '▶ Start';
  }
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
    <section class="stats-grid four-col">
      <div class="stat-box">
        <div class="stat-value">${state.history.length}</div>
        <div class="stat-label">Workouts Done</div>
      </div>
      <div class="stat-box">
        <div class="stat-value" style="color:var(--cyan)">${escapeHTML(state.benchmarks.strictPullups || '4')}</div>
        <div class="stat-label">Strict Pull-Ups</div>
      </div>
      <div class="stat-box">
        <div class="stat-value" style="color:var(--green)">${evalP.percentComplete}%</div>
        <div class="stat-label">Level ${state.settings.phase}</div>
      </div>
      <div class="stat-box">
        <div class="stat-value" style="color:var(--amber)">${greenRate}</div>
        <div class="stat-label">Good Back Days</div>
      </div>
    </section>

    <!-- Level & Equipment Quick Settings -->
    <section class="card" style="display:flex; flex-direction:column; gap:10px">
      <div class="plan-day" style="margin:0">
        <div>
          <div class="plan-day-title">Current Level: ${escapeHTML(evalP.phaseObj.name)}</div>
          <div class="plan-day-sub">${evalP.sessionsInPhase} / ${evalP.targetSessions} workouts • ${escapeHTML(evalP.phaseObj.pullupGoal)}</div>
        </div>
        <button type="button" id="btn-me-phase" class="btn btn-secondary btn-sm">Change</button>
      </div>

      <div class="plan-day" style="margin:0">
        <div>
          <div class="plan-day-title">Gym / Hotel Setup: ${escapeHTML(envObj.shortName)}</div>
          <div class="plan-day-sub">${escapeHTML(envObj.name)}</div>
        </div>
        <button type="button" id="btn-me-env" class="btn btn-secondary btn-sm">Switch</button>
      </div>
    </section>

    <!-- Recent Workouts & Past Session Logger -->
    <section class="card">
      <div class="section-header">
        <h3 style="font-size:16px">Workout History (${sorted.length})</h3>
        <button type="button" id="btn-log-past" class="btn btn-primary btn-sm">+ Log Past Workout</button>
      </div>
      ${
        sorted.length === 0
          ? `<div class="small muted">No workouts logged yet. Tap <strong>+ Log Past Workout</strong> (for example: log "Back & Pull" on Monday) to see Smart Pick adapt automatically!</div>`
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
                          <div style="font-weight:800; font-size:14px">${escapeHTML(title)}</div>
                          <div class="small muted">${escapeHTML(formatFriendlyDate(h.dateISO, todayISO))} • Level ${h.phase || 1}</div>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px">
                          <span class="pill pill-neutral">${backEmoji}</span>
                          <button type="button" class="link-btn" style="color:var(--red)" data-del-log="${escapeHTML(h.id)}" title="Delete">✕</button>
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

    <!-- Quick Benchmarks -->
    <section class="card">
      <div class="section-header">
        <h3 style="font-size:16px">Your Personal Bests</h3>
      </div>
      <div class="timer-inputs" style="margin-top:0">
        <div class="field"><label for="bm-pullups">Max Strict Pull-Ups</label><input id="bm-pullups" type="number" min="0" max="50" value="${escapeHTML(state.benchmarks.strictPullups)}" /></div>
        <div class="field"><label for="bm-squat">Squat Weight</label><input id="bm-squat" type="text" value="${escapeHTML(state.benchmarks.gobletOrFrontSquatKg)}" placeholder="e.g. 2x16kg" /></div>
        <div class="field"><label for="bm-row">2K Row Time</label><input id="bm-row" type="text" value="${escapeHTML(state.benchmarks.row2kTime)}" placeholder="e.g. 7:45" /></div>
        <div class="field"><label for="bm-back">Back Hold (sec)</label><input id="bm-back" type="number" min="0" max="300" value="${escapeHTML(state.benchmarks.sorensenHoldSec)}" placeholder="e.g. 45" /></div>
      </div>
      <button type="button" id="btn-save-bm" class="btn btn-secondary btn-sm" style="margin-top:12px">💾 Save Personal Bests</button>
    </section>

    <!-- Concise Collapsible Guide -->
    <section class="card" style="display:flex; flex-direction:column; gap:8px">
      <h3 style="font-size:16px; margin-bottom:2px">Quick Guide (FitX &amp; Back Care)</h3>

      <details class="guide-details">
        <summary>🛡️ How this heals your lower back</summary>
        <ul class="guide-list">
          <li>Every session opens with spine-safe core bracing (McGill Big 3 / Dead Bugs) and finishes with rig hangs + hip openers.</li>
          <li>Use FitX’s <strong>45° back extension bench</strong> for flat neutral holds first (never over-arching), then add reps &amp; plates.</li>
          <li>Tap <strong>🟡 Tight</strong> or <strong>🔴 Hurts</strong> anytime on Train and the workout instantly adapts.</li>
        </ul>
      </details>

      <details class="guide-details">
        <summary>🧗 Pull-Ups (3–5 → 15+) &amp; Squats Roadmap</summary>
        <ul class="guide-list">
          <li><strong>Pull-Ups:</strong> Level 1 uses crisp sets of 2–3 reps (never to ugly failure) + ring rows + your bands. Level 4 clips FitX’s dip belt around your waist.</li>
          <li><strong>Squats:</strong> Front-loaded squats (Goblet → Double KB Front Squat) protect your back while building strong legs for CrossFit &amp; running.</li>
        </ul>
      </details>

      <details class="guide-details">
        <summary>🏃 Running, Swimming &amp; Hotel Travel</summary>
        <ul class="guide-list">
          <li>Concept2 Rowing + Air Bike Zone 2 + strict pulling + split squats directly build running &amp; swimming stamina.</li>
          <li>Pack 2 resistance bands in your suitcase and tap <strong>FitX Rig → Hotel Gym / Hotel Room</strong> in the top-right corner!</li>
        </ul>
      </details>
    </section>

    <!-- Backup -->
    <section class="card">
      <div class="section-header" style="margin-bottom:6px">
        <h3 style="font-size:15px">Backup Data</h3>
      </div>
      <div class="btn-row">
        <button type="button" id="btn-export" class="btn btn-secondary btn-sm">⬇ Export Backup</button>
        <label class="btn btn-ghost btn-sm" style="cursor:pointer">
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
      <h3>Choose Difficulty Level</h3>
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

function openSwapModal(item) {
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
      render();
      showToast(`Swapped to ${EXERCISES[targetId].name}`);
    });
  });
}

function openDatePreviewModal() {
  const today = new Date();
  const quickDates = [
    { label: 'Today', offset: 0 },
    { label: 'Tomorrow (+1d)', offset: 1 },
    { label: '+2 Days', offset: 2 },
    { label: 'Next Week (+7d)', offset: 7 }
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
    <div class="small muted">See how Smart Pick adapts tomorrow, in 2 days, or next week:</div>
    <div class="btn-row">
      ${quickDates.map((q) => `<button type="button" class="btn btn-secondary btn-sm" data-qdate="${q.iso}">${q.label}</button>`).join('')}
    </div>
    <div class="field">
      <label for="pick-date-input">Specific Date</label>
      <input id="pick-date-input" type="date" value="${escapeHTML(planningDateISO)}" />
    </div>
    <button type="button" id="btn-apply-date" class="btn btn-primary btn-full">Preview This Date</button>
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
    <div style="font-weight:800; color:var(--accent)">${escapeHTML(workout.title)}</div>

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
    playerActive = false;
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
    <div class="small muted">Log what you did earlier this week so Smart Pick rests those muscles next time.</div>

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
    playerActive = false;
    showToast('Logged! Check how Smart Pick adapted.');
    render();
  });
}

// =========================================================
// SERVICE WORKER REGISTRATION & INITIAL BOOT
// =========================================================
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

render();
