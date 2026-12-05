// Animated SVG Exercise Demonstrations (100% offline, crisp dark-UI vector animations)
// Maps every exercise ID in FitX CrossFit Forge to a clear looping movement illustration + 3 simple steps

export const EXERCISE_VISUAL_MAP = {
  // Spine, Core & Warm-up
  mcgill_big3: { anim: 'core_floor', muscles: 'Deep Core • Lower Back', steps: ['Brace abs gently like expecting a light tap.', 'Hold each position (curl-up, side plank, bird-dog) for 8 sec.', 'Keep lower back completely neutral — zero arching.'] },
  dead_bug: { anim: 'core_floor', muscles: 'Deep Core • Spine Stability', steps: ['Lie on back with knees bent 90° and arms up.', 'Press lower back gently into the floor.', 'Exhale slowly as opposite arm & leg extend, then switch.'] },
  pallof_press: { anim: 'carry_pallof', muscles: 'Anti-Rotation Core • Obliques', steps: ['Anchor band at chest height on rig and step sideways for tension.', 'Stand tall, squeeze glutes, hold band at center of chest.', 'Press hands straight forward without letting body twist.'] },
  back_ext_iso: { anim: 'back_ext', muscles: 'Lower Back • Glutes • Hamstrings', steps: ['Set pad just below hip bones on back-extension bench.', 'Hold torso in a straight line with legs (squeeze glutes).', 'Stop flat — NEVER arch past straight!'] },
  back_ext_reps: { anim: 'back_ext', muscles: 'Glutes • Hamstrings • Back', steps: ['Hinge forward from the hips with a long spine.', 'Squeeze glutes & hamstrings to rise to a straight body line.', 'Pause 1–2 sec flat at top — avoid hyperextending.'] },
  glute_bridge: { anim: 'core_floor', muscles: 'Glutes • Hamstrings', steps: ['Lie on mat with feet flat, ribs tucked down.', 'Drive through heels to lift hips into a straight line.', 'Squeeze glutes hard at top without arching lower back.'] },
  hollow_hold: { anim: 'core_floor', muscles: 'Full Anterior Core', steps: ['Lie on mat and glue lower back flat into the floor.', 'Lift shoulder blades & legs into a tight banana shape.', 'Bend knees immediately if lower back lifts off mat.'] },
  hanging_knee_raise: { anim: 'hanging_core', muscles: 'Abs • Hip Flexors • Spine Traction', steps: ['Hang from stall bars with your back flat against the ladder.', 'Curl knees smoothly upward toward chest (zero swinging).', 'Lower slowly for 3 seconds to stay strict.'] },
  toes_to_bar: { anim: 'hanging_core', muscles: 'Abs • Lats • Grip', steps: ['Hang from pull-up bar and push down on bar with straight arms.', 'Lift knees or toes smoothly up to touch the bar.', 'Control the swing back without over-arching low back.'] },
  suitcase_carry: { anim: 'carry_pallof', muscles: 'Side Core • Grip • Spine Armor', steps: ['Hold one heavy kettlebell in ONE hand like a suitcase.', 'Walk tall with shoulders dead level — resist leaning.', 'Switch hands halfway through the carry.'] },
  spine_decompression: { anim: 'stretch_hang', muscles: 'Lumbar Relief • Hips • Thoracic', steps: ['Hang gently from rig/stall bars (toes lightly touching if needed).', 'Let gravity gently lengthen your lower back for 30–45 sec.', 'Follow with slow 90/90 hip switches and deep nasal breaths.'] },
  shoulder_band_prep: { anim: 'carry_pallof', muscles: 'Upper Back • Shoulders', steps: ['Hold band straight in front at shoulder height.', 'Pull band apart to chest by squeezing shoulder blades together.', 'Follow with smooth straight-arm scapular pull-ups.'] },

  // Legs & Squats
  goblet_squat: { anim: 'squat', muscles: 'Quads • Glutes • Core', steps: ['Hold kettlebell tight against chest with elbows tucked.', 'Sit hips down between knees (3 sec down), chest tall.', 'Drive through whole foot to stand strong.'] },
  double_kb_front_squat: { anim: 'squat', muscles: 'Quads • Glutes • Upper Back', steps: ['Rack two kettlebells high on chest, forearms vertical.', 'Brace abs 360° and squat below parallel with tall torso.', 'Drive knees out and stand tall without leaning forward.'] },
  sandbag_squat: { anim: 'squat', muscles: 'Legs • Core • Upper Back', steps: ['Bear-hug sandbag high on chest with proud upper back.', 'Drop hips deep into a full squat while squeezing bag tight.', 'Drive strongly through mid-foot to stand.'] },
  bulgarian_split_squat: { anim: 'split_squat', muscles: 'Quads • Glutes • Running Stability', steps: ['Place back foot on wooden bench or low plyo box.', 'Lower back knee straight down with slight forward lean.', 'Push smoothly through front heel — zero spine compression!'] },
  cossack_squat: { anim: 'split_squat', muscles: 'Inner Thighs • Hips • Quads', steps: ['Take a wide stance and shift weight fully onto one heel.', 'Keep opposite leg straight with toes pointing up.', 'Hold TRX straps if needed for smooth depth.'] },
  box_step_up: { anim: 'box_jump', muscles: 'Glutes • Quads • Knees', steps: ['Plant whole foot firmly on top of the plyo box.', 'Stand tall using only the top leg (no pushing off back toes).', 'Lower slowly for 2 seconds with full control.'] },
  box_jump: { anim: 'box_jump', muscles: 'Explosive Legs • Conditioning', steps: ['Swing arms and jump explosively onto the 24" box.', 'Land softly in an athletic quarter squat and stand tall.', 'Always STEP DOWN one foot at a time to save joints.'] },
  wall_ball: { anim: 'squat', muscles: 'Legs • Shoulders • Lungs', steps: ['Hold ball high in front of face, elbows tucked.', 'Squat below parallel, then explode up to toss ball to target.', 'Catch softly and flow right into the next squat.'] },
  kb_thruster: { anim: 'overhead_press', muscles: 'Full Body • Legs • Shoulders', steps: ['Drop into a full front squat with kettlebells racked.', 'Drive explosively out of the bottom straight into overhead press.', 'Lock ribs down at top — never lean back.'] },

  // Pull-Ups, Back & Gymnastics
  strict_pullup_cluster: { anim: 'pullup', muscles: 'Lats • Upper Back • Biceps', steps: ['Start in a full dead hang with hollow core (legs slightly forward).', 'Pull elbows down to ribs until chin clears the bar.', 'Lower for 2 seconds; stop 1–2 reps before failure to build fast strength.'] },
  weighted_pullup: { anim: 'pullup', muscles: 'Max Back & Pull Strength', steps: ['Loop FitX dip belt securely with plate between thighs.', 'Keep hollow torso and pull chin cleanly over bar.', 'Control the lowering completely to dead hang.'] },
  banded_pullup: { anim: 'pullup', muscles: 'Lats • Pull-Up Endurance', steps: ['Loop resistance band over bar and under foot or knee.', 'Pull smoothly chest-to-bar with zero kipping flop.', 'Use just enough band to hit crisp unbroken sets.'] },
  ring_row: { anim: 'ring_row', muscles: 'Mid-Back • Lats • Posture', steps: ['Hold wooden rings and walk feet forward to lean back.', 'Keep body rigid like a plank from heels to head.', 'Pull rings to lower ribs, squeeze shoulder blades 1 sec.'] },
  ring_pushup: { anim: 'pushup_dip', muscles: 'Chest • Triceps • Core', steps: ['Set rings low; form a strict hollow plank (no sagging hips!).', 'Lower chest smoothly between rings, elbows ~45°.', 'Press to lockout and slightly turn rings out.'] },
  ring_dip: { anim: 'pushup_dip', muscles: 'Chest • Triceps • Shoulders', steps: ['Press to straight-arm support on rings, shoulders down.', 'Lower slowly until shoulders reach rings (use band if needed).', 'Drive strongly back to locked-out support.'] },
  pushup_standard: { anim: 'pushup_dip', muscles: 'Chest • Triceps • Core', steps: ['Hands under shoulders, glutes & abs squeezed tight.', 'Lower chest all the way to mat in one rigid line.', 'Press up as a single board — zero low-back sag.'] },
  rope_climb: { anim: 'rope_battle', muscles: 'Grip • Lats • Full Back', steps: ['Phase 1–2: Lie below rope and pull hand-over-hand to standing.', 'Lower back down hand-over-hand with tight core.', 'Phase 3–4: Clamp rope with J-hook foot lock and climb smoothly.'] },
  half_kneeling_kb_press: { anim: 'overhead_press', muscles: 'Shoulders • Triceps • Core', steps: ['Kneel on one knee (back glute squeezed tight to lock spine!).', 'Rack KB on the kneeling-leg side, forearm vertical.', 'Press straight overhead until bicep aligns by ear.'] },
  double_kb_push_press: { anim: 'overhead_press', muscles: 'Shoulders • Hips • Power', steps: ['Stand tall with KBs racked and ribs braced down.', 'Dip knees straight down 10 cm, then drive hips explosively.', 'Punch KBs straight overhead to a crisp lockout.'] },
  wall_walk: { anim: 'pushup_dip', muscles: 'Shoulders • Overhead Core', steps: ['Start in tight plank with feet against the wall.', 'Walk feet up wall and hands back only as far as core stays rigid.', 'Walk slowly back down under full control.'] },

  // Hinge & Odd Objects
  kb_rdl: { anim: 'hinge', muscles: 'Hamstrings • Glutes • Back', steps: ['Soft knees, hold KB(s) close to thighs, chest proud.', 'Push hips STRAIGHT BACK until you feel a strong hamstring stretch.', 'Keep spine board-flat, then drive hips forward to stand.'] },
  kb_swing: { anim: 'hinge', muscles: 'Glutes • Hamstrings • Conditioning', steps: ['Hike bell high between thighs with flat back.', 'Snap hips forward explosively to float KB to eye level.', 'Wait until arms touch ribs before hinging back!'] },
  sandbag_clean: { anim: 'hinge', muscles: 'Full Posterior Chain • Power', steps: ['Flatten back over sandbag and pull it cleanly to your lap first.', 'Reset tall chest, then explode hips to pop bag onto shoulder.', 'Drop with control — never round low back off floor.'] },
  sandbag_carry: { anim: 'carry_pallof', muscles: 'Full Trunk • Upper Back • Grit', steps: ['Hug sandbag high against chest with elbows wrapped tight.', 'Stand tall, squeeze glutes, take brisk steady steps.', 'Breathe behind your braced abs without leaning back.'] },

  // Cardio & Conditioning
  c2_rower_z2: { anim: 'rower', muscles: 'Heart & Lungs • Legs • Back', steps: ['Damper 4–5. Sit tall on sit-bones (don’t slouch!).', 'Drive with legs first → slight lean back → pull handle to ribs.', 'Return arms → lean → knees at smooth conversational pace.'] },
  c2_rower_intervals: { anim: 'rower', muscles: 'VO2 Max • Legs • Pulling Power', steps: ['Tall posture at catch; drive legs hard through footboard.', 'Pull briskly to lower ribs at 26–30 strokes/min.', 'Hold strong consistent splits across every interval.'] },
  air_bike_z2: { anim: 'air_bike', muscles: 'Heart & Lungs • Zero-Impact', steps: ['Adjust seat so knee has slight bend at bottom of pedal.', 'Sit tall — push and pull handles smoothly with legs.', 'Hold conversational Zone 2 pace (50–58 RPM).'] },
  air_bike_intervals: { anim: 'air_bike', muscles: 'Anaerobic Engine • Safe for Back', steps: ['Stay upright — don’t hunch forward when pushing hard!', 'Drive forcefully with BOTH arms and legs together.', 'Safest all-out conditioning tool for your lower back.'] },
  battle_ropes: { anim: 'rope_battle', muscles: 'Shoulders • Lats • Cardio', steps: ['Drop into an athletic quarter-squat with tall braced chest.', 'Whip fast alternating waves all the way to the anchor.', 'Keep steady rhythmic breaths — no holding breath!'] },
  burpee_stepback: { anim: 'burpee', muscles: 'Full Body Conditioning', steps: ['Place hands down and step feet cleanly back to a rigid plank.', 'Lower chest with control (zero hip sag!), step feet back up.', 'Stand tall and add a crisp overhead hop & clap.'] },
  bosu_ankle_balance: { anim: 'stretch_hang', muscles: 'Ankles • Hips • Running Armor', steps: ['Stand on one leg on BOSU (or flat floor), knee slightly soft.', 'Fix eyes on a steady point in front and hold 30 sec/leg.', 'Builds bulletproof ankle and knee stability for running.'] }
};

export function getExerciseMeta(exId) {
  return (
    EXERCISE_VISUAL_MAP[exId] || {
      anim: 'squat',
      muscles: 'Full Body Athletic',
      steps: ['Set a tall, braced core before moving.', 'Move smoothly through full pain-free range.', 'Control every rep and breathe steadily.']
    }
  );
}

/**
 * Renders a crisp, lightweight looping animated SVG demonstration for any movement family.
 * Works 100% offline with pure CSS animations defined in styles.css.
 */
export function renderExerciseAnimation(exId, compact = false) {
  const { anim } = getExerciseMeta(exId);
  const cls = compact ? 'anim-stage anim-stage-sm' : 'anim-stage';
  return `<div class="${cls}" aria-hidden="true">${getAnimSVG(anim)}</div>`;
}

function getAnimSVG(type) {
  const floor = `<line x1="20" y1="104" x2="180" y2="104" stroke="#334155" stroke-width="3" stroke-linecap="round"/>`;

  switch (type) {
    case 'squat':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Feet planted flat -->
        <line x1="94" y1="102" x2="112" y2="102" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
        <!-- Side-view legs: hips sit back, knees bend forward over toes -->
        <g class="anim-squat-legs">
          <polyline points="90,62 112,80 100,102" fill="none" stroke="#c8ff2e" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="86,62 106,80 96,102" fill="none" stroke="#22d3ee" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>
        </g>
        <g class="anim-squat-body">
          <!-- Upright Torso + Head -->
          <circle cx="102" cy="24" r="9" fill="#e2e8f0"/>
          <line x1="100" y1="33" x2="90" y2="62" stroke="#e2e8f0" stroke-width="6.5" stroke-linecap="round"/>
          <!-- Arms holding Kettlebell / Ball tight to chest -->
          <polyline points="98,40 112,50 118,46" fill="none" stroke="#94a3b8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="122" cy="48" r="7.5" fill="#c8ff2e"/>
        </g>
      </svg>`;

    case 'split_squat':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Wooden bench behind -->
        <rect x="34" y="80" width="32" height="24" rx="4" fill="#1e293b" stroke="#475569" stroke-width="2"/>
        <g class="anim-split-body">
          <circle cx="112" cy="24" r="9" fill="#e2e8f0"/>
          <line x1="112" y1="33" x2="108" y2="62" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
          <!-- Back leg to bench -->
          <polyline points="108,62 86,82 62,80" fill="none" stroke="#94a3b8" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- Front working leg -->
          <polyline points="108,62 128,80 124,102" fill="none" stroke="#c8ff2e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- KB in hand -->
          <line x1="110" y1="42" x2="112" y2="68" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="112" cy="74" r="6" fill="#22d3ee"/>
        </g>
      </svg>`;

    case 'box_jump':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- 24" Plyo Box -->
        <rect x="114" y="64" width="46" height="40" rx="5" fill="#1e293b" stroke="#c8ff2e" stroke-width="2.5"/>
        <text x="137" y="89" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700">24"</text>
        <g class="anim-box-jump">
          <circle cx="72" cy="40" r="8" fill="#e2e8f0"/>
          <line x1="72" y1="48" x2="72" y2="74" stroke="#e2e8f0" stroke-width="5.5" stroke-linecap="round"/>
          <polyline points="72,54 88,46" fill="none" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
          <polyline points="72,74 80,88 74,102" fill="none" stroke="#c8ff2e" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>`;

    case 'pullup':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        <!-- Rig Bar -->
        <line x1="55" y1="18" x2="145" y2="18" stroke="#c8ff2e" stroke-width="5" stroke-linecap="round"/>
        <line x1="60" y1="18" x2="60" y2="108" stroke="#334155" stroke-width="4"/>
        <line x1="140" y1="18" x2="140" y2="108" stroke="#334155" stroke-width="4"/>
        <g class="anim-pullup">
          <!-- Arms attached near bar -->
          <polyline points="82,18 86,44 100,48" fill="none" stroke="#22d3ee" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="118,18 114,44 100,48" fill="none" stroke="#22d3ee" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- Head + Hollow Body -->
          <circle cx="100" cy="36" r="8.5" fill="#e2e8f0"/>
          <line x1="100" y1="45" x2="100" y2="76" stroke="#c8ff2e" stroke-width="6.5" stroke-linecap="round"/>
          <line x1="100" y1="76" x2="106" y2="102" stroke="#e2e8f0" stroke-width="5.5" stroke-linecap="round"/>
        </g>
      </svg>`;

    case 'ring_row':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Straps & Wooden Rings -->
        <line x1="108" y1="8" x2="108" y2="52" stroke="#64748b" stroke-width="2.5"/>
        <circle cx="108" cy="57" r="7" fill="none" stroke="#fbbf24" stroke-width="3.5"/>
        <g class="anim-ring-row">
          <!-- Rigid angled plank body -->
          <circle cx="76" cy="58" r="8.5" fill="#e2e8f0"/>
          <line x1="83" y1="64" x2="146" y2="101" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
          <!-- Pulling arm -->
          <line x1="92" y1="69" x2="108" y2="57" stroke="#c8ff2e" stroke-width="5.5" stroke-linecap="round"/>
        </g>
      </svg>`;

    case 'pushup_dip':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Low rings -->
        <line x1="128" y1="10" x2="128" y2="86" stroke="#475569" stroke-width="2"/>
        <circle cx="128" cy="91" r="6" fill="none" stroke="#fbbf24" stroke-width="3"/>
        <g class="anim-pushup">
          <!-- Rigid Plank -->
          <circle cx="144" cy="60" r="8.5" fill="#e2e8f0"/>
          <line x1="136" y1="65" x2="62" y2="98" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
          <!-- Pressing Arm -->
          <line x1="128" y1="69" x2="128" y2="92" stroke="#c8ff2e" stroke-width="5.5" stroke-linecap="round"/>
        </g>
      </svg>`;

    case 'overhead_press':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Standing / Half-kneeling athlete -->
        <circle cx="100" cy="40" r="8.5" fill="#e2e8f0"/>
        <line x1="100" y1="49" x2="100" y2="78" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
        <line x1="100" y1="78" x2="90" y2="102" stroke="#94a3b8" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="100" y1="78" x2="112" y2="102" stroke="#94a3b8" stroke-width="5.5" stroke-linecap="round"/>
        <g class="anim-press">
          <line x1="92" y1="54" x2="88" y2="26" stroke="#c8ff2e" stroke-width="5.5" stroke-linecap="round"/>
          <line x1="108" y1="54" x2="112" y2="26" stroke="#c8ff2e" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="88" cy="20" r="6" fill="#22d3ee"/>
          <circle cx="112" cy="20" r="6" fill="#22d3ee"/>
        </g>
      </svg>`;

    case 'hinge':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Legs grounded -->
        <polyline points="94,68 98,86 94,102" fill="none" stroke="#94a3b8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Flat-spine pivoting torso + KB -->
        <g class="anim-hinge" style="transform-origin: 94px 68px">
          <line x1="94" y1="68" x2="122" y2="42" stroke="#c8ff2e" stroke-width="6.5" stroke-linecap="round"/>
          <circle cx="130" cy="35" r="8.5" fill="#e2e8f0"/>
          <line x1="114" y1="50" x2="126" y2="74" stroke="#22d3ee" stroke-width="5" stroke-linecap="round"/>
          <circle cx="128" cy="80" r="7" fill="#fbbf24"/>
        </g>
      </svg>`;

    case 'back_ext':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- 45° Back Extension Bench -->
        <line x1="54" y1="102" x2="96" y2="62" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
        <line x1="96" y1="62" x2="96" y2="102" stroke="#475569" stroke-width="4"/>
        <rect x="86" y="56" width="22" height="10" rx="4" fill="#22d3ee"/>
        <!-- Anchored Legs -->
        <line x1="58" y1="96" x2="96" y2="60" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/>
        <!-- Neutral Spine Hinged Torso -->
        <g class="anim-back-ext" style="transform-origin: 96px 60px">
          <line x1="96" y1="60" x2="136" y2="34" stroke="#c8ff2e" stroke-width="6.5" stroke-linecap="round"/>
          <circle cx="144" cy="29" r="8.5" fill="#e2e8f0"/>
        </g>
      </svg>`;

    case 'core_floor':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        <!-- Floor mat -->
        <rect x="30" y="96" width="140" height="8" rx="4" fill="#1e293b"/>
        <!-- Supine torso glued to mat -->
        <circle cx="56" cy="86" r="8" fill="#e2e8f0"/>
        <line x1="65" y1="90" x2="112" y2="90" stroke="#34d399" stroke-width="6.5" stroke-linecap="round"/>
        <!-- Alternating Dead-Bug / Core Arm & Leg -->
        <g class="anim-core-arm" style="transform-origin: 76px 88px">
          <line x1="76" y1="88" x2="76" y2="56" stroke="#22d3ee" stroke-width="5" stroke-linecap="round"/>
        </g>
        <g class="anim-core-leg" style="transform-origin: 112px 90px">
          <polyline points="112,90 128,66 154,66" fill="none" stroke="#c8ff2e" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>`;

    case 'hanging_core':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        <!-- Stall Bars -->
        <line x1="80" y1="14" x2="80" y2="108" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
        <line x1="70" y1="26" x2="90" y2="26" stroke="#475569" stroke-width="3"/>
        <line x1="70" y1="48" x2="90" y2="48" stroke="#475569" stroke-width="3"/>
        <line x1="70" y1="70" x2="90" y2="70" stroke="#475569" stroke-width="3"/>
        <line x1="70" y1="92" x2="90" y2="92" stroke="#475569" stroke-width="3"/>
        <!-- Hanging Torso -->
        <line x1="88" y1="18" x2="92" y2="44" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="96" cy="36" r="8" fill="#e2e8f0"/>
        <line x1="94" y1="44" x2="94" y2="72" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
        <!-- Raising Legs -->
        <g class="anim-leg-raise" style="transform-origin: 94px 72px">
          <polyline points="94,72 118,72 126,90" fill="none" stroke="#c8ff2e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>`;

    case 'carry_pallof':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Tall Upright Spine -->
        <g class="anim-carry">
          <circle cx="100" cy="24" r="8.5" fill="#e2e8f0"/>
          <line x1="100" y1="33" x2="100" y2="68" stroke="#34d399" stroke-width="6.5" stroke-linecap="round"/>
          <line x1="100" y1="68" x2="90" y2="102" stroke="#e2e8f0" stroke-width="5.5" stroke-linecap="round"/>
          <line x1="100" y1="68" x2="112" y2="102" stroke="#e2e8f0" stroke-width="5.5" stroke-linecap="round"/>
          <!-- Heavy KB at one side -->
          <line x1="108" y1="40" x2="114" y2="66" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="116" cy="74" r="8" fill="#c8ff2e"/>
        </g>
      </svg>`;

    case 'rower':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Concept2 Monorail & Flywheel -->
        <line x1="42" y1="90" x2="152" y2="90" stroke="#475569" stroke-width="4" stroke-linecap="round"/>
        <circle cx="156" cy="80" r="14" fill="#1e293b" stroke="#22d3ee" stroke-width="3"/>
        <g class="anim-rower">
          <circle cx="88" cy="40" r="8" fill="#e2e8f0"/>
          <line x1="88" y1="48" x2="96" y2="78" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
          <polyline points="96,78 122,74 134,88" fill="none" stroke="#c8ff2e" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="94" y1="56" x2="136" y2="66" stroke="#22d3ee" stroke-width="4.5" stroke-linecap="round"/>
        </g>
      </svg>`;

    case 'air_bike':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Fan Wheel + Frame -->
        <circle cx="136" cy="76" r="20" fill="#1e293b" stroke="#22d3ee" stroke-width="3"/>
        <line x1="76" y1="86" x2="136" y2="76" stroke="#475569" stroke-width="4"/>
        <!-- Upright Rider -->
        <circle cx="84" cy="30" r="8" fill="#e2e8f0"/>
        <line x1="84" y1="38" x2="82" y2="68" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
        <g class="anim-bike-arms" style="transform-origin: 84px 44px">
          <line x1="84" y1="44" x2="122" y2="48" stroke="#c8ff2e" stroke-width="5" stroke-linecap="round"/>
          <line x1="122" y1="36" x2="126" y2="74" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/>
        </g>
        <g class="anim-bike-legs" style="transform-origin: 82px 68px">
          <polyline points="82,68 102,82 96,98" fill="none" stroke="#c8ff2e" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>`;

    case 'rope_battle':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <!-- Athlete quarter squat -->
        <circle cx="56" cy="38" r="8" fill="#e2e8f0"/>
        <line x1="56" y1="46" x2="54" y2="74" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
        <polyline points="54,74 64,88 58,102" fill="none" stroke="#94a3b8" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="58" y1="54" x2="78" y2="64" stroke="#22d3ee" stroke-width="5" stroke-linecap="round"/>
        <!-- Animated Battle Rope Waves -->
        <path class="anim-rope-wave" d="M 78 64 Q 98 40 118 64 T 158 64 T 182 88" fill="none" stroke="#c8ff2e" stroke-width="5" stroke-linecap="round"/>
      </svg>`;

    case 'burpee':
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        ${floor}
        <g class="anim-burpee">
          <circle cx="100" cy="30" r="8.5" fill="#e2e8f0"/>
          <line x1="100" y1="39" x2="100" y2="70" stroke="#c8ff2e" stroke-width="6" stroke-linecap="round"/>
          <line x1="100" y1="46" x2="86" y2="24" stroke="#22d3ee" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="100" y1="46" x2="114" y2="24" stroke="#22d3ee" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="100" y1="70" x2="90" y2="100" stroke="#e2e8f0" stroke-width="5.5" stroke-linecap="round"/>
          <line x1="100" y1="70" x2="110" y2="100" stroke="#e2e8f0" stroke-width="5.5" stroke-linecap="round"/>
        </g>
      </svg>`;

    case 'stretch_hang':
    default:
      return `<svg viewBox="0 0 200 120" class="ex-svg">
        <!-- Overhead Bar -->
        <line x1="60" y1="16" x2="140" y2="16" stroke="#34d399" stroke-width="5" stroke-linecap="round"/>
        <g class="anim-hang">
          <line x1="88" y1="16" x2="94" y2="42" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="112" y1="16" x2="106" y2="42" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="100" cy="36" r="8" fill="#e2e8f0"/>
          <line x1="100" y1="44" x2="100" y2="78" stroke="#34d399" stroke-width="6" stroke-linecap="round"/>
          <line x1="100" y1="78" x2="96" y2="106" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
          <line x1="100" y1="78" x2="104" y2="106" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
        </g>
      </svg>`;
  }
}
