// 4-Phase Progressive CrossFit & Overall Athleticism Program
// Calibrated starting point:
// - 3–5 strict pull-ups (plus resistance bands available)
// - Dull lower-back ache/tightness from sitting -> mandatory spine armor & gradual posterior loading
// - 45-minute ideal session length (supports 30 / 45 / 60 min scaling)
// - Goal: athletic look, healthy back, run/swim readiness, head-to-head in any CrossFit class

export const PHASES = [
  {
    id: 1,
    name: 'Phase 1: Rebuild & Spine Armor',
    shortName: 'Phase 1',
    weeks: 'Weeks 1–4',
    targetSessions: 12,
    rpeTarget: '6.5 – 7.5 / 10',
    pullupGoal: '3–5 -> 6–8 strict pull-ups',
    squatGoal: 'Pain-free full-depth Tempo Goblet -> light Double KB Front Squat',
    backFocus: 'Daily McGill Big 3 + 45° Back Extension Isometrics + zero fatigued spinal flexion',
    summary: 'Rebuild aerobic base, erase sitting stiffness, groove strict pull-ups & deep squats, and finish every 45-min session feeling energized rather than wrecked.',
    levelUpCriteria: [
      'Complete at least 12 sessions in Phase 1',
      'Lower back feels Green on 4+ of your last 5 workouts',
      'Hit 6+ crisp strict pull-ups from dead hang',
      'Hold 45 sec neutral Sorensen back extension without lumbar cramping'
    ]
  },
  {
    id: 2,
    name: 'Phase 2: Engine & Strength Builder',
    shortName: 'Phase 2',
    weeks: 'Weeks 5–10',
    targetSessions: 20,
    rpeTarget: '7.5 – 8 / 10',
    pullupGoal: '6–8 -> 10–12 strict pull-ups',
    squatGoal: 'Double 16–20 kg KB Front Squats & Sandbag Bear-Hug Squats',
    backFocus: 'Loaded hip extensions, heavy suitcase carries, controlled KB swings & sandbag carries',
    summary: 'Add real strength and lean athletic muscle with double KBs, rings, and sandbags while building true CrossFit pacing across 12–16 min metcons.',
    levelUpCriteria: [
      'Complete 18+ sessions in Phase 2',
      'Hit 10 strict dead-hang pull-ups + 5 strict ring dips (or low ring push-ups 3x12)',
      'Complete Double 16–20 kg KB Front Squat 4x8 below parallel',
      'Row 2000 m comfortably under 8:00 with clean posture'
    ]
  },
  {
    id: 3,
    name: 'Phase 3: CrossFit Class Ready',
    shortName: 'Phase 3',
    weeks: 'Weeks 11–18',
    targetSessions: 24,
    rpeTarget: '8 – 8.5 / 10',
    pullupGoal: '10–12+ strict + Chest-to-Bar / Kipping rhythm',
    squatGoal: 'Heavy Double KB / Sandbag or optional FitX Main-Floor Barbell Squats',
    backFocus: 'High-output bracing under fatigue (sandbag cleans, toes-to-bar, box jumps, threshold rows)',
    summary: 'Unlock advanced CrossFit gymnastics (rope climbs, toes-to-bar, ring dips, wall walks), classic benchmark WODs, and optional main-floor barbell work.',
    levelUpCriteria: [
      'Complete 20+ sessions in Phase 3',
      'Own Rope Climbs (J-hook), 10+ unbroken Toes-to-Bar or strict leg raises, and 24" Box Jumps',
      'Complete adapted Cindy (15+ rounds) and Helen-style metcon at strong class pace',
      'Hold strong 5K run / 1000 m swim / 2K Row < 7:30 aerobic capacity'
    ]
  },
  {
    id: 4,
    name: 'Phase 4: Head-to-Head Competitor',
    shortName: 'Phase 4',
    weeks: 'Weeks 19+',
    targetSessions: 30,
    rpeTarget: '8.5 – 9.5 / 10',
    pullupGoal: '15+ strict + Dip-Belt Weighted Pull-Ups (+10–20 kg)',
    squatGoal: 'Competitive Rx loading (Heavy KB/Sandbag or Barbell)',
    backFocus: 'Resilient posterior chain under heavy loads, sprints, and Rx benchmark intensity',
    summary: 'Walk into any CrossFit box anywhere in the world and go head-to-head on Rx workouts, while maintaining an athletic physique, strong back, and run/swim engine.',
    levelUpCriteria: [
      'Weighted strict pull-ups (+10–20 kg on dip belt) for crisp reps',
      'Sub-7:15 2K Concept2 Row & 100+ cal / 10 min Air Bike',
      'Confident Rx pacing in mixed-modal hero & benchmark WODs',
      'Maintain pain-free spine hygiene year-round'
    ]
  }
];

// Helper to build consistent 4-block 45-minute sessions per archetype & phase
export const ARCHETYPES = {
  A1: {
    id: 'A1',
    code: 'Legs & Squats',
    shortTitle: 'Legs & Squats',
    title: 'Legs, Squats & Conditioning',
    focusKey: 'legs',
    primaryMuscles: ['legs'],
    secondaryMuscles: ['back_pull', 'cardio_core'],
    pillar: true,
    category: 'Legs + Strength',
    color: 'accent',
    fatigueTags: ['quads', 'pull', 'grip', 'metcon'],
    athleticCarryover: 'Builds deep squats, strong legs for running, pull-up control, and CrossFit stamina.',
    phases: {
      1: {
        rpe: 'RPE 6.5–7 (Crisp form, leave 2 reps in the tank)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Activation', title: 'Lower-Back Armor & Squat Prep', minutes: 7,
            format: '2 smooth rounds — no rushing',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up & Spine Armor' },
            items: [
              { exId: 'mcgill_big3', rx: '3–4 reps x 8s hold each' },
              { exId: 'shoulder_band_prep', rx: '15 band pull-aparts + 6 scap pull-ups' },
              { exId: 'goblet_squat', rx: '6 slow pry squats (light KB, 3s pause at bottom)' }
            ]
          },
          {
            id: 'B', label: 'Block B • Strength Superset', title: 'Squat + Strict Pull-Up Builder', minutes: 16,
            format: 'EMOM 16 (Alternate Odd / Even minutes — 8 rounds each)',
            timer: { mode: 'emom', intervalSec: 60, rounds: 16, label: 'EMOM 16: Squat & Strict Pull' },
            items: [
              { exId: 'goblet_squat', rx: 'Odd min: 6–8 reps (3-1-1 tempo, moderate KB)' },
              { exId: 'strict_pullup_cluster', rx: 'Even min: 2 strict reps (clean dead hang, never to failure!)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Conditioning', title: 'FitX Turnecke Aerobic Couplet', minutes: 16,
            format: '14-min AMRAP (Steady conversational-hard pace, nasal/controlled breathing)',
            timer: { mode: 'amrap', seconds: 840, label: '14-Min AMRAP Couplet' },
            items: [
              { exId: 'c2_rower_z2', rx: '250 m crisp Row (22–24 spm, tall spine)' },
              { exId: 'wall_ball', rx: '10 Wall Balls (light/med ball, smooth depth)' },
              { exId: 'ring_row', rx: '10 Wooden Ring Rows (body rigid like plank)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Lumbar Traction & Hip Openers', minutes: 6,
            format: '2 gentle rounds + slow nasal exhales',
            timer: { mode: 'countdown', seconds: 360, label: 'Decompression & Mobility' },
            items: [
              { exId: 'back_ext_iso', rx: '2 x 25 sec neutral Sorensen hold' },
              { exId: 'spine_decompression', rx: '2 x 30 sec rig dead hang + 90/90 hips' }
            ]
          }
        ]
      },
      2: {
        rpe: 'RPE 7.5–8 (Controlled heavy legs, steady engine)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Activation', title: 'Core Brace & Hip Opener', minutes: 7,
            format: '2 crisp rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '2 x 8/side slow exhale' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 8 scap pull-ups' },
              { exId: 'cossack_squat', rx: '2 x 6/side bodyweight or TRX-assisted' }
            ]
          },
          {
            id: 'B', label: 'Block B • Strength Superset', title: 'Double KB Squat + Pull-Up Volume', minutes: 17,
            format: 'Every 2:00 x 8 rounds (Alternate A / B — 4 sets each)',
            timer: { mode: 'emom', intervalSec: 120, rounds: 8, label: 'E2MOM x8: Front Squat & Pull-Ups' },
            items: [
              { exId: 'double_kb_front_squat', rx: 'Set A: 8 reps (2 moderate-heavy KBs, 2s down)' },
              { exId: 'strict_pullup_cluster', rx: 'Set B: 4–5 strict pull-ups + immediate 4 banded strict reps' }
            ]
          },
          {
            id: 'C', label: 'Block C • Conditioning', title: 'Legs & Lungs CrossFit Triplet', minutes: 16,
            format: '4 Rounds For Time (15-min cap)',
            timer: { mode: 'fortime', seconds: 900, label: '4 RFT (15m Cap)' },
            items: [
              { exId: 'c2_rower_intervals', rx: '350 m strong Row (24–26 spm)' },
              { exId: 'wall_ball', rx: '15 Wall Balls (unbroken or 8/7)' },
              { exId: 'box_step_up', rx: '12 alternating 24" Box Step-Ups (or low box jumps)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Core Lock & Spine Reset', minutes: 5,
            format: 'Slow cooldown',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'pallof_press', rx: '2 x 10/side slow anti-rotation press' },
              { exId: 'spine_decompression', rx: '45 sec hang + hip flexor couch stretch' }
            ]
          }
        ]
      },
      3: {
        rpe: 'RPE 8–8.5 (Class-ready pacing, crisp unbroken sets)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Activation', title: 'Brace, Hips & Pulling Primer', minutes: 7,
            format: '2 dynamic rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'mcgill_big3', rx: '1 crisp circuit (8s holds)' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 8 kip/scap swings' },
              { exId: 'goblet_squat', rx: '2 x 6 explosive squats' }
            ]
          },
          {
            id: 'B', label: 'Block B • Strength', title: 'Heavy Front Squat + Strict Pull-Up Strength', minutes: 17,
            format: '5 Working Sets on a 3:00 clock (Superset)',
            timer: { mode: 'emom', intervalSec: 180, rounds: 5, label: 'E3MOM x5: Heavy Squat + Pull' },
            items: [
              { exId: 'double_kb_front_squat', rx: '6 heavy reps (or Barbell Front/Back Squat 5x5 if FitX+Barbell ON)' },
              { exId: 'strict_pullup_cluster', rx: '5–7 strict pull-ups (chest-to-bar intent)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Metcon', title: 'CrossFit Class Couplet ("Kelly-Lite")', minutes: 16,
            format: '15-min AMRAP — target 5+ rounds',
            timer: { mode: 'amrap', seconds: 900, label: '15-Min AMRAP' },
            items: [
              { exId: 'c2_rower_intervals', rx: '300 m Row (strong race split)' },
              { exId: 'wall_ball', rx: '18 Wall Balls (9 kg target)' },
              { exId: 'box_jump', rx: '12 x 24" Box Jumps (step down)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Spine & Quad Flush', minutes: 5,
            format: 'Easy nasal recovery',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '2 x 40 sec dead hang + couch stretch + 90/90 hips' }
            ]
          }
        ]
      },
      4: {
        rpe: 'RPE 8.5–9 (Head-to-head Rx intensity)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Activation', title: 'Fast Athletic Primer', minutes: 7,
            format: '2 quick rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '10/side loaded' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 10 hollow-arch kips' },
              { exId: 'cossack_squat', rx: '6/side loaded light KB' }
            ]
          },
          {
            id: 'B', label: 'Block B • Strength', title: 'Heavy Squat + Dip-Belt Weighted Pull-Ups', minutes: 18,
            format: '5 Working Sets — Every 3:15',
            timer: { mode: 'emom', intervalSec: 195, rounds: 5, label: 'E3:15 x5: Heavy Squat & Weighted Pull' },
            items: [
              { exId: 'sandbag_squat', rx: '6 heavy Bear-Hug/Shoulder Squats (or Barbell Squat 5x4 @ 80–85%)' },
              { exId: 'weighted_pullup', rx: '4–5 Weighted Strict Pull-Ups (dip belt + 5–15 kg plate)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Metcon', title: 'Rx CrossFit Class Sprint ("Fran / Wall-Ball Mashup")', minutes: 15,
            format: '21-15-9 For Time (12-min cap)',
            timer: { mode: 'fortime', seconds: 720, label: '21-15-9 For Time' },
            items: [
              { exId: 'kb_thruster', rx: '21-15-9 Double KB Thrusters (or 43 kg Barbell Thrusters)' },
              { exId: 'banded_pullup', rx: '21-15-9 Unassisted Pull-Ups / Chest-to-Bar' },
              { exId: 'air_bike_intervals', rx: '15-12-9 Cal Air Bike buy-out each round' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Spine Traction & Down-Regulation', minutes: 5,
            format: 'Cool down heart rate',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '60 sec stall-bar hang + couch stretch + 2 min slow nasal breathing' }
            ]
          }
        ]
      }
    }
  },

  A2: {
    id: 'A2',
    code: 'Cardio & Core',
    shortTitle: 'Cardio & Back Care',
    title: 'Cardio Engine, Core & Back Armor',
    focusKey: 'cardio_core',
    primaryMuscles: ['cardio_core'],
    secondaryMuscles: ['push'],
    pillar: false,
    category: 'Cardio + Back Care',
    color: 'cyan',
    fatigueTags: ['aerobic', 'push', 'core'],
    athleticCarryover: 'Builds running & swimming stamina while actively strengthening and soothing your lower back.',
    phases: {
      1: {
        rpe: 'RPE 6–7 (Zero lower-back strain; leave feeling better than you walked in)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine Hygiene', title: 'McGill Core & Glute Wake-Up', minutes: 7,
            format: '2 smooth rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Spine Warm-Up' },
            items: [
              { exId: 'mcgill_big3', rx: '4 reps x 8s hold each' },
              { exId: 'glute_bridge', rx: '2 x 12 slow bridges (2s squeeze at top)' }
            ]
          },
          {
            id: 'B', label: 'Block B • Aerobic Base', title: 'Dual-Erg Zone 2 Engine (Run/Swim Transfer)', minutes: 18,
            format: '18-min Continuous Aerobic Flow (Switch erg every 3 min — conversational Zone 2!)',
            timer: { mode: 'emom', intervalSec: 180, rounds: 6, label: '18-Min Zone 2 Erg Switch (6x3m)' },
            items: [
              { exId: 'c2_rower_z2', rx: '3 min smooth Concept2 Row (20–22 spm, tall back)' },
              { exId: 'air_bike_z2', rx: '3 min smooth Air Bike (50–55 RPM, upright chest)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Armor & Push', title: 'Back Extension, Rings Push & Suitcase Carry', minutes: 15,
            format: '3 Quality Rounds — Rest 60 sec between rounds',
            timer: { mode: 'countdown', seconds: 900, label: 'Armor & Push Circuit (15m)' },
            items: [
              { exId: 'back_ext_iso', rx: '30 sec neutral 45° Back Extension Hold' },
              { exId: 'ring_pushup', rx: '8–10 crisp Ring Push-Ups (incline if needed)' },
              { exId: 'suitcase_carry', rx: '25 m/side heavy KB Suitcase Carry (shoulders level!)' },
              { exId: 'pallof_press', rx: '10/side Banded Pallof Press (2s pause)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Hang & Hip Mobility', minutes: 5,
            format: 'Relaxed mobility',
            timer: { mode: 'countdown', seconds: 300, label: 'Mobility' },
            items: [
              { exId: 'spine_decompression', rx: '2 x 30 sec hang + thoracic open-books + 90/90 hips' }
            ]
          }
        ]
      },
      2: {
        rpe: 'RPE 7 (Strong aerobic output + iron-clad trunk)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine Hygiene', title: 'Core & Shoulder Prep', minutes: 6,
            format: '2 crisp rounds',
            timer: { mode: 'countdown', seconds: 360, label: 'Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '2 x 8/side' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 30s ring support hold' }
            ]
          },
          {
            id: 'B', label: 'Block B • Aerobic Intervals', title: 'Aerobic Power Erg Builder', minutes: 20,
            format: '5 Rounds: 3:00 Steady-Strong Work / 1:00 Easy Spin (Alternate Rower & Air Bike)',
            timer: { mode: 'intervals', workSec: 180, restSec: 60, rounds: 5, label: '5 x 3m Work / 1m Easy' },
            items: [
              { exId: 'c2_rower_z2', rx: 'Rounds 1, 3, 5: Concept2 Row @ Zone 2–3 (22–24 spm)' },
              { exId: 'air_bike_z2', rx: 'Rounds 2, 4: Air Bike @ steady aerobic push (55–62 RPM)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Armor & Push', title: 'Posterior Chain, Ring Dips & Carries', minutes: 14,
            format: '3 Quality Rounds',
            timer: { mode: 'countdown', seconds: 840, label: 'Armor & Rings Circuit' },
            items: [
              { exId: 'back_ext_reps', rx: '12 slow Controlled Back Extensions (bodyweight or +5–10 kg plate)' },
              { exId: 'ring_dip', rx: '6–8 Ring Dips (banded if needed) or Low Ring Push-Ups' },
              { exId: 'suitcase_carry', rx: '30 m/side Heavy Suitcase Carry' },
              { exId: 'hanging_knee_raise', rx: '10 strict Stall-Bar Knee Raises' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Lumbar & Thoracic Reset', minutes: 5,
            format: 'Slow cooldown',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '45 sec hang + couch stretch + calf stretch' }
            ]
          }
        ]
      },
      3: {
        rpe: 'RPE 7.5 (High aerobic capacity + weighted trunk armor)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine Hygiene', title: 'Core & Ring Prep', minutes: 6,
            format: '2 quick rounds',
            timer: { mode: 'countdown', seconds: 360, label: 'Warm-Up' },
            items: [
              { exId: 'mcgill_big3', rx: '1 crisp circuit' },
              { exId: 'ring_dip', rx: '2 x 20s Rings-Turned-Out Support Hold' }
            ]
          },
          {
            id: 'B', label: 'Block B • Aerobic Capacity', title: 'Run/Swim-Transfer Engine (20-Min EMOM)', minutes: 20,
            format: '20-min EMOM (5 rounds of 4 minutes — crisp sustainable pace)',
            timer: { mode: 'emom', intervalSec: 60, rounds: 20, label: '20-Min Engine EMOM' },
            items: [
              { exId: 'c2_rower_z2', rx: 'Min 1: 16–20 Cal Concept2 Row (tall posture)' },
              { exId: 'air_bike_z2', rx: 'Min 2: 14–16 Cal Air Bike' },
              { exId: 'ring_dip', rx: 'Min 3: 6–10 Strict Ring Dips (or Push-Ups)' },
              { exId: 'hanging_knee_raise', rx: 'Min 4: 10–12 Stall-Bar Straight-Leg Raises' }
            ]
          },
          {
            id: 'C', label: 'Block C • Spine Armor', title: 'Loaded Posterior & Anti-Lateral Trunk', minutes: 14,
            format: '3 Quality Rounds',
            timer: { mode: 'countdown', seconds: 840, label: 'Spine Armor Block' },
            items: [
              { exId: 'back_ext_reps', rx: '12 reps hugging 10–15 kg plate (2s pause at flat line)' },
              { exId: 'suitcase_carry', rx: '35 m/side Heavy KB (24–32 kg) Suitcase Carry' },
              { exId: 'pallof_press', rx: '12/side Banded Pallof Press' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Mobility Flush', minutes: 5,
            format: 'Easy nasal breathing',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + 90/90 hips + thoracic extension on stability ball' }
            ]
          }
        ]
      },
      4: {
        rpe: 'RPE 7.5–8 (Elite aerobic base + weighted gymnastics & steel spine)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine Hygiene', title: 'Rapid Core & Shoulder Primer', minutes: 6,
            format: '2 rounds',
            timer: { mode: 'countdown', seconds: 360, label: 'Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '10/side loaded' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 30s RTO Ring Support' }
            ]
          },
          {
            id: 'B', label: 'Block B • Aerobic Engine', title: 'Dual-Erg Aerobic Power Cruise', minutes: 20,
            format: '4 Rounds: 4:00 Strong Aerobic (Zone 3) / 1:00 Easy Recovery',
            timer: { mode: 'intervals', workSec: 240, restSec: 60, rounds: 4, label: '4 x 4m Aerobic Power' },
            items: [
              { exId: 'c2_rower_z2', rx: 'Rds 1 & 3: 1000 m+ pace Row (controlled strong stroke)' },
              { exId: 'air_bike_z2', rx: 'Rds 2 & 4: High-aerobic Air Bike (62–68 RPM)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Armor & Weighted Rings', title: 'Steel Back + Weighted Ring Dips', minutes: 14,
            format: '3 Heavy Quality Rounds',
            timer: { mode: 'countdown', seconds: 840, label: 'Armor & Dips' },
            items: [
              { exId: 'back_ext_reps', rx: '12 reps hugging 20 kg FitX plate (strict hip drive)' },
              { exId: 'ring_dip', rx: '8–10 Strict Ring Dips (add dip belt plate if ready!)' },
              { exId: 'suitcase_carry', rx: '40 m/side Heavy Offset Carry (KB rack + KB suitcase)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Full Spine Reset', minutes: 5,
            format: 'Recovery breathing',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + couch stretch + thoracic roll' }
            ]
          }
        ]
      }
    }
  },

  A3: {
    id: 'A3',
    code: 'Push & Shoulders',
    shortTitle: 'Push & Shoulders',
    title: 'Push, Shoulders & Hip Power',
    focusKey: 'push',
    primaryMuscles: ['push'],
    secondaryMuscles: ['legs'],
    pillar: true,
    category: 'Push + Power',
    color: 'amber',
    fatigueTags: ['hinge', 'shoulders', 'metcon'],
    athleticCarryover: 'Builds strong shoulders, pushing power, hip drive, and classic CrossFit triplet conditioning.',
    phases: {
      1: {
        rpe: 'RPE 6.5–7 (Groove pain-free hip hinge — NEVER round lumbar)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Hinge Prep', title: 'Glutes, Dead Bugs & Hinge Patterning', minutes: 7,
            format: '2 controlled rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Hinge Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '8/side slow exhale' },
              { exId: 'glute_bridge', rx: '12 reps (3s squeeze at top)' },
              { exId: 'shoulder_band_prep', rx: '15 band pull-aparts + 8 light KB hinges' }
            ]
          },
          {
            id: 'B', label: 'Block B • Strength Superset', title: 'Controlled Hinge + Half-Kneeling Press', minutes: 16,
            format: '4 Quality Sets — Every 4:00 (unhurried, perfect spinal neutrality)',
            timer: { mode: 'emom', intervalSec: 240, rounds: 4, label: 'E4MOM x4: RDL + Kneeling Press' },
            items: [
              { exId: 'kb_rdl', rx: '8–10 reps (3 sec lowering, board-flat spine!)' },
              { exId: 'half_kneeling_kb_press', rx: '8 reps / arm (back glute squeezed, ribs down)' }
            ]
          },
          {
            id: 'C', label: 'Block C • CrossFit Triplet', title: 'Back-Friendly Turnecke Triplet', minutes: 16,
            format: '12-min AMRAP — Smooth sustainable rhythm',
            timer: { mode: 'amrap', seconds: 720, label: '12-Min Triplet AMRAP' },
            items: [
              { exId: 'air_bike_intervals', rx: '10–12 Cal Air Bike (tall torso)' },
              { exId: 'box_step_up', rx: '10 alternating Box Step-Ups' },
              { exId: 'pushup_standard', rx: '8–10 Strict / Bench-Incline Push-Ups' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Hamstring & Spine Unload', minutes: 6,
            format: 'Easy mobility',
            timer: { mode: 'countdown', seconds: 360, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '2 x 30s hang + 90/90 hips + gentle hamstring floss' }
            ]
          }
        ]
      },
      2: {
        rpe: 'RPE 7.5–8 (Crisp hip snap + strong overhead lockout)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Hinge Prep', title: 'Core & Posterior Activation', minutes: 7,
            format: '2 rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'mcgill_big3', rx: '1 circuit (8s holds)' },
              { exId: 'glute_bridge', rx: '10/leg single-leg bridge' },
              { exId: 'shoulder_band_prep', rx: '15 band pull-aparts' }
            ]
          },
          {
            id: 'B', label: 'Block B • Strength Superset', title: 'Double KB RDL + Double KB Push Press', minutes: 16,
            format: '4 Sets — Every 4:00',
            timer: { mode: 'emom', intervalSec: 240, rounds: 4, label: 'E4MOM x4: Hinge + Push Press' },
            items: [
              { exId: 'kb_rdl', rx: '8 reps heavy Double KB RDL (crisp flat back)' },
              { exId: 'double_kb_push_press', rx: '8 reps Double KB Push Press (vertical dip, tight ribs)' }
            ]
          },
          {
            id: 'C', label: 'Block C • CrossFit Triplet', title: 'Turnecke "Helen-Inspired" WOD', minutes: 17,
            format: '3 Rounds For Time (15-min cap)',
            timer: { mode: 'fortime', seconds: 900, label: '3 RFT Helen-Style' },
            items: [
              { exId: 'c2_rower_intervals', rx: '400 m strong Row (substitute 400 m run when outdoors!)' },
              { exId: 'kb_swing', rx: '15 Russian KB Swings (crisp hip snap, stop if back fatigues)' },
              { exId: 'banded_pullup', rx: '10–12 Banded Strict Pull-Ups (or 6 strict + 6 banded)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Spine & Lat Stretch', minutes: 5,
            format: 'Recovery',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '45s hang + stability ball thoracic stretch' }
            ]
          }
        ]
      },
      3: {
        rpe: 'RPE 8–8.5 (Explosive hip power + high-output CrossFit triplet)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Hinge Prep', title: 'Dynamic Posterior & Overhead Prep', minutes: 7,
            format: '2 crisp rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '8/side loaded' },
              { exId: 'glute_bridge', rx: '12 Stability Ball Hamstring Curls' },
              { exId: 'kb_swing', rx: '10 crisp warm-up KB swings' }
            ]
          },
          {
            id: 'B', label: 'Block B • Strength & Power', title: 'Sandbag Clean / Deadlift + Push Jerk', minutes: 17,
            format: '5 Sets — Every 3:15',
            timer: { mode: 'emom', intervalSec: 195, rounds: 5, label: 'E3:15 x5: Power Hinge + Overhead' },
            items: [
              { exId: 'sandbag_clean', rx: '5 heavy Sandbag Ground-to-Shoulder (or Barbell Power Clean/Deadlift 5x5)' },
              { exId: 'double_kb_push_press', rx: '6 heavy Double KB Push Jerks (or Barbell Push Press)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Metcon', title: 'CrossFit Engine + Hinge Triplet', minutes: 16,
            format: '14-min AMRAP',
            timer: { mode: 'amrap', seconds: 840, label: '14-Min Triplet AMRAP' },
            items: [
              { exId: 'air_bike_intervals', rx: '15 Cal Air Bike' },
              { exId: 'kb_swing', rx: '15 Russian KB Swings (20–24 kg)' },
              { exId: 'burpee_stepback', rx: '10 crisp Athletic Burpees' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Spine Traction', minutes: 5,
            format: 'Easy nasal cooldown',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + 90/90 hips + couch stretch' }
            ]
          }
        ]
      },
      4: {
        rpe: 'RPE 8.5–9 (Rx CrossFit power & speed)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Power Prep', title: 'CNS & Hinge Primer', minutes: 7,
            format: '2 crisp rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'mcgill_big3', rx: '1 fast circuit' },
              { exId: 'kb_swing', rx: '2 x 10 snappy swings' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + overhead brace' }
            ]
          },
          {
            id: 'B', label: 'Block B • Heavy Complex', title: 'Heavy Odd-Object / Barbell Power Complex', minutes: 18,
            format: '6 Rounds — Every 3:00',
            timer: { mode: 'emom', intervalSec: 180, rounds: 6, label: 'E3MOM x6: Power Complex' },
            items: [
              { exId: 'sandbag_clean', rx: '4 Heavy Sandbag Cleans (or Barbell Clean & Jerk 3-rep complex)' },
              { exId: 'double_kb_push_press', rx: '6 Heavy Push Jerks (or Wall Walks x 3)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Metcon', title: 'Rx "Helen" FitX Edition', minutes: 15,
            format: '3 Rounds For Time (Target sub-11:00!)',
            timer: { mode: 'fortime', seconds: 840, label: '3 RFT Rx Helen-FitX' },
            items: [
              { exId: 'c2_rower_intervals', rx: '500 m hard Row (or 400 m fast run)' },
              { exId: 'kb_swing', rx: '21 KB Swings (24 kg Rx)' },
              { exId: 'banded_pullup', rx: '12 Unassisted Pull-Ups (strict or kipping)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Post-WOD Decompression', minutes: 5,
            format: 'Slow cooldown',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + child’s pose + slow breathing' }
            ]
          }
        ]
      }
    }
  },

  A4: {
    id: 'A4',
    code: 'Back & Pull',
    shortTitle: 'Back & Pull-Ups',
    title: 'Back, Pull-Ups, Rings & Core',
    focusKey: 'back_pull',
    primaryMuscles: ['back_pull'],
    secondaryMuscles: ['cardio_core'],
    pillar: true,
    category: 'Back + Pulling',
    color: 'purple',
    fatigueTags: ['pull', 'push', 'unilateral-legs', 'grip'],
    athleticCarryover: 'Focuses on pull-ups, upper/lower back strength, climbing rope grip, and swimming pull endurance.',
    phases: {
      1: {
        rpe: 'RPE 6.5–7 (Skill mastery & joint-friendly unilateral legs)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Shoulder Prep', title: 'Scapula, Hips & Balance', minutes: 7,
            format: '2 smooth rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 6 scap pull-ups' },
              { exId: 'hollow_hold', rx: '2 x 20s Hollow Tuck Hold (low back glued to floor!)' },
              { exId: 'bosu_ankle_balance', rx: '25s/leg BOSU balance (running ankle armor)' }
            ]
          },
          {
            id: 'B', label: 'Block B • Skill & Unilateral Strength', title: 'Bulgarian Split Squats + Rope / Ring Pulls', minutes: 17,
            format: '4 Quality Sets — Every 4:00 (zero spine compression!)',
            timer: { mode: 'emom', intervalSec: 240, rounds: 4, label: 'E4MOM x4: Split Squat & Gymnastics' },
            items: [
              { exId: 'bulgarian_split_squat', rx: '8 reps / leg (bodyweight or light KB, 2s lower)' },
              { exId: 'rope_climb', rx: '4 Lay-to-Stand Climbing Rope Pulls (hand-over-hand!)' },
              { exId: 'ring_pushup', rx: '8 crisp Ring Push-Ups' }
            ]
          },
          {
            id: 'C', label: 'Block C • Skill EMOM', title: '16-Min Athletic Conditioning EMOM', minutes: 16,
            format: '16-min EMOM (4 rounds of 4 stations — smooth crisp reps)',
            timer: { mode: 'emom', intervalSec: 60, rounds: 16, label: '16-Min 4-Station EMOM' },
            items: [
              { exId: 'air_bike_intervals', rx: 'Min 1: 40s steady-brisk Air Bike' },
              { exId: 'banded_pullup', rx: 'Min 2: 5–6 Banded Strict Pull-Ups (or 10 Ring Rows)' },
              { exId: 'hanging_knee_raise', rx: 'Min 3: 8–10 Stall-Bar Strict Knee Raises' },
              { exId: 'battle_ropes', rx: 'Min 4: 25s crisp Battle Rope Waves (rest 35s)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Hips & Forearms Reset', minutes: 5,
            format: 'Gentle stretch',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '40s hang + couch stretch + wrist/forearm stretch' }
            ]
          }
        ]
      },
      2: {
        rpe: 'RPE 7.5–8 (Real gymnastic control + strong single-leg drive)',
        blocks: [
          {
            id: 'A', label: 'Block A • Prep', title: 'Hollow/Arch & Scap Activation', minutes: 7,
            format: '2 rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'hollow_hold', rx: '2 x 25s Hollow Hold' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 8 scap pull-ups' },
              { exId: 'cossack_squat', rx: '6/side deep lateral squats' }
            ]
          },
          {
            id: 'B', label: 'Block B • Strength & Skill', title: 'Loaded Split Squats + Strict Pull-Up & Ring Dip', minutes: 17,
            format: '4 Sets — Every 4:00',
            timer: { mode: 'emom', intervalSec: 240, rounds: 4, label: 'E4MOM x4: Gymnastics & Legs' },
            items: [
              { exId: 'bulgarian_split_squat', rx: '8/leg holding 2 moderate KBs' },
              { exId: 'strict_pullup_cluster', rx: '4–6 strict pull-ups (chin well over bar)' },
              { exId: 'ring_dip', rx: '6–8 Ring Dips (banded or strict)' }
            ]
          },
          {
            id: 'C', label: 'Block C • EMOM', title: '16-Min Gymnastics & Grit EMOM', minutes: 16,
            format: '16-min EMOM (4 rounds of 4 stations)',
            timer: { mode: 'emom', intervalSec: 60, rounds: 16, label: '16-Min Grit EMOM' },
            items: [
              { exId: 'battle_ropes', rx: 'Min 1: 35s hard Battle Rope Alternating Waves' },
              { exId: 'rope_climb', rx: 'Min 2: 5 Floor-to-Stand Rope Pulls (or 1–2 J-Hook practice climbs)' },
              { exId: 'hanging_knee_raise', rx: 'Min 3: 10–12 Stall-Bar Leg Raises' },
              { exId: 'box_step_up', rx: 'Min 4: 12 Loaded 24" Box Step-Ups' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Spine & Lat Release', minutes: 5,
            format: 'Cooldown',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '45s hang + hip flexor & lat stretch' }
            ]
          }
        ]
      },
      3: {
        rpe: 'RPE 8 (High-skill CrossFit gymnastics — Rope, T2B, Wall Walks, Rings)',
        blocks: [
          {
            id: 'A', label: 'Block A • Prep', title: 'Gymnastics Core & Shoulder Primer', minutes: 7,
            format: '2 rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'hollow_hold', rx: '2 x 15 Hollow Rocks' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 25s Ring Support Hold' }
            ]
          },
          {
            id: 'B', label: 'Block B • Skill & Unilateral Power', title: 'Heavy Split Squat + Rope Climbs + Wall Walks', minutes: 17,
            format: '4 Sets — Every 4:00',
            timer: { mode: 'emom', intervalSec: 240, rounds: 4, label: 'E4MOM x4: High-Skill Gymnastics' },
            items: [
              { exId: 'bulgarian_split_squat', rx: '8/leg heavy KBs (or single-leg pistol progressions)' },
              { exId: 'rope_climb', rx: '1–2 Full J-Hook Rope Climbs (or 3 seated-start pulls)' },
              { exId: 'wall_walk', rx: '3 strict Wall Walks (tight hollow core!)' }
            ]
          },
          {
            id: 'C', label: 'Block C • EMOM', title: '16-Min CrossFit Open Gymnastics EMOM', minutes: 16,
            format: '16-min EMOM (4 rounds)',
            timer: { mode: 'emom', intervalSec: 60, rounds: 16, label: '16-Min Open EMOM' },
            items: [
              { exId: 'air_bike_intervals', rx: 'Min 1: 15–18 Cal Air Bike' },
              { exId: 'toes_to_bar', rx: 'Min 2: 8–12 Toes-to-Bar (or Stall-Bar Straight-Leg Raises)' },
              { exId: 'ring_dip', rx: 'Min 3: 8–10 Strict Ring Dips' },
              { exId: 'battle_ropes', rx: 'Min 4: 40s high-output Battle Rope Waves/Slams' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Hang & Mobility', minutes: 5,
            format: 'Cooldown',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + wrist, shoulder & hip mobility' }
            ]
          }
        ]
      },
      4: {
        rpe: 'RPE 8.5–9 (Rx Gymnastics density & unilateral leg armor)',
        blocks: [
          {
            id: 'A', label: 'Block A • Prep', title: 'Gymnastics Readiness', minutes: 6,
            format: '2 quick rounds',
            timer: { mode: 'countdown', seconds: 360, label: 'Warm-Up' },
            items: [
              { exId: 'hollow_hold', rx: '20 Hollow Rocks' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 8 crisp kip swings' }
            ]
          },
          {
            id: 'B', label: 'Block B • High-Skill Complex', title: 'Rope Climbs + Wall Walks + Heavy Split Squats', minutes: 18,
            format: '5 Rounds — Every 3:30',
            timer: { mode: 'emom', intervalSec: 210, rounds: 5, label: 'E3:30 x5: Rx Gymnastics' },
            items: [
              { exId: 'rope_climb', rx: '2 Full Rope Climbs (or 1 Legless + 1 J-Hook)' },
              { exId: 'wall_walk', rx: '3–4 Wall Walks (or 6–8 Box/Wall HSPU)' },
              { exId: 'bulgarian_split_squat', rx: '6/leg heavy Double KB Split Squats' }
            ]
          },
          {
            id: 'C', label: 'Block C • Conditioning', title: '16-Min Competitor Gymnastics EMOM', minutes: 16,
            format: '16-min EMOM (4 rounds)',
            timer: { mode: 'emom', intervalSec: 60, rounds: 16, label: '16-Min Rx EMOM' },
            items: [
              { exId: 'air_bike_intervals', rx: 'Min 1: 18–20 Cal Air Bike' },
              { exId: 'toes_to_bar', rx: 'Min 2: 12–15 Toes-to-Bar' },
              { exId: 'ring_dip', rx: 'Min 3: 10–12 Ring Dips (or Muscle-Up transitions)' },
              { exId: 'box_jump', rx: 'Min 4: 14 x 24" Box Jump-Overs' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Decompression', minutes: 5,
            format: 'Cooldown',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + thoracic & hip openers' }
            ]
          }
        ]
      }
    }
  },

  A5: {
    id: 'A5',
    code: 'Full Body',
    shortTitle: 'Full Body Grind',
    title: 'Full Body Conditioning & Sandbag',
    focusKey: 'full_body',
    primaryMuscles: ['legs', 'back_pull', 'push', 'cardio_core'],
    secondaryMuscles: [],
    pillar: false,
    category: 'Full Body Engine',
    color: 'red',
    fatigueTags: ['threshold', 'full-body-grind', 'posterior-moderate'],
    athleticCarryover: 'Hits your whole body with rowing/bike intervals and sandbag work to build real race-pace CrossFit stamina.',
    phases: {
      1: {
        rpe: 'RPE 7–7.5 (Controlled aerobic-threshold intervals, tall posture)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Prep', title: 'Core Brace & Erg Ramp-Up', minutes: 7,
            format: '2 rounds + 2 min easy row',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'mcgill_big3', rx: '1 crisp circuit (8s holds)' },
              { exId: 'glute_bridge', rx: '12 bridges + 10 air squats' },
              { exId: 'c2_rower_z2', rx: '2 min progressive warm-up row' }
            ]
          },
          {
            id: 'B', label: 'Block B • Engine Intervals', title: 'Threshold Builder (1:1 Work:Rest)', minutes: 16,
            format: '8 Rounds: 1:00 Crisp Strong Effort / 1:00 Easy Recovery (Alternate Row & Bike)',
            timer: { mode: 'intervals', workSec: 60, restSec: 60, rounds: 8, label: '8 x 1m On / 1m Off' },
            items: [
              { exId: 'c2_rower_intervals', rx: 'Odd intervals: 1:00 crisp Row (~80% effort, 24–26 spm)' },
              { exId: 'air_bike_intervals', rx: 'Even intervals: 1:00 crisp Air Bike (58–65 RPM)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Odd-Object Grind', title: 'Sandbag & Back-Armor Circuit', minutes: 16,
            format: '4 Quality Rounds (15-min cap — breathe through your belly!)',
            timer: { mode: 'countdown', seconds: 900, label: 'Sandbag Grind (15m)' },
            items: [
              { exId: 'sandbag_carry', rx: '30 m Light-Mod Sandbag Bear-Hug Carry' },
              { exId: 'goblet_squat', rx: '10 crisp Goblet Squats' },
              { exId: 'ring_row', rx: '10 Ring Rows' },
              { exId: 'back_ext_iso', rx: '25 sec neutral Back Extension Hold' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Down-Regulation', minutes: 6,
            format: 'Bring heart rate down with slow exhales',
            timer: { mode: 'countdown', seconds: 360, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '2 x 35s hang + 90/90 hip flow + 2 min slow walking' }
            ]
          }
        ]
      },
      2: {
        rpe: 'RPE 8 (Strong repeatable splits + braced odd-object strength)',
        blocks: [
          {
            id: 'A', label: 'Block A • Prep', title: 'Spine & Ramp-Up', minutes: 7,
            format: '2 rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '8/side' },
              { exId: 'c2_rower_z2', rx: '3 min progressive Row (build last 30s to pace)' }
            ]
          },
          {
            id: 'B', label: 'Block B • Threshold Intervals', title: '2:00 On / 1:00 Off Repeatable Engine', minutes: 18,
            format: '6 Rounds: 2:00 Strong Threshold / 1:00 Complete Rest (Match splits across all 6!)',
            timer: { mode: 'intervals', workSec: 120, restSec: 60, rounds: 6, label: '6 x 2m Hard / 1m Rest' },
            items: [
              { exId: 'c2_rower_intervals', rx: 'Rds 1, 3, 5: 500 m-pace Row (hold steady split!)' },
              { exId: 'air_bike_intervals', rx: 'Rds 2, 4, 6: Air Bike sustained burn (62–68 RPM)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Odd-Object Strength', title: 'Sandbag Bear-Hug Complex', minutes: 15,
            format: '4 Rounds — Rest 90s between rounds',
            timer: { mode: 'countdown', seconds: 900, label: 'Sandbag Strength (15m)' },
            items: [
              { exId: 'sandbag_squat', rx: '8 Sandbag Bear-Hug Squats' },
              { exId: 'sandbag_carry', rx: '35 m Sandbag Shoulder Carry (switch halfway)' },
              { exId: 'back_ext_reps', rx: '12 Controlled Back Extensions' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Spine & Breath Reset', minutes: 5,
            format: 'Slow cooldown',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '45s hang + stability ball thoracic stretch' }
            ]
          }
        ]
      },
      3: {
        rpe: 'RPE 8.5 (True lactate threshold + gritty odd-object conditioning)',
        blocks: [
          {
            id: 'A', label: 'Block A • Prep', title: 'Fast Engine Primer', minutes: 7,
            format: 'Progressive ramp',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'mcgill_big3', rx: '1 quick circuit' },
              { exId: 'air_bike_z2', rx: '3 min bike with 3 x 10s fast bursts' }
            ]
          },
          {
            id: 'B', label: 'Block B • Threshold Engine', title: '500 m Row / Bike Threshold Repeats', minutes: 18,
            format: '6 Rounds — Every 3:00 (Aim to finish work in ~1:50–2:00, rest remainder)',
            timer: { mode: 'emom', intervalSec: 180, rounds: 6, label: 'E3MOM x6: Threshold Erg' },
            items: [
              { exId: 'c2_rower_intervals', rx: 'Odd rounds: 500 m hard Row (track your average split!)' },
              { exId: 'air_bike_intervals', rx: 'Even rounds: 25–30 Cal Air Bike hard' }
            ]
          },
          {
            id: 'C', label: 'Block C • Odd-Object Metcon', title: 'Heavy Sandbag & Core Grinder', minutes: 15,
            format: '12-min AMRAP',
            timer: { mode: 'amrap', seconds: 720, label: '12-Min Sandbag AMRAP' },
            items: [
              { exId: 'sandbag_clean', rx: '6 Sandbag Ground-to-Shoulder' },
              { exId: 'sandbag_carry', rx: '30 m Bear-Hug Carry' },
              { exId: 'hanging_knee_raise', rx: '10 Stall-Bar Straight-Leg Raises (or Toes-to-Bar)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Flush & Traction', minutes: 5,
            format: 'Easy nasal recovery',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + couch stretch + 90/90 hips' }
            ]
          }
        ]
      },
      4: {
        rpe: 'RPE 9 (Race-pace VO2 max & heavy sandbag conditioning)',
        blocks: [
          {
            id: 'A', label: 'Block A • Prep', title: 'Race Primer', minutes: 7,
            format: 'Dynamic warm-up',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '10/side' },
              { exId: 'c2_rower_z2', rx: '3 min ramp with 3 x 15s race strokes' }
            ]
          },
          {
            id: 'B', label: 'Block B • VO2 Max Engine', title: 'Head-to-Head Erg Repeats (90s All-Out / 90s Rest)', minutes: 18,
            format: '6 Rounds: 90s High-Threshold / 90s Recovery',
            timer: { mode: 'intervals', workSec: 90, restSec: 90, rounds: 6, label: '6 x 90s Hard / 90s Rest' },
            items: [
              { exId: 'c2_rower_intervals', rx: 'Rds 1, 3, 5: Max meters Row (sub-1:48/500m target)' },
              { exId: 'air_bike_intervals', rx: 'Rds 2, 4, 6: Max calories Air Bike (70+ RPM)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Odd-Object Metcon', title: 'Heavy Sandbag & Battle Rope Finisher', minutes: 15,
            format: '4 Rounds For Time (14-min cap)',
            timer: { mode: 'fortime', seconds: 840, label: '4 RFT Sandbag Grind' },
            items: [
              { exId: 'sandbag_clean', rx: '8 Heavy Sandbag Cleans' },
              { exId: 'sandbag_squat', rx: '10 Heavy Sandbag Bear-Hug Squats' },
              { exId: 'battle_ropes', rx: '30s All-Out Battle Rope Slams' }
            ]
          },
          {
            id: 'D', label: 'Block D • Decompress', title: 'Spine & CNS Reset', minutes: 5,
            format: 'Cooldown',
            timer: { mode: 'countdown', seconds: 300, label: 'Cooldown' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + 3 min supine nasal breathing (legs on bench)' }
            ]
          }
        ]
      }
    }
  },

  A6: {
    id: 'A6',
    code: 'Challenge',
    shortTitle: 'CrossFit Challenge',
    title: 'Classic CrossFit Benchmark & Stretch',
    focusKey: 'full_body',
    primaryMuscles: ['legs', 'back_pull', 'push', 'cardio_core'],
    secondaryMuscles: [],
    pillar: false,
    category: 'Benchmark + Stretch',
    color: 'green',
    fatigueTags: ['benchmark', 'full-body'],
    athleticCarryover: 'Tests your real fitness progress with classic CrossFit benchmarks (Cindy, Fight Gone Bad) plus deep recovery.',
    phases: {
      1: {
        rpe: 'RPE 7–7.5 (Establish clean baseline scores — log your result!)',
        blocks: [
          {
            id: 'A', label: 'Block A • Spine & Prep', title: 'Full-Body Benchmark Warm-Up', minutes: 8,
            format: '2 smooth rounds',
            timer: { mode: 'countdown', seconds: 480, label: 'Warm-Up' },
            items: [
              { exId: 'mcgill_big3', rx: '1 circuit (8s holds)' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 6 scap pull-ups' },
              { exId: 'air_bike_z2', rx: '2 min easy spin + 10 bodyweight squats' }
            ]
          },
          {
            id: 'B', label: 'Block B • Benchmark WOD', title: 'Adapted "Cindy" (15-Min Baseline Test)', minutes: 17,
            format: '15-min AMRAP — Log total rounds + reps! (Smooth unbroken sets)',
            timer: { mode: 'amrap', seconds: 900, label: '15-Min Adapted Cindy' },
            items: [
              { exId: 'banded_pullup', rx: '5 Pull-Ups (2–3 strict + rest banded, or 5 clean banded)' },
              { exId: 'pushup_standard', rx: '10 Strict Push-Ups (or hands on wooden bench)' },
              { exId: 'goblet_squat', rx: '15 crisp Air Squats (below parallel, tall chest!)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Weak-Link Armor', title: 'Balance, Posterior & Anti-Rotation', minutes: 12,
            format: '2 unhurried rounds',
            timer: { mode: 'countdown', seconds: 720, label: 'Weak-Link Armor' },
            items: [
              { exId: 'bosu_ankle_balance', rx: '30s/leg BOSU Single-Leg Balance + 15 slow calf raises' },
              { exId: 'back_ext_iso', rx: '30s neutral Sorensen Hold' },
              { exId: 'pallof_press', rx: '10/side Banded Pallof Press' }
            ]
          },
          {
            id: 'D', label: 'Block D • Extended Mobility', title: 'Full-Body Spine & Hip Flow', minutes: 8,
            format: 'Unhurried recovery flow',
            timer: { mode: 'countdown', seconds: 480, label: 'Extended Mobility' },
            items: [
              { exId: 'spine_decompression', rx: '2 x 45s rig hang + couch stretch + 90/90 hips + thoracic open-books' }
            ]
          }
        ]
      },
      2: {
        rpe: 'RPE 8 (Beat your baseline — true CrossFit class feel!)',
        blocks: [
          {
            id: 'A', label: 'Block A • Prep', title: 'Benchmark Warm-Up', minutes: 8,
            format: '2 rounds',
            timer: { mode: 'countdown', seconds: 480, label: 'Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '8/side' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 6 strict/banded pull-ups' },
              { exId: 'c2_rower_z2', rx: '2 min progressive row' }
            ]
          },
          {
            id: 'B', label: 'Block B • Benchmark WOD', title: 'FitX "Fight Gone Bad" (3 Rounds x 5 Stations)', minutes: 18,
            format: '3 Rounds: 1:00 Max Reps per station, 1:00 Rest between rounds (17 min total — log total score!)',
            timer: { mode: 'intervals', workSec: 60, restSec: 0, rounds: 17, label: 'Fight Gone Bad (5m on / 1m off x3)' },
            items: [
              { exId: 'wall_ball', rx: 'Min 1: Wall Balls' },
              { exId: 'kb_swing', rx: 'Min 2: Russian KB Swings (moderate weight, crisp hip drive)' },
              { exId: 'box_step_up', rx: 'Min 3: 24" Box Step-Ups or Box Jumps' },
              { exId: 'double_kb_push_press', rx: 'Min 4: Light-Mod KB Push Press' },
              { exId: 'c2_rower_intervals', rx: 'Min 5: Concept2 Row for Calories (Min 6 = 1:00 REST)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Weak-Link Armor', title: 'Ankle, Core & Back Reset', minutes: 11,
            format: '2 quality rounds',
            timer: { mode: 'countdown', seconds: 660, label: 'Armor & Balance' },
            items: [
              { exId: 'bosu_ankle_balance', rx: '35s/leg BOSU single-leg balance' },
              { exId: 'glute_bridge', rx: '12 Stability Ball Hamstring Curls' },
              { exId: 'suitcase_carry', rx: '25 m/side slow Suitcase Carry' }
            ]
          },
          {
            id: 'D', label: 'Block D • Extended Mobility', title: 'Full Recovery Flow', minutes: 8,
            format: 'Slow nasal breathing',
            timer: { mode: 'countdown', seconds: 480, label: 'Extended Mobility' },
            items: [
              { exId: 'spine_decompression', rx: '2 x 45s hang + couch stretch + thoracic extension on stability ball' }
            ]
          }
        ]
      },
      3: {
        rpe: 'RPE 8.5 (Classic 20-Min CrossFit Benchmark)',
        blocks: [
          {
            id: 'A', label: 'Block A • Prep', title: 'Benchmark Primer', minutes: 7,
            format: '2 crisp rounds',
            timer: { mode: 'countdown', seconds: 420, label: 'Warm-Up' },
            items: [
              { exId: 'mcgill_big3', rx: '1 crisp circuit' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 5 crisp pull-ups + 10 push-ups + 15 air squats' }
            ]
          },
          {
            id: 'B', label: 'Block B • Benchmark WOD', title: 'Classic "Cindy" (Full 20-Min CrossFit Benchmark)', minutes: 21,
            format: '20-min AMRAP — Target 15–20+ crisp rounds! Log your score.',
            timer: { mode: 'amrap', seconds: 1200, label: '20-Min Benchmark Cindy' },
            items: [
              { exId: 'banded_pullup', rx: '5 Unassisted Pull-Ups (strict or kipping)' },
              { exId: 'pushup_standard', rx: '10 Strict Chest-to-Deck Push-Ups' },
              { exId: 'goblet_squat', rx: '15 Full-Depth Air Squats' }
            ]
          },
          {
            id: 'C', label: 'Block C • Posterior & Stability', title: 'Post-WOD Back & Ankle Care', minutes: 9,
            format: '2 easy quality rounds',
            timer: { mode: 'countdown', seconds: 540, label: 'Armor Finisher' },
            items: [
              { exId: 'back_ext_reps', rx: '12 controlled Back Extensions' },
              { exId: 'bosu_ankle_balance', rx: '30s/leg BOSU balance + calf raises' }
            ]
          },
          {
            id: 'D', label: 'Block D • Extended Mobility', title: 'Deep Decompression', minutes: 8,
            format: 'Relax & recover',
            timer: { mode: 'countdown', seconds: 480, label: 'Mobility' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + couch stretch + 90/90 hips + thoracic opener' }
            ]
          }
        ]
      },
      4: {
        rpe: 'RPE 9 (Head-to-Head Hero / Benchmark Test)',
        blocks: [
          {
            id: 'A', label: 'Block A • Prep', title: 'Competition Warm-Up', minutes: 8,
            format: 'Build heart rate & prime joints',
            timer: { mode: 'countdown', seconds: 480, label: 'Warm-Up' },
            items: [
              { exId: 'dead_bug', rx: '8/side' },
              { exId: 'c2_rower_z2', rx: '3 min progressive Row' },
              { exId: 'shoulder_band_prep', rx: '15 pull-aparts + 5 pull-ups + 5 ring dips' }
            ]
          },
          {
            id: 'B', label: 'Block B • Hero Benchmark', title: 'FitX "Half-Murph / Chipper" Test', minutes: 24,
            format: 'For Time (22-min cap) — Partition pull/push/squats into 10 rounds of 5-10-15!',
            timer: { mode: 'fortime', seconds: 1320, label: 'Half-Murph FitX Benchmark' },
            items: [
              { exId: 'c2_rower_intervals', rx: 'Buy-In: 1000 m Row (or 800 m Run)' },
              { exId: 'strict_pullup_cluster', rx: '50 Pull-Ups (unassisted)' },
              { exId: 'pushup_standard', rx: '100 Push-Ups' },
              { exId: 'goblet_squat', rx: '150 Air Squats' },
              { exId: 'c2_rower_intervals', rx: 'Cash-Out: 1000 m Row (or 800 m Run)' }
            ]
          },
          {
            id: 'C', label: 'Block C • Flush', title: 'Easy Aerobic Flush', minutes: 5,
            format: 'Spin out lactate',
            timer: { mode: 'countdown', seconds: 300, label: 'Easy Flush' },
            items: [
              { exId: 'air_bike_z2', rx: '5 min very easy spin (45 RPM, nasal breathing)' }
            ]
          },
          {
            id: 'D', label: 'Block D • Extended Mobility', title: 'Full Spine & Hip Decompression', minutes: 8,
            format: 'Recovery flow',
            timer: { mode: 'countdown', seconds: 480, label: 'Extended Mobility' },
            items: [
              { exId: 'spine_decompression', rx: '60s hang + couch stretch + 90/90 hips + child’s pose' }
            ]
          }
        ]
      }
    }
  }
};

// Special session automatically activated when user selects RED (painful/flare-up) on Lower-Back Check-In
export const SPINE_SAFE_RECOVERY = {
  id: 'RED_RECOVERY',
  code: 'Spine Safe',
  shortTitle: 'Back-Safe Maintenance',
  title: 'Spine-Friendly Athletic Maintenance & Decompression',
  category: 'Red-Flag Back Protocol',
  color: 'red',
  rpe: 'RPE 5–6 (ZERO pain provocation — stop any move that twinges!)',
  blocks: [
    {
      id: 'A', label: 'Block A • Calm the Spine', title: 'Gentle Traction & McGill Stabilization', minutes: 10,
      format: '2 slow pain-free rounds',
      timer: { mode: 'countdown', seconds: 600, label: 'Gentle Spine Relief' },
      items: [
        { exId: 'spine_decompression', rx: '3 x 25s assisted rig hang (toes gently on floor to unload lumbar)' },
        { exId: 'mcgill_big3', rx: '3 reps x 8s gentle isometric brace each' },
        { exId: 'glute_bridge', rx: '2 x 10 slow pain-free Glute Bridges' }
      ]
    },
    {
      id: 'B', label: 'Block B • Zero-Impact Flush', title: 'Upright Air Bike / Easy Walk Blood Flow', minutes: 16,
      format: '16 min steady easy pace — brings healing blood flow without spinal flexion',
      timer: { mode: 'countdown', seconds: 960, label: '16-Min Easy Flush' },
      items: [
        { exId: 'air_bike_z2', rx: '16 min easy upright Air Bike (45–52 RPM) — or brisk flat walking' }
      ]
    },
    {
      id: 'C', label: 'Block C • Zero-Spine-Load Upper Body', title: 'Keep Your Pull-Up & Push Momentum Safely', minutes: 14,
      format: '3 unhurried rounds — stop immediately if low back twinges',
      timer: { mode: 'countdown', seconds: 840, label: 'Upper Maintenance' },
      items: [
        { exId: 'ring_row', rx: '3 x 10 controlled Ring Rows (glutes squeezed, zero arch)' },
        { exId: 'ring_pushup', rx: '3 x 10 incline Ring Push-Ups' },
        { exId: 'pallof_press', rx: '3 x 10/side light Banded Pallof Press' },
        { exId: 'bosu_ankle_balance', rx: '2 x 30s/leg Single-Leg Balance' }
      ]
    },
    {
      id: 'D', label: 'Block D • Down-Regulate', title: 'Supine 90/90 Breathing Reset', minutes: 5,
      format: 'Lie on mat with calves resting on wooden bench — breathe deeply into belly for 5 min',
      timer: { mode: 'countdown', seconds: 300, label: '90/90 Restorative Breathing' },
      items: [
        { exId: 'spine_decompression', rx: '5 min calves-up-on-bench decompression breathing (4s inhale / 6s exhale)' }
      ]
    }
  ]
};

// Static Weekly Schedules (2, 3, 4, 5, or 6 training days/week)
export const STATIC_PLANS = {
  2: {
    daysPerWeek: 2,
    name: '2 Days / Week — Busy Week Minimum Effective Dose',
    tagline: 'Hits every major pattern (Squat, Pull-Up, Hinge, Push, Engine & Back Armor) in just 90 min/week.',
    bestFor: 'Travel weeks, heavy work weeks, or easing back in without burning out.',
    schedule: [
      { day: 'Mon', archetypeId: 'A1', note: 'Core Pillar: Squat + Strict Pull-Ups + Metcon' },
      { day: 'Tue', archetypeId: null, note: 'Rest / 10-min walk + hip stretch' },
      { day: 'Wed', archetypeId: null, note: 'Optional easy 25-min jog, swim, or full rest' },
      { day: 'Thu', archetypeId: 'A3', note: 'Core Pillar: Hinge + Overhead + Triplet' },
      { day: 'Fri', archetypeId: null, note: 'Rest' },
      { day: 'Sat', archetypeId: null, note: 'Optional bonus: Engine & Spine Armor (Day 2) or active outdoor fun' },
      { day: 'Sun', archetypeId: null, note: 'Rest & Mobility' }
    ]
  },
  3: {
    daysPerWeek: 3,
    name: '3 Days / Week — Ideal Rebuild & Steady Progress (Recommended Start)',
    tagline: 'The gold-standard 3-pillar CrossFit split with 48h recovery between sessions for fast pull-up & back gains.',
    bestFor: 'Phases 1–2! Leaves plenty of recovery for your lower back while rapidly transforming fitness & physique.',
    schedule: [
      { day: 'Mon', archetypeId: 'A1', note: 'Squat + Strict Pull-Ups + Metcon' },
      { day: 'Tue', archetypeId: null, note: 'Rest or easy 20–30 min walk / swim' },
      { day: 'Wed', archetypeId: 'A3', note: 'Posterior Hinge + Overhead + CrossFit Triplet' },
      { day: 'Thu', archetypeId: null, note: 'Rest / 10-min spine mobility' },
      { day: 'Fri', archetypeId: 'A4', note: 'Gymnastics (Rings/Rope) + Split Squats + EMOM' },
      { day: 'Sat', archetypeId: null, note: 'Optional: Zone 2 Engine (Day 2), Easy Run, or Swim' },
      { day: 'Sun', archetypeId: null, note: 'Full Rest' }
    ]
  },
  4: {
    daysPerWeek: 4,
    name: '4 Days / Week — Balanced Athletic Physique & Engine',
    tagline: 'Adds dedicated Zone 2 Engine & Spine Armor right between heavy strength/metcon sessions.',
    bestFor: 'Late Phase 1 through Phase 4 — best balance of muscle, cardio, running/swimming transfer, and recovery.',
    schedule: [
      { day: 'Mon', archetypeId: 'A1', note: 'Squat + Strict Pull-Ups + Metcon' },
      { day: 'Tue', archetypeId: 'A2', note: 'Zone 2 Engine + Spine Armor + Rings Push (active recovery for legs!)' },
      { day: 'Wed', archetypeId: null, note: 'Rest / Mobility' },
      { day: 'Thu', archetypeId: 'A3', note: 'Posterior Hinge + Overhead + Triplet' },
      { day: 'Fri', archetypeId: null, note: 'Rest or light walk/swim' },
      { day: 'Sat', archetypeId: 'A4', note: 'Gymnastics Skill + Unilateral Legs + EMOM (swap A6 every 2nd week!)' },
      { day: 'Sun', archetypeId: null, note: 'Full Rest' }
    ]
  },
  5: {
    daysPerWeek: 5,
    name: '5 Days / Week — CrossFit Class Competitor Split',
    tagline: 'Classic CrossFit 3-on / 1-off / 2-on / 1-off wave — mixes strength, Zone 2, gymnastics, and threshold.',
    bestFor: 'Phases 2–4 once your lower back feels consistently Green and recovery is dialed in.',
    schedule: [
      { day: 'Mon', archetypeId: 'A1', note: 'Squat + Strict Pull-Ups + Metcon' },
      { day: 'Tue', archetypeId: 'A2', note: 'Zone 2 Engine & Spine Armor (flushes legs!)' },
      { day: 'Wed', archetypeId: 'A3', note: 'Posterior Hinge + Overhead + CrossFit Triplet' },
      { day: 'Thu', archetypeId: null, note: 'Rest / Optional Easy Swim or Mobility' },
      { day: 'Fri', archetypeId: 'A4', note: 'Gymnastics Skill + Unilateral Legs + EMOM' },
      { day: 'Sat', archetypeId: 'A5', note: 'Threshold Intervals & Sandbag Grind (or Day 6 Benchmark every 2nd week)' },
      { day: 'Sun', archetypeId: null, note: 'Full Rest' }
    ]
  },
  6: {
    daysPerWeek: 6,
    name: '6 Days / Week — Full 6-Archetype Athletic Engine',
    tagline: 'All 6 complementary archetypes in wave-loaded order so intensity undulates high -> aerobic -> high -> skill -> threshold -> benchmark.',
    bestFor: 'Phases 3–4 when chasing peak head-to-head CrossFit competitiveness (respect Day 2 Zone 2 pacing!).',
    schedule: [
      { day: 'Mon', archetypeId: 'A1', note: 'Squat + Strict Pull-Ups + Metcon (High CNS)' },
      { day: 'Tue', archetypeId: 'A2', note: 'Zone 2 Engine & Spine Armor (Low CNS / Recovery)' },
      { day: 'Wed', archetypeId: 'A3', note: 'Posterior Hinge + Overhead + Triplet (High CNS)' },
      { day: 'Thu', archetypeId: 'A4', note: 'Gymnastics Skill + Unilateral Legs (Moderate CNS)' },
      { day: 'Fri', archetypeId: 'A5', note: 'Threshold Intervals & Sandbag Grind (High Aerobic)' },
      { day: 'Sat', archetypeId: 'A6', note: 'CrossFit Benchmark WOD + Extended Mobility' },
      { day: 'Sun', archetypeId: null, note: 'Mandatory Full Rest' }
    ]
  }
};

export const ARCHETYPE_ORDER = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'];
export const CORE_PILLARS = ['A1', 'A3', 'A4'];
