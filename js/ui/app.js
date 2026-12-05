import { ENVIRONMENTS, EXERCISES } from '../data/exercises.js';
import {
  ARCHETYPES,
  ARCHETYPE_ORDER,
  PHASES,
  STATIC_PLANS
} from '../data/program.js';
import {
  evaluatePhaseProgress,
  formatFriendlyDate,
  parseISODate,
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

// =========================================================
// APPLICATION STATE
// =========================================================
let state = loadState();
let activeTab = 'today'; // 'today' | 'plans' | 'timer' | 'progress' | 'guide'
let planningDateISO = getLocalDateISO(); // Defaults to today; user can preview another date
let manualArchetypeId = null; // Optional one-session override
let expandedExercises = {};   // slotKey -> boolean
let selectedStaticPreview = state.settings.staticDays || 3;

const mainEl = document.getElementById('main-content');
const phasePillEl = document.getElementById('btn-phase-pill');
const envPillEl = document.getElementById('btn-env-pill');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalContent = document.getElementById('modal-content');
const toastEl = document.getElementById('toast');

let toastTimer = null;

// Built-in CrossFit Gym Timer instance
const timer = new WorkoutTimer({
  onTick: (snap) => updateTimerDOM(snap),
  onFinish: (snap) => {
    showToast(`⏱️ ${snap.label} finished! Awesome effort.`);
    updateTimerDOM(snap);
  },
  onStateChange: (snap) => {
    if (activeTab === 'timer') updateTimerDOM(snap);
  }
});
timer.soundEnabled = state.settings.soundEnabled !== false;

// Ensure todayProgress resets cleanly when date or archetype changes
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
  const phaseObj = PHASES.find((p) => p.id === state.settings.phase) || PHASES[0];
  const envObj = ENVIRONMENTS[state.settings.environment] || ENVIRONMENTS.fitx_rig;
  phasePillEl.textContent = phaseObj.shortName;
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
    updateTopBar();
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
});

// =========================================================
// MAIN RENDER DISPATCHER
// =========================================================
function render() {
  updateTopBar();
  if (activeTab === 'today') renderToday();
  else if (activeTab === 'plans') renderPlans();
  else if (activeTab === 'timer') renderTimer();
  else if (activeTab === 'progress') renderProgress();
  else if (activeTab === 'guide') renderGuide();
}

// =========================================================
// TAB 1: TODAY (DYNAMIC COACH & ACTIVE WORKOUT)
// =========================================================
function renderToday() {
  const todayISO = getLocalDateISO();
  const isCustomDate = planningDateISO !== todayISO;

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

  const completedCount = Object.values(state.todayProgress.completedBlocks).filter(Boolean).length;
  const totalBlocks = workout.blocks.length;

  const envBadgeClass = state.settings.environment === 'fitx_rig' ? 'pill-cyan' : 'pill-purple';

  mainEl.innerHTML = `
    <!-- Quick Controls Card: Mode, Lower-Back Check-In, Duration -->
    <section class="card">
      <div class="control-grid two-col">
        <div>
          <div class="section-header" style="margin-bottom:6px">
            <span class="section-title">Coaching Mode</span>
            <button class="link-btn" id="btn-change-date" type="button">
              ${isCustomDate ? `📅 ${escapeHTML(planningDateISO)} (Reset)` : '🗓️ Preview date'}
            </button>
          </div>
          <div class="segmented" role="group" aria-label="Coaching mode">
            <button type="button" data-mode="dynamic" class="${state.settings.mode === 'dynamic' ? 'active-accent' : ''}">
              ⚡ Dynamic
            </button>
            <button type="button" data-mode="static" class="${state.settings.mode === 'static' ? 'active-accent' : ''}">
              📅 Static (${state.settings.staticDays}x/wk)
            </button>
          </div>
        </div>

        <div>
          <div class="section-header" style="margin-bottom:6px">
            <span class="section-title">Session Length</span>
            <span class="small muted">${workout.totalMinutes} min built</span>
          </div>
          <div class="segmented" role="group" aria-label="Session duration">
            ${[30, 45, 60]
              .map(
                (m) => `
              <button type="button" data-dur="${m}" class="${state.settings.durationMin === m ? 'active' : ''}">
                ${m} min
              </button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div style="margin-top:12px">
        <div class="section-header" style="margin-bottom:6px">
          <span class="section-title">Lower-Back Daily Check-In</span>
          <span class="small muted">Auto-adjusts exercises</span>
        </div>
        <div class="segmented" role="group" aria-label="Lower back status">
          <button type="button" data-back="green" class="${state.settings.backStatus === 'green' ? 'active-green' : ''}">
            🟢 Good
          </button>
          <button type="button" data-back="yellow" class="${state.settings.backStatus === 'yellow' ? 'active-amber' : ''}">
            🟡 Tight / Stiff
          </button>
          <button type="button" data-back="red" class="${state.settings.backStatus === 'red' ? 'active-red' : ''}">
            🔴 Pain / Flare
          </button>
        </div>
      </div>
    </section>

    <!-- Dynamic Coach Hero Recommendation -->
    <section class="card card-hero">
      <div class="hero-kicker">
        <span class="pill pill-accent">${escapeHTML(rec.headline)}</span>
        <span class="pill ${envBadgeClass}">${escapeHTML(workout.envInfo.shortName)}</span>
        <span class="pill pill-neutral">${workout.totalMinutes} min</span>
      </div>
      <h1 class="hero-title">${escapeHTML(workout.code)}: ${escapeHTML(workout.title)}</h1>
      <p class="hero-desc">${escapeHTML(workout.athleticCarryover)}</p>

      <div class="coach-reason">
        <strong>Coach Logic:</strong> ${escapeHTML(rec.reason)}
      </div>

      ${rec.warning ? `<div class="coach-warning">⚠️ ${escapeHTML(rec.warning)}</div>` : ''}
      ${
        state.settings.backStatus === 'yellow'
          ? `<div class="coach-warning">🟡 <strong>Yellow Back Mode Active:</strong> High-shear hinges/jumps were automatically swapped to spine-friendly equivalents. Keep ribs braced and stop any move that twinges.</div>`
          : ''
      }
      ${
        state.settings.backStatus === 'red' && !rec.isRedRecovery
          ? `<div class="coach-danger">🔴 <strong>Red Back Status:</strong> You overrode the Recovery session. Keep load very light or switch back to Back-Safe Maintenance.</div>`
          : ''
      }

      <div class="section-header" style="margin-bottom:6px; margin-top:4px">
        <span class="section-title">Target Intensity</span>
        ${manualArchetypeId ? `<button class="link-btn" id="btn-reset-auto" type="button">↩ Back to Coach Pick</button>` : ''}
      </div>
      <div class="small" style="color:var(--text); margin-bottom:12px">${escapeHTML(workout.rpe)}</div>

      <!-- Alternative / Manual Session Picker -->
      <div class="section-header" style="margin-bottom:6px">
        <span class="section-title">Switch Today’s Session</span>
        <span class="small muted">Swipe →</span>
      </div>
      <div class="alt-strip">
        ${ARCHETYPE_ORDER.map((id) => {
          const a = ARCHETYPES[id];
          const isCurrent = workout.archetypeId === id;
          const isRepeatHint = rec.reEntryRamp && rec.lastSession && rec.lastSession.archetypeId === id;
          return `
            <button type="button" class="alt-chip ${isCurrent ? 'selected' : ''}" data-pick-arch="${id}">
              <span class="alt-chip-tag">
                ${escapeHTML(a.code)}${isCurrent ? ' • Active' : isRepeatHint ? ' • Repeat Last' : ''}
              </span>
              <span class="alt-chip-name">${escapeHTML(a.shortTitle)}</span>
            </button>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Workout Blocks -->
    ${workout.blocks.map((block) => renderBlockCard(block)).join('')}

    <!-- Finish & Log Card -->
    <section class="card">
      <div class="section-header">
        <div>
          <h3 style="font-size:16px">Finish &amp; Log Session</h3>
          <div class="small muted">${completedCount} of ${totalBlocks} blocks checked off</div>
        </div>
        <span class="pill ${completedCount === totalBlocks ? 'pill-green' : 'pill-neutral'}">
          ${Math.round((completedCount / totalBlocks) * 100)}%
        </span>
      </div>
      <div class="btn-row">
        <button id="btn-open-log" class="btn btn-primary btn-full" type="button">
          ✅ Complete &amp; Log Workout (${escapeHTML(workout.code)})
        </button>
      </div>
    </section>
  `;

  // Wire up controls
  mainEl.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.mode = btn.dataset.mode;
      manualArchetypeId = null;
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

  mainEl.querySelectorAll('[data-back]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.backStatus = btn.dataset.back;
      if (btn.dataset.back === 'red') manualArchetypeId = null;
      saveState(state);
      render();
    });
  });

  mainEl.querySelectorAll('[data-pick-arch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      manualArchetypeId = btn.dataset.pickArch;
      expandedExercises = {};
      render();
    });
  });

  const resetAutoBtn = document.getElementById('btn-reset-auto');
  if (resetAutoBtn) {
    resetAutoBtn.addEventListener('click', () => {
      manualArchetypeId = null;
      render();
    });
  }

  const changeDateBtn = document.getElementById('btn-change-date');
  if (changeDateBtn) {
    changeDateBtn.addEventListener('click', () => {
      if (isCustomDate) {
        planningDateISO = getLocalDateISO();
        manualArchetypeId = null;
        render();
        showToast('Returned to Today');
      } else {
        openDatePreviewModal();
      }
    });
  }

  // Block checkboxes
  mainEl.querySelectorAll('[data-toggle-block]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bId = btn.dataset.toggleBlock;
      state.todayProgress.completedBlocks[bId] = !state.todayProgress.completedBlocks[bId];
      saveState(state);
      render();
    });
  });

  // Launch block timer
  mainEl.querySelectorAll('[data-launch-timer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bId = btn.dataset.launchTimer;
      const block = workout.blocks.find((b) => b.id === bId);
      if (block && block.timer) {
        timer.configure(block.timer);
        activeTab = 'timer';
        updateTopBar();
        render();
        showToast(`Timer loaded: ${block.timer.label}`);
      }
    });
  });

  // Expand exercise details
  mainEl.querySelectorAll('[data-toggle-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.toggleEx;
      expandedExercises[key] = !expandedExercises[key];
      render();
    });
  });

  // Swap exercise
  mainEl.querySelectorAll('[data-swap-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slotKey = btn.dataset.swapSlot;
      const item = workout.blocks.flatMap((b) => b.items).find((i) => i.slotKey === slotKey);
      if (item) openSwapModal(item);
    });
  });

  // Complete & Log button
  const logBtn = document.getElementById('btn-open-log');
  if (logBtn) {
    logBtn.addEventListener('click', () => openLogModal(workout));
  }
}

function renderBlockCard(block) {
  const isDone = Boolean(state.todayProgress.completedBlocks[block.id]);
  return `
    <section class="block-card ${isDone ? 'completed' : ''}">
      <div class="block-header">
        <div class="block-header-left">
          <button
            type="button"
            class="block-check ${isDone ? 'checked' : ''}"
            data-toggle-block="${escapeHTML(block.id)}"
            aria-label="Mark ${escapeHTML(block.title)} complete"
          >${isDone ? '✓' : ''}</button>
          <div style="min-width:0">
            <div class="block-label">${escapeHTML(block.label)} • ${block.minutes} min</div>
            <div class="block-title">${escapeHTML(block.title)}</div>
          </div>
        </div>
        <div class="block-meta">
          ${
            block.timer
              ? `<button type="button" class="btn btn-secondary btn-sm" data-launch-timer="${escapeHTML(block.id)}">⏱️ Timer</button>`
              : ''
          }
        </div>
      </div>

      <div class="block-body">
        <div class="block-format-banner">
          <span class="block-format-text">${escapeHTML(block.format)}</span>
        </div>
        ${
          block.durationNote
            ? `<div class="small" style="color:var(--amber); padding: 0 2px">💡 ${escapeHTML(block.durationNote)}</div>`
            : ''
        }
        ${block.items.map((item) => renderExerciseItem(item)).join('')}
      </div>
    </section>
  `;
}

function renderExerciseItem(item) {
  const isOpen = Boolean(expandedExercises[item.slotKey]);
  return `
    <div class="ex-item">
      <div class="ex-top">
        <div class="ex-name">${escapeHTML(item.name)}</div>
        <div class="ex-prescription">${escapeHTML(item.rx)}</div>
      </div>
      <div class="ex-tags">
        <span class="mini-tag equip">${escapeHTML(item.equipment)}</span>
        ${item.backRisk === 'safe' ? `<span class="mini-tag back-safe">Spine-Safe</span>` : ''}
        ${item.swapBadge ? `<span class="mini-tag swapped">${escapeHTML(item.swapBadge)}</span>` : ''}
        ${item.envSwapped ? `<span class="mini-tag swapped">Travel / Gym Swap</span>` : ''}
      </div>
      <div class="ex-cue">${escapeHTML(item.cue)}</div>
      <div class="ex-details ${isOpen ? '' : 'hidden'}">
        <div><strong style="color:var(--green)">Easier Scale:</strong> ${escapeHTML(item.scale)}</div>
        <div><strong style="color:var(--accent)">Rx+ Upgrade:</strong> ${escapeHTML(item.rxPlus)}</div>
      </div>
      <div class="ex-actions">
        <button type="button" class="link-btn" data-toggle-ex="${escapeHTML(item.slotKey)}">
          ${isOpen ? '▲ Hide scaling' : '▼ Scale / Rx+ cues'}
        </button>
        ${
          item.quickSwapIds.length > 0
            ? `<button type="button" class="link-btn" style="color:var(--amber)" data-swap-slot="${escapeHTML(item.slotKey)}">🔄 Swap exercise</button>`
            : ''
        }
      </div>
    </div>
  `;
}

// =========================================================
// TAB 2: STATIC WEEKLY PLANS (2, 3, 4, 5, 6 DAYS/WEEK)
// =========================================================
function renderPlans() {
  const plan = STATIC_PLANS[selectedStaticPreview] || STATIC_PLANS[3];
  const todayWeekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  const isActiveStatic =
    state.settings.mode === 'static' && state.settings.staticDays === selectedStaticPreview;

  mainEl.innerHTML = `
    <section class="card">
      <div class="section-header">
        <div>
          <h2 style="font-size:19px">Static Weekly Plans</h2>
          <div class="small muted">Choose 2, 3, 4, 5, or 6 days/week — or let Dynamic Coach adapt daily.</div>
        </div>
      </div>

      <div class="segmented" style="margin-top:10px" role="group" aria-label="Days per week">
        ${[2, 3, 4, 5, 6]
          .map(
            (n) => `
          <button type="button" data-plan-days="${n}" class="${selectedStaticPreview === n ? 'active-accent' : ''}">
            ${n}x / wk
          </button>`
          )
          .join('')}
      </div>

      <div class="card-subtle" style="margin-top:12px">
        <div style="font-weight:800; font-size:15px; margin-bottom:4px">${escapeHTML(plan.name)}</div>
        <div class="small muted" style="margin-bottom:6px">${escapeHTML(plan.tagline)}</div>
        <div class="small" style="color:var(--cyan); margin-bottom:12px"><strong>Best for:</strong> ${escapeHTML(plan.bestFor)}</div>

        <div class="btn-row">
          <button type="button" id="btn-activate-static" class="btn ${isActiveStatic ? 'btn-secondary' : 'btn-primary'} btn-sm">
            ${isActiveStatic ? '✓ Active Static Schedule' : `Use ${plan.daysPerWeek}-Day Static Plan`}
          </button>
          <button type="button" id="btn-use-dynamic" class="btn ${state.settings.mode === 'dynamic' ? 'btn-secondary' : 'btn-ghost'} btn-sm">
            ${state.settings.mode === 'dynamic' ? '✓ Dynamic Coach Active' : 'Switch to Dynamic Coach'}
          </button>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <span class="section-title">Mon – Sun Weekly Blueprint</span>
        <span class="small muted">Tap any day to load</span>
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
                    <div class="plan-day-title">
                      ${arch ? `${escapeHTML(arch.code)}: ${escapeHTML(arch.shortTitle)}` : 'Rest / Active Recovery'}
                    </div>
                    <div class="plan-day-sub">${escapeHTML(slot.note)}</div>
                  </div>
                </div>
                ${
                  arch
                    ? `<button type="button" class="btn btn-secondary btn-sm" data-load-arch="${arch.id}">Load</button>`
                    : `<span class="pill pill-neutral">Recover</span>`
                }
              </div>
            `;
          })
          .join('')}
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <span class="section-title">All 6 Rotating Athletic Archetypes</span>
        <span class="small muted">Phase ${state.settings.phase}</span>
      </div>
      <div class="day-list">
        ${ARCHETYPE_ORDER.map((id) => {
          const a = ARCHETYPES[id];
          return `
            <div class="plan-day">
              <div class="plan-day-left">
                <div class="day-badge" style="color:var(--${a.color})">${escapeHTML(a.code)}</div>
                <div>
                  <div class="plan-day-title">${escapeHTML(a.shortTitle)} ${a.pillar ? '<span class="mini-tag back-safe">Core Pillar</span>' : ''}</div>
                  <div class="plan-day-sub">${escapeHTML(a.athleticCarryover)}</div>
                </div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-load-arch="${id}">Open</button>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;

  mainEl.querySelectorAll('[data-plan-days]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedStaticPreview = Number(btn.dataset.planDays);
      renderPlans();
    });
  });

  document.getElementById('btn-activate-static')?.addEventListener('click', () => {
    state.settings.mode = 'static';
    state.settings.staticDays = selectedStaticPreview;
    manualArchetypeId = null;
    saveState(state);
    showToast(`Static ${selectedStaticPreview}-Day Plan activated!`);
    renderPlans();
  });

  document.getElementById('btn-use-dynamic')?.addEventListener('click', () => {
    state.settings.mode = 'dynamic';
    manualArchetypeId = null;
    saveState(state);
    showToast('Dynamic Coach activated — picks up wherever you leave off!');
    renderPlans();
  });

  mainEl.querySelectorAll('[data-load-arch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      manualArchetypeId = btn.dataset.loadArch;
      expandedExercises = {};
      activeTab = 'today';
      updateTopBar();
      render();
      showToast(`Loaded ${ARCHETYPES[manualArchetypeId].code} into Today!`);
    });
  });
}

// =========================================================
// TAB 3: BUILT-IN CROSSFIT GYM TIMER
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
          ${state.settings.soundEnabled ? '🔊 Beeps On' : '🔇 Muted'}
        </button>
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <span class="section-title">Timer Mode</span>
        <span class="small muted">${escapeHTML(snap.label)}</span>
      </div>
      <div class="segmented" role="group" aria-label="Timer mode">
        ${[
          ['emom', 'EMOM'],
          ['amrap', 'AMRAP'],
          ['fortime', 'For Time'],
          ['intervals', 'Intervals'],
          ['countdown', 'Rest']
        ]
          .map(
            ([m, label]) => `
          <button type="button" data-tmode="${m}" class="${timer.mode === m ? 'active-accent' : ''}">${label}</button>`
          )
          .join('')}
      </div>

      <div class="timer-inputs" id="timer-config-inputs">
        ${renderTimerInputs()}
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <span class="section-title">One-Tap CrossFit Presets</span>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-ghost btn-sm" data-preset="emom16">EMOM 16 (1:00)</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="e2mom8">E2MOM x8</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="amrap12">12m AMRAP</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="cindy20">20m Cindy</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="tabata">Tabata 8x20/10</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="int60">8x 1m/1m Erg</button>
        <button type="button" class="btn btn-ghost btn-sm" data-preset="rest90">90s Rest</button>
      </div>
    </section>
  `;

  document.getElementById('btn-timer-toggle')?.addEventListener('click', () => {
    if (timer.status === 'running' || timer.status === 'countdown') {
      timer.pause();
    } else {
      timer.start();
    }
    updateTimerDOM(timer.getSnapshot());
  });

  document.getElementById('btn-timer-reset')?.addEventListener('click', () => {
    timer.stop(true);
  });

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
    emom16: { mode: 'emom', intervalSec: 60, rounds: 16, label: 'EMOM 16 (Squat / Pull)' },
    e2mom8: { mode: 'emom', intervalSec: 120, rounds: 8, label: 'E2MOM x8 Strength' },
    amrap12: { mode: 'amrap', seconds: 720, label: '12-Min AMRAP' },
    cindy20: { mode: 'amrap', seconds: 1200, label: '20-Min Cindy Benchmark' },
    tabata: { mode: 'intervals', workSec: 20, restSec: 10, rounds: 8, label: 'Tabata 8x20s/10s' },
    int60: { mode: 'intervals', workSec: 60, restSec: 60, rounds: 8, label: '8x 1:00 On / 1:00 Off' },
    rest90: { mode: 'countdown', seconds: 90, label: '90-Sec Rest Timer' }
  };

  mainEl.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = presets[btn.dataset.preset];
      if (p) {
        timer.configure(p);
        renderTimer();
      }
    });
  });
}

function renderTimerInputs() {
  if (timer.mode === 'emom') {
    return `
      <div class="field">
        <label for="ti-interval">Interval (sec)</label>
        <input id="ti-interval" type="number" min="15" max="600" step="15" value="${timer.config.intervalSec}" />
      </div>
      <div class="field">
        <label for="ti-rounds">Rounds</label>
        <input id="ti-rounds" type="number" min="1" max="60" value="${timer.config.rounds}" />
      </div>
    `;
  }
  if (timer.mode === 'intervals') {
    return `
      <div class="field">
        <label for="ti-work">Work (sec)</label>
        <input id="ti-work" type="number" min="10" max="600" step="5" value="${timer.config.workSec}" />
      </div>
      <div class="field">
        <label for="ti-rest">Rest (sec)</label>
        <input id="ti-rest" type="number" min="0" max="600" step="5" value="${timer.config.restSec}" />
      </div>
      <div class="field">
        <label for="ti-rounds">Rounds</label>
        <input id="ti-rounds" type="number" min="1" max="40" value="${timer.config.rounds}" />
      </div>
    `;
  }
  const mins = Math.max(1, Math.round(timer.config.seconds / 60));
  return `
    <div class="field">
      <label for="ti-mins">${timer.mode === 'fortime' ? 'Time Cap (min)' : 'Minutes'}</label>
      <input id="ti-mins" type="number" min="1" max="90" value="${mins}" />
    </div>
    <div class="field">
      <label for="ti-secs">Or Exact Seconds</label>
      <input id="ti-secs" type="number" min="10" max="5400" step="10" value="${timer.config.seconds}" />
    </div>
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
  const phaseEl = document.getElementById('timer-phase');
  const digitsEl = document.getElementById('timer-digits');
  const subEl = document.getElementById('timer-sub');
  const barEl = document.getElementById('timer-bar');
  const toggleBtn = document.getElementById('btn-timer-toggle');

  if (!digitsEl) return;
  phaseEl.textContent = snap.phaseText;
  phaseEl.className = `timer-phase-label ${snap.phaseKind}`;
  digitsEl.textContent = snap.displayTime;
  subEl.textContent = snap.subText;
  barEl.style.width = `${snap.progressPct}%`;
  if (toggleBtn) {
    toggleBtn.textContent =
      snap.status === 'running' || snap.status === 'countdown' ? '⏸ Pause' : '▶ Start';
  }
}

// =========================================================
// TAB 4: PROGRESS, BENCHMARKS & WORKOUT HISTORY
// =========================================================
function renderProgress() {
  const evalP = evaluatePhaseProgress(state.history, state.settings.phase, state.benchmarks);
  const todayISO = getLocalDateISO();
  const sorted = [...state.history].sort((a, b) => b.dateISO.localeCompare(a.dateISO));

  const greenRate =
    evalP.last5Count > 0 ? `${evalP.greenRecent}/${evalP.last5Count}` : '—';

  mainEl.innerHTML = `
    <section class="stats-grid four-col">
      <div class="stat-box">
        <div class="stat-value">${state.history.length}</div>
        <div class="stat-label">Total Workouts</div>
      </div>
      <div class="stat-box">
        <div class="stat-value" style="color:var(--cyan)">${escapeHTML(state.benchmarks.strictPullups || '3–5')}</div>
        <div class="stat-label">Strict Pull-Ups</div>
      </div>
      <div class="stat-box">
        <div class="stat-value" style="color:var(--green)">${evalP.percentComplete}%</div>
        <div class="stat-label">${escapeHTML(evalP.phaseObj.shortName)} Done</div>
      </div>
      <div class="stat-box">
        <div class="stat-value" style="color:var(--amber)">${greenRate}</div>
        <div class="stat-label">Green Back (Last 5)</div>
      </div>
    </section>

    <!-- Phase Progress & Readiness -->
    <section class="card">
      <div class="section-header">
        <div>
          <h3 style="font-size:16px">${escapeHTML(evalP.phaseObj.name)}</h3>
          <div class="small muted">${escapeHTML(evalP.phaseObj.weeks)} • ${evalP.sessionsInPhase} / ${evalP.targetSessions} sessions logged</div>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-switch-phase">Change Phase</button>
      </div>
      <div class="timer-progress-track" style="margin:10px 0 12px">
        <div class="timer-progress-fill" style="width:${evalP.percentComplete}%"></div>
      </div>
      ${
        evalP.readyToLevelUp
          ? `<div class="coach-reason" style="border-left-color:var(--green)">
              <strong>Level-Up Unlocked!</strong> You hit your session target with a strong Green lower-back trend. Ready for Phase ${state.settings.phase + 1}?
              <div style="margin-top:8px">
                <button type="button" class="btn btn-primary btn-sm" id="btn-advance-phase">Advance to Phase ${state.settings.phase + 1} →</button>
              </div>
             </div>`
          : ''
      }
      <div class="section-title" style="margin-bottom:6px">Phase ${state.settings.phase} Graduation Checklist</div>
      <div class="checklist">
        ${evalP.phaseObj.levelUpCriteria
          .map(
            (c) => `
          <div class="check-row">
            <span>🎯 ${escapeHTML(c)}</span>
          </div>`
          )
          .join('')}
      </div>
    </section>

    <!-- Key Athletic Benchmarks -->
    <section class="card">
      <div class="section-header">
        <span class="section-title">Your Athletic Benchmarks</span>
        <span class="small muted">Track every 4 weeks</span>
      </div>
      <div class="timer-inputs">
        <div class="field">
          <label for="bm-pullups">Max Strict Pull-Ups</label>
          <input id="bm-pullups" type="number" min="0" max="50" value="${escapeHTML(state.benchmarks.strictPullups)}" placeholder="e.g. 5" />
        </div>
        <div class="field">
          <label for="bm-squat">Front/Goblet Squat (kg)</label>
          <input id="bm-squat" type="text" value="${escapeHTML(state.benchmarks.gobletOrFrontSquatKg)}" placeholder="e.g. 2x16 kg x8" />
        </div>
        <div class="field">
          <label for="bm-row">2000 m Row Time</label>
          <input id="bm-row" type="text" value="${escapeHTML(state.benchmarks.row2kTime)}" placeholder="e.g. 7:45" />
        </div>
        <div class="field">
          <label for="bm-bike">10-Min Air Bike (Cal)</label>
          <input id="bm-bike" type="number" min="0" max="400" value="${escapeHTML(state.benchmarks.airBike10MinCal)}" placeholder="e.g. 95" />
        </div>
        <div class="field">
          <label for="bm-back">Sorensen Back Hold (s)</label>
          <input id="bm-back" type="number" min="0" max="300" value="${escapeHTML(state.benchmarks.sorensenHoldSec)}" placeholder="e.g. 45" />
        </div>
      </div>
      <button type="button" id="btn-save-bm" class="btn btn-secondary btn-sm" style="margin-top:12px">
        💾 Save Benchmarks
      </button>
    </section>

    <!-- Workout History & Quick Past Logger -->
    <section class="card">
      <div class="section-header">
        <span class="section-title">Workout History (${sorted.length})</span>
        <button type="button" class="btn btn-primary btn-sm" id="btn-log-past">+ Log Past Session</button>
      </div>

      ${
        sorted.length === 0
          ? `<div class="small muted" style="padding:10px 0">No workouts logged yet. Complete Today’s workout or tap <strong>+ Log Past Session</strong> (e.g. to log Saturday’s workout and watch Dynamic Coach adapt!).</div>`
          : `<div class="day-list">
              ${sorted
                .map((h) => {
                  const arch = ARCHETYPES[h.archetypeId];
                  const title = arch ? `${arch.code}: ${arch.shortTitle}` : 'Back-Safe Maintenance';
                  const backEmoji = h.backStatus === 'green' ? '🟢' : h.backStatus === 'yellow' ? '🟡' : '🔴';
                  return `
                    <div class="history-item">
                      <div class="history-top">
                        <div>
                          <div style="font-weight:800; font-size:14px">${escapeHTML(title)}</div>
                          <div class="small muted">${escapeHTML(formatFriendlyDate(h.dateISO, todayISO))} • Phase ${h.phase || 1} • ${escapeHTML(ENVIRONMENTS[h.environment]?.shortName || 'FitX')}</div>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px">
                          <span class="pill pill-neutral">${backEmoji} RPE ${escapeHTML(h.rpe || '7')}</span>
                          <button type="button" class="link-btn" style="color:var(--red)" data-del-log="${escapeHTML(h.id)}" title="Delete log">✕</button>
                        </div>
                      </div>
                      ${h.score ? `<div class="small" style="color:var(--accent)">Score / Loads: ${escapeHTML(h.score)}</div>` : ''}
                      ${h.notes ? `<div class="small muted">${escapeHTML(h.notes)}</div>` : ''}
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </section>

    <!-- Backup & Transfer -->
    <section class="card">
      <div class="section-header">
        <span class="section-title">Data Backup (Phone ↔ PC)</span>
      </div>
      <div class="small muted" style="margin-bottom:10px">
        All your logs live 100% offline on this device. Export a JSON backup anytime to move between phone and laptop.
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-secondary btn-sm" id="btn-export">⬇ Export JSON</button>
        <label class="btn btn-ghost btn-sm" style="cursor:pointer">
          ⬆ Import JSON
          <input id="input-import" type="file" accept="application/json" style="display:none" />
        </label>
      </div>
    </section>
  `;

  document.getElementById('btn-switch-phase')?.addEventListener('click', () => openPhaseModal());
  document.getElementById('btn-advance-phase')?.addEventListener('click', () => {
    state.settings.phase = Math.min(4, state.settings.phase + 1);
    saveState(state);
    showToast(`Welcome to Phase ${state.settings.phase}!`);
    render();
  });

  document.getElementById('btn-save-bm')?.addEventListener('click', () => {
    state.benchmarks = {
      strictPullups: document.getElementById('bm-pullups').value,
      gobletOrFrontSquatKg: document.getElementById('bm-squat').value.trim(),
      row2kTime: document.getElementById('bm-row').value.trim(),
      airBike10MinCal: document.getElementById('bm-bike').value,
      sorensenHoldSec: document.getElementById('bm-back').value
    };
    saveState(state);
    showToast('Benchmarks saved!');
    renderProgress();
  });

  document.getElementById('btn-log-past')?.addEventListener('click', () => openPastLogModal());

  mainEl.querySelectorAll('[data-del-log]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.history = state.history.filter((h) => h.id !== btn.dataset.delLog);
      saveState(state);
      showToast('Log removed');
      renderProgress();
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
    showToast('Backup downloaded!');
  });

  document.getElementById('input-import')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      state = importStateJSON(txt);
      saveState(state);
      showToast('Backup imported successfully!');
      render();
    } catch (err) {
      showToast('Import failed: invalid JSON file');
    }
  });
}

// =========================================================
// TAB 5: FITX COACHING GUIDE & STRATEGY
// =========================================================
function renderGuide() {
  mainEl.innerHTML = `
    <section class="card card-hero">
      <div class="hero-kicker"><span class="pill pill-accent">Program Blueprint</span></div>
      <h2 style="font-size:20px; margin-bottom:6px">Built Specifically for Your FitX Cross-Fitness Area</h2>
      <p class="hero-desc" style="margin-bottom:0">
        Your FitX Turnecke + your resistance bands already cover ~90% of real CrossFit. Here is how this program takes you from deconditioned with a stiff lower back to head-to-head athletic competence in any CrossFit class — plus running and swimming readiness.
      </p>
    </section>

    <section class="card">
      <div class="section-header"><span class="section-title">1. Your FitX Equipment Audit</span></div>
      <div class="table-wrap">
        <table class="mini-table">
          <thead>
            <tr><th>Domain</th><th>Your FitX Area</th><th>Program Role</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Engine (A+)</strong></td>
              <td>Concept2 RowErg, Air Bike, Battle Ropes</td>
              <td>Zone 2 aerobic base (run/swim transfer) + threshold intervals + CrossFit metcon lungs.</td>
            </tr>
            <tr>
              <td><strong>Gymnastics (A+)</strong></td>
              <td>Rig, Stall Bars, Wooden Rings, Climbing Rope, Dip Belt, Boxes, Your Bands</td>
              <td>Strict -> weighted pull-ups, ring push-ups &amp; dips, stall-bar leg raises, rope climbs, box jumps.</td>
            </tr>
            <tr>
              <td><strong>Strength (B+ -> A+)</strong></td>
              <td>Kettlebells, 4 Sandbags, Wall Balls, Plates, 2 Back-Ext Benches</td>
              <td>Spine-friendly Goblet/Double KB Front Squats, Sandbag carries/squats/cleans, RDL, Overhead press. Toggle <strong>FitX + Barbell</strong> in Phases 3–4!</td>
            </tr>
            <tr>
              <td><strong>Only Small Gaps</strong></td>
              <td>No barbell inside Turnecke; no jump rope listed</td>
              <td>Optional: toss a cheap speed rope in your gym bag later for Double-Unders, and step onto FitX’s main barbell floor in Phases 3–4.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <div class="section-header"><span class="section-title">2. Lower-Back Bulletproofing Protocol</span></div>
      <ul class="guide-list">
        <li><strong>Why your back aches right now:</strong> Sitting shortens hip flexors, turns off glutes, and leaves deep anti-extension/anti-rotation trunk muscles deconditioned.</li>
        <li><strong>Mandatory 7-min Spine Primer:</strong> Every single session opens with McGill Big 3 / Dead Bugs / Glute activation and ends with Stall-Bar passive hangs + 90/90 hips.</li>
        <li><strong>Use those 2 Back Extension Benches!</strong> Weeks 1–4: Neutral Isometric Sorensen Holds (zero arching!). Weeks 5+: Slow glute-driven hip extensions -> hugging FitX weight plates.</li>
        <li><strong>Daily Green / Yellow / Red Check-In:</strong> On stiff days tap <strong>Yellow</strong> and the app instantly swaps swings, box jumps, and sandbag cleans to spine-safe alternatives.</li>
        <li><strong>Medical Safety Rule:</strong> Dull tightness improves rapidly with smart loading; if you ever get sharp catching pain, numbness, tingling, or pain radiating down a glute/leg, pause and have a doctor or sports physio evaluate it.</li>
      </ul>
    </section>

    <section class="card">
      <div class="section-header"><span class="section-title">3. Pull-Ups (3–5 → 15+ → Weighted) &amp; Squats</span></div>
      <ul class="guide-list">
        <li><strong>Pull-Ups:</strong> Never train to ugly failure early on! Phase 1 uses <strong>EMOM 8x2 strict clusters</strong> (16 pristine reps/session) + ring rows + banded metcon sets. Phase 2 climbs to 4–6 strict + banded back-off sets. Phase 3 unlocks chest-to-bar &amp; kipping rhythm (once you own 8+ strict!). Phase 4 clips FitX’s <strong>dip belt + plates</strong> around your waist.</li>
        <li><strong>Squats:</strong> Front-loaded squats (Tempo Goblet -> Double KB Front Squat -> Sandbag Bear-Hug Squat) naturally force an upright torso and fierce ab brace — building deep, powerful squats without grinding your lower back. Paired with Bulgarian Split Squats for single-leg running power.</li>
      </ul>
    </section>

    <section class="card">
      <div class="section-header"><span class="section-title">4. Running &amp; Swimming Carryover (From CrossFit Alone)</span></div>
      <ul class="guide-list">
        <li><strong>Swimming transfer:</strong> Needs aerobic base + high-rep lat/scapular endurance + core streamline tension. Concept2 Rower Zone 2 + strict/banded pull-ups + ring rows + hollow holds + battle ropes build huge swimming fitness.</li>
        <li><strong>Running transfer:</strong> Needs Zone 2 heart capacity + single-leg knee/ankle stiffness + hip-extension drive. Air Bike/Rower Zone 2 + Bulgarian Split Squats + BOSU ankle/calf work + box step-ups/jumps give you effortless 5K–10K readiness.</li>
        <li><strong>Bonus option:</strong> On Day 2 (Engine) or rest days, you can always swap 20–25 min of Zone 2 erg work for an easy outdoor jog or swim whenever you feel like it!</li>
      </ul>
    </section>

    <section class="card">
      <div class="section-header"><span class="section-title">5. Hotel &amp; Business Travel Pack List</span></div>
      <ul class="guide-list">
        <li>Pack <strong>1 light band + 1 medium/heavy band</strong> (weighs under 400 g in your suitcase!).</li>
        <li>Tap the <strong>FitX Rig</strong> pill in the top-right corner and switch to <strong>Hotel Gym</strong> (dumbbells + treadmill/bike + bands) or <strong>Hotel Room</strong> (bodyweight + bands only).</li>
        <li>Your Dynamic Coach streak and progression continue without missing a beat — and if travel breaks your week for 7+ days, the Re-Entry Ramp eases you right back in!</li>
      </ul>
    </section>
  `;
}

// =========================================================
// MODALS (PHASE, ENVIRONMENT, SWAP, LOG WORKOUT, DATE PREVIEW)
// =========================================================
function openPhaseModal() {
  openModal(`
    <div class="modal-header">
      <h3>Select Training Phase</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="small muted">Start in Phase 1 to rebuild your engine and armor your lower back, then advance as you hit milestones.</div>
    ${PHASES.map(
      (p) => `
      <button type="button" class="option-card ${state.settings.phase === p.id ? 'selected' : ''}" data-sel-phase="${p.id}">
        <div class="option-card-title">
          <span>${escapeHTML(p.name)}</span>
          <span class="pill pill-neutral">${escapeHTML(p.weeks)}</span>
        </div>
        <div class="option-card-desc">${escapeHTML(p.summary)}</div>
        <div class="small" style="color:var(--cyan); margin-top:4px">Pull-ups: ${escapeHTML(p.pullupGoal)} • ${escapeHTML(p.rpeTarget)}</div>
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
      showToast(`Switched to Phase ${state.settings.phase}`);
    });
  });
}

function openEnvironmentModal() {
  openModal(`
    <div class="modal-header">
      <h3>Gym &amp; Hotel Equipment Profile</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="small muted">Instantly adapts every workout to FitX Cross-Fitness, FitX Main Floor, or your hotel.</div>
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
      showToast(`Equipment: ${ENVIRONMENTS[btn.dataset.selEnv].shortName}`);
    });
  });
}

function openSwapModal(item) {
  const options = [
    ...new Set([item.originalExId, ...item.quickSwapIds])
  ]
    .map((id) => EXERCISES[id])
    .filter(Boolean);

  openModal(`
    <div class="modal-header">
      <h3>Swap Exercise</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="small muted">Machine busy at FitX or want a gentler variation? Pick an equivalent swap for today:</div>
    ${options
      .map((ex) => {
        const isCurrent = ex.id === item.exId;
        const isDefault = ex.id === item.originalExId;
        return `
          <button type="button" class="option-card ${isCurrent ? 'selected' : ''}" data-do-swap="${ex.id}">
            <div class="option-card-title">
              <span>${escapeHTML(ex.name)}</span>
              ${isDefault ? '<span class="pill pill-neutral">Default</span>' : ''}
            </div>
            <div class="option-card-desc">${escapeHTML(ex.equipment)} — ${escapeHTML(ex.cue)}</div>
          </button>
        `;
      })
      .join('')}
  `);

  document.getElementById('m-close').addEventListener('click', closeModal);
  modalContent.querySelectorAll('[data-do-swap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.doSwap;
      if (targetId === item.originalExId) {
        delete state.todayProgress.manualSwaps[item.slotKey];
      } else {
        state.todayProgress.manualSwaps[item.slotKey] = targetId;
      }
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
      <h3>Preview Dynamic Plan for Another Date</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="small muted">See what Dynamic Coach will suggest tomorrow, in 2 days, or next Sunday after a week off!</div>
    <div class="btn-row">
      ${quickDates
        .map(
          (q) => `<button type="button" class="btn btn-secondary btn-sm" data-qdate="${q.iso}">${q.label} (${q.iso})</button>`
        )
        .join('')}
    </div>
    <div class="field">
      <label for="pick-date-input">Or Pick Specific Date</label>
      <input id="pick-date-input" type="date" value="${escapeHTML(planningDateISO)}" />
    </div>
    <button type="button" id="btn-apply-date" class="btn btn-primary btn-full">Apply Preview Date</button>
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
      <h3>Log Completed Workout</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="small" style="color:var(--accent); font-weight:700">${escapeHTML(workout.code)}: ${escapeHTML(workout.title)}</div>

    <div class="timer-inputs">
      <div class="field">
        <label for="log-date">Workout Date</label>
        <input id="log-date" type="date" value="${escapeHTML(planningDateISO)}" />
      </div>
      <div class="field">
        <label for="log-rpe">Effort (RPE 1–10)</label>
        <input id="log-rpe" type="number" min="1" max="10" step="0.5" value="7" />
      </div>
    </div>

    <div class="field">
      <label for="log-back">How Did Your Lower Back Feel?</label>
      <select id="log-back">
        <option value="green" ${state.settings.backStatus === 'green' ? 'selected' : ''}>🟢 Green — Felt strong / pain-free</option>
        <option value="yellow" ${state.settings.backStatus === 'yellow' ? 'selected' : ''}>🟡 Yellow — Tight / mild stiffness</option>
        <option value="red" ${state.settings.backStatus === 'red' ? 'selected' : ''}>🔴 Red — Pain / flare-up</option>
      </select>
    </div>

    <div class="field">
      <label for="log-score">Key Weights / WOD Score (Optional)</label>
      <input id="log-score" type="text" placeholder="e.g. 16kg KB, 8x2 strict pull-ups, 5 rds + 6 reps" />
    </div>

    <div class="field">
      <label for="log-notes">Notes (Optional)</label>
      <textarea id="log-notes" rows="2" placeholder="How did energy, grip, and breathing feel?"></textarea>
    </div>

    <button type="button" id="btn-submit-log" class="btn btn-primary btn-full">💾 Save to Workout History</button>
  `);

  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('btn-submit-log').addEventListener('click', () => {
    const dateISO = document.getElementById('log-date').value || planningDateISO;
    const entry = {
      id: `w-${Date.now()}`,
      timestamp: Date.now(),
      dateISO,
      archetypeId: workout.archetypeId,
      phase: state.settings.phase,
      environment: state.settings.environment,
      durationMin: state.settings.durationMin,
      rpe: Number(document.getElementById('log-rpe').value) || 7,
      backStatus: document.getElementById('log-back').value,
      score: document.getElementById('log-score').value.trim(),
      notes: document.getElementById('log-notes').value.trim()
    };

    state.history.unshift(entry);
    // Reset block progress and manual override
    state.todayProgress.completedBlocks = {};
    manualArchetypeId = null;
    saveState(state);
    closeModal();
    showToast(`Logged ${workout.code} for ${dateISO}! Dynamic Coach updated.`);
    render();
  });
}

function openPastLogModal() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const defaultISO = getLocalDateISO(yesterday);

  openModal(`
    <div class="modal-header">
      <h3>Log a Past Workout</h3>
      <button type="button" class="close-btn" id="m-close">✕</button>
    </div>
    <div class="small muted">Forgot to log yesterday or want to test Dynamic Coach’s next recommendation? Add it here.</div>

    <div class="field">
      <label for="past-arch">Which Session Did You Do?</label>
      <select id="past-arch">
        ${ARCHETYPE_ORDER.map(
          (id) => `<option value="${id}">${escapeHTML(ARCHETYPES[id].code)}: ${escapeHTML(ARCHETYPES[id].shortTitle)}</option>`
        ).join('')}
      </select>
    </div>

    <div class="timer-inputs">
      <div class="field">
        <label for="past-date">Date</label>
        <input id="past-date" type="date" value="${defaultISO}" />
      </div>
      <div class="field">
        <label for="past-back">Back Feel</label>
        <select id="past-back">
          <option value="green">🟢 Green</option>
          <option value="yellow">🟡 Yellow</option>
          <option value="red">🔴 Red</option>
        </select>
      </div>
    </div>

    <div class="field">
      <label for="past-score">Score / Notes (Optional)</label>
      <input id="past-score" type="text" placeholder="e.g. 16kg KB, felt strong" />
    </div>

    <button type="button" id="btn-save-past" class="btn btn-primary btn-full">Save Past Session</button>
  `);

  document.getElementById('m-close').addEventListener('click', closeModal);
  document.getElementById('btn-save-past').addEventListener('click', () => {
    const entry = {
      id: `w-${Date.now()}`,
      timestamp: Date.now(),
      dateISO: document.getElementById('past-date').value || defaultISO,
      archetypeId: document.getElementById('past-arch').value,
      phase: state.settings.phase,
      environment: state.settings.environment,
      durationMin: state.settings.durationMin,
      rpe: 7,
      backStatus: document.getElementById('past-back').value,
      score: document.getElementById('past-score').value.trim(),
      notes: ''
    };
    state.history.unshift(entry);
    manualArchetypeId = null;
    saveState(state);
    closeModal();
    showToast('Past workout logged! Check Today for Dynamic Coach’s updated pick.');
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
