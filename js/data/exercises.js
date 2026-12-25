import { EXTRA_EXERCISES } from './extra.js';

// Complete Exercise Library calibrated for:
// 1. Minimal Functional Rig Area + Personal Resistance Bands (default)
// 2. Full Gym (optional Main Floor Barbells / Dumbbells in Phases 3-4)
// 3. Hotel Gym (Dumbbells, Bench, Cardio machine, Bands)
// 4. Hotel Room / Travel (Bodyweight + Resistance Bands only)
// Every movement includes lower-back risk level, form/spine cue, scaling, and automatic Yellow/Red back swaps.

export const ENVIRONMENTS = {
  gym_rig: {
    id: 'gym_rig',
    shortName: 'Gym Rig',
    name: 'Functional Rig Area (+ Bands)',
    desc: 'Minimal Cross-Fitness rig area: pull-up bars, stall bars, rings, climbing rope, battle ropes, suspension straps, 2 back-ext benches, plyo boxes, wooden bench, KBs, sandbags, wall balls, plates, dip belt, BOSU, stability balls, Concept2 Rower, Air Bike + bands.',
    recommendedPhases: [1, 2, 3, 4]
  },
  full_gym: {
    id: 'full_gym',
    shortName: 'Rig + Barbell',
    name: 'Functional Rig + Main Floor Barbells',
    desc: 'Everything in the functional rig area PLUS main-floor barbells, squat racks, and dumbbells. Ideal in Phases 3–4 to match full CrossFit Rx classes.',
    recommendedPhases: [3, 4]
  },
  hotel_gym: {
    id: 'hotel_gym',
    shortName: 'Hotel Gym',
    name: 'Hotel Gym (DBs + Cardio + Bands)',
    desc: 'Typical hotel fitness room: dumbbells, adjustable bench, treadmill/stationary bike/rower, plus your travel resistance bands.',
    recommendedPhases: [1, 2, 3, 4]
  },
  hotel_room: {
    id: 'hotel_room',
    shortName: 'Hotel Room',
    name: 'Hotel Room / Travel (BW + Bands)',
    desc: 'Zero machines or weights needed — pure bodyweight and resistance bands anywhere you travel.',
    recommendedPhases: [1, 2, 3, 4]
  }
};

export const EXERCISES = {
  // =========================================================
  // SPINE ARMOR, CORE & WARM-UP MOVEMENTS
  // =========================================================
  mcgill_big3: {
    id: 'mcgill_big3',
    name: 'McGill Core Trio (3 Separate Moves)',
    equipment: 'Floor mat',
    station: 'mat',
    backRisk: 'safe',
    cue: 'Runs automatically as 4 guided steps: Curl-Up → Left Side Plank → Right Side Plank → Bird-Dog.',
    scale: 'Shorten holds to 6 sec; bend bottom knee on side plank.',
    rxPlus: 'Hold each rep 10 sec with crisp abdominal brace.',
    alts: {
      hotel_gym: { name: 'McGill Core Trio (Mat)', equipment: 'Floor mat' },
      hotel_room: { name: 'McGill Core Trio (Floor)', equipment: 'Bodyweight' }
    },
    quickSwaps: ['dead_bug', 'pallof_press']
  },
  mcgill_curlup: {
    id: 'mcgill_curlup',
    name: 'McGill Curl-Up',
    equipment: 'Floor mat',
    station: 'mat',
    backRisk: 'safe',
    cue: 'One knee bent, hands flat under your lower back to preserve natural arch. Brace abs and lift head & shoulder blades just 2–3 cm off the floor for 8 sec holds.',
    scale: 'Hold 6 sec per rep; keep neck relaxed.',
    rxPlus: 'Hold 10 sec with elbows lifted slightly off the mat.',
    alts: {
      hotel_gym: { name: 'McGill Curl-Up', equipment: 'Floor mat' },
      hotel_room: { name: 'McGill Curl-Up', equipment: 'Bodyweight' }
    },
    quickSwaps: ['dead_bug']
  },
  mcgill_sideplank_left: {
    id: 'mcgill_sideplank_left',
    name: 'Left Side Plank',
    equipment: 'Floor mat',
    station: 'mat',
    backRisk: 'safe',
    cue: 'Left elbow directly under left shoulder. Lift hips into one straight line from ankles to head, squeezing glutes and obliques.',
    scale: 'Bend your bottom knee on the floor for a gentler hold.',
    rxPlus: 'Stack feet cleanly and hold straight without hip drop.',
    alts: {
      hotel_gym: { name: 'Side Plank — Left Side', equipment: 'Floor mat' },
      hotel_room: { name: 'Side Plank — Left Side', equipment: 'Bodyweight' }
    },
    quickSwaps: ['pallof_press']
  },
  mcgill_sideplank_right: {
    id: 'mcgill_sideplank_right',
    name: 'Right Side Plank',
    equipment: 'Floor mat',
    station: 'mat',
    backRisk: 'safe',
    cue: 'Right elbow directly under right shoulder. Lift hips into one straight line from ankles to head, breathing steadily behind braced abs.',
    scale: 'Bend your bottom knee on the floor for a gentler hold.',
    rxPlus: 'Stack feet cleanly and hold straight without hip drop.',
    alts: {
      hotel_gym: { name: 'Side Plank — Right Side', equipment: 'Floor mat' },
      hotel_room: { name: 'Side Plank — Right Side', equipment: 'Bodyweight' }
    },
    quickSwaps: ['pallof_press']
  },
  mcgill_birddog: {
    id: 'mcgill_birddog',
    name: 'Bird-Dog (Alternating)',
    equipment: 'Floor mat',
    station: 'mat',
    backRisk: 'safe',
    cue: 'Hands under shoulders, knees under hips. Extend opposite arm & leg straight out (push heel back, not high up!) keeping your lower back flat like a tabletop.',
    scale: 'Extend only the leg first while keeping both hands on mat.',
    rxPlus: 'Make a tight fist, hold 8 sec per side without shifting hips.',
    alts: {
      hotel_gym: { name: 'Bird-Dog (Alternating)', equipment: 'Floor mat' },
      hotel_room: { name: 'Bird-Dog (Alternating)', equipment: 'Bodyweight' }
    },
    quickSwaps: ['dead_bug']
  },
  scap_pullup: {
    id: 'scap_pullup',
    name: 'Scapular Pull-Ups',
    equipment: 'Pull-up rig',
    station: 'rig',
    backRisk: 'safe',
    cue: 'Hang from bar with arms completely straight. Pull your shoulder blades down and back to lift your chest slightly, hold 1 sec, then relax cleanly.',
    scale: 'Keep toes lightly touching a box or use light resistance band.',
    rxPlus: 'Pause 2 full seconds at the top of each scapular squeeze.',
    alts: {
      hotel_gym: { name: 'Scapular Pull-Downs', equipment: 'Cable / Band' },
      hotel_room: { name: 'Banded Scapular Retractions', equipment: 'Resistance band' }
    },
    quickSwaps: ['shoulder_band_prep']
  },
  rig_hang: {
    id: 'rig_hang',
    name: 'Passive Rig Hang (Spine Relief)',
    equipment: 'Pull-up rig / Stall bars',
    station: 'rig',
    backRisk: 'safe',
    cue: 'Grip the pull-up bar gently and let gravity lengthen your lower back. Keep toes lightly touching floor or box if full weight feels too strong.',
    scale: 'Keep feet lightly supporting half your weight.',
    rxPlus: 'Relaxed full dead hang for 45–60 sec with slow nasal exhales.',
    alts: {
      hotel_gym: { name: 'Child’s Pose Lat Stretch', equipment: 'Floor mat' },
      hotel_room: { name: 'Child’s Pose Spine Stretch', equipment: 'Bodyweight' }
    },
    quickSwaps: ['hip_9090']
  },
  hip_9090: {
    id: 'hip_9090',
    name: 'Half-Kneeling Hip Flexor Stretch',
    equipment: 'Floor mat',
    station: 'mat',
    backRisk: 'safe',
    cue: 'Kneel on one knee on the mat with front foot flat. Squeeze your back glute gently and shift hips slightly forward to open tight hip flexors from sitting. Switch legs halfway.',
    scale: 'Keep torso upright and place hands on front thigh for balance.',
    rxPlus: 'Reach the arm on your kneeling-leg side gently overhead for a deeper stretch.',
    alts: {
      hotel_gym: { name: 'Half-Kneeling Hip Flexor Stretch', equipment: 'Floor mat' },
      hotel_room: { name: 'Half-Kneeling Hip Flexor Stretch', equipment: 'Bodyweight' }
    },
    quickSwaps: ['rig_hang']
  },
  dead_bug: {
    id: 'dead_bug',
    name: 'Tempo Dead Bug (Band/Plate Press)',
    equipment: 'Floor mat + Light plate or band',
    backRisk: 'safe',
    cue: 'Press lower back gently into the floor with zero gap. Exhale fully as opposite arm & leg extend 3 sec out.',
    scale: 'Keep knees bent and tap heels to floor instead of full leg extension.',
    rxPlus: 'Hold a 5–10 kg plate overhead or anchor a band to the rig behind you.',
    alts: {
      hotel_gym: { name: 'DB Dead Bug', equipment: 'Light dumbbell' },
      hotel_room: { name: 'Banded / Bodyweight Dead Bug', equipment: 'Band / Bodyweight' }
    },
    quickSwaps: ['mcgill_big3', 'hollow_hold']
  },
  pallof_press: {
    id: 'pallof_press',
    name: 'Banded Pallof Press (Anti-Rotation)',
    equipment: 'Resistance band on rig',
    backRisk: 'safe',
    cue: 'Anchor band at chest height on the rig. Step out for tension, squeeze glutes, press hands straight forward without letting torso twist.',
    scale: 'Step closer to rig for lighter tension.',
    rxPlus: 'Half-kneeling or split-stance Pallof press with 3 sec pause at full extension.',
    alts: {
      hotel_gym: { name: 'Cable or Banded Pallof Press', equipment: 'Cable / Band' },
      hotel_room: { name: 'Door-Anchor Banded Pallof Press', equipment: 'Resistance band' }
    },
    quickSwaps: ['suitcase_carry', 'dead_bug']
  },
  back_ext_iso: {
    id: 'back_ext_iso',
    name: '45° Back Extension Isometric Hold (Sorensen)',
    equipment: 'Back extension bench',
    backRisk: 'safe',
    cue: 'Pad sits below hip bones so hips hinge freely. Hold body in one straight line (glutes squeezed, neutral spine — NEVER hyperextend!).',
    scale: 'Hands across chest, 15–20 sec holds.',
    rxPlus: 'Hands behind head or hug a 5–10 kg plate; progress to 45–60 sec crisp neutral holds.',
    alts: {
      hotel_gym: { name: 'Stability Ball / Bench Prone Hip Extension Hold', equipment: 'Bench / Mat' },
      hotel_room: { name: 'Glute Bridge Isometric + Prone Superman Hold', equipment: 'Bodyweight' }
    },
    quickSwaps: ['glute_bridge', 'back_ext_reps']
  },
  back_ext_reps: {
    id: 'back_ext_reps',
    name: 'Controlled Hip / Back Extensions',
    equipment: 'Back extension bench (+ plate)',
    backRisk: 'safe',
    yellowBackAlt: 'back_ext_iso',
    redBackAlt: 'glute_bridge',
    cue: 'Round upper back slightly or keep neutral spine; drive movement from GLUTES & HAMSTRINGS, stopping flat at body line (no arching at top).',
    scale: 'Bodyweight only, 2-1-2 slow tempo.',
    rxPlus: 'Hug 10–20 kg weight plate to chest; 2 sec pause at top.',
    alts: {
      hotel_gym: { name: 'Banded Good Morning + Hip Thrust', equipment: 'Band + Bench' },
      hotel_room: { name: 'Banded Good Morning + Single-Leg Glute Bridge', equipment: 'Resistance band' }
    },
    quickSwaps: ['back_ext_iso', 'glute_bridge']
  },
  glute_bridge: {
    id: 'glute_bridge',
    name: 'Glute Bridge',
    equipment: 'Floor mat',
    station: 'mat',
    backRisk: 'safe',
    cue: 'Tuck ribs down before lifting hips through your heels so glutes and hamstrings do 100% of the work instead of your lower back.',
    scale: 'Two-leg glute bridge with 2 sec squeeze at top.',
    rxPlus: 'Single-leg glute bridge or feet elevated on stability ball.',
    alts: {
      hotel_gym: { name: 'Glute Bridge', equipment: 'Floor mat' },
      hotel_room: { name: 'Glute Bridge', equipment: 'Bodyweight' }
    },
    quickSwaps: ['back_ext_iso', 'dead_bug']
  },
  hollow_hold: {
    id: 'hollow_hold',
    name: 'Hollow Body Hold / Rocks',
    equipment: 'Floor mat',
    backRisk: 'safe',
    yellowBackAlt: 'dead_bug',
    redBackAlt: 'dead_bug',
    cue: 'Glue lower back into the mat. Lift shoulder blades off floor. If lower back lifts even 1 mm, bend one or both knees immediately.',
    scale: 'Tuck hollow (knees bent at 90°, arms reaching forward).',
    rxPlus: 'Full hollow rocks — rigid banana shape, essential transfer to kipping pull-ups & swimming streamline.',
    alts: {
      hotel_gym: { name: 'Hollow Body Hold / Rocks', equipment: 'Floor mat' },
      hotel_room: { name: 'Hollow Body Hold / Rocks', equipment: 'Bodyweight' }
    },
    quickSwaps: ['dead_bug', 'hanging_knee_raise']
  },
  hanging_knee_raise: {
    id: 'hanging_knee_raise',
    name: 'Stall-Bar Strict Hanging Knee / Leg Raises',
    equipment: 'Stall bars (wall ladder)',
    backRisk: 'safe',
    yellowBackAlt: 'dead_bug',
    redBackAlt: 'dead_bug',
    cue: 'Back flat against stall bars eliminates swinging and decompresses your lumbar spine! Curl pelvis upward at the top instead of arching.',
    scale: 'Bent-knee raises to hip height with slow 3 sec lowering.',
    rxPlus: 'Straight-leg raises to top rung (Toes-to-Bar strict strength!).',
    alts: {
      hotel_gym: { name: 'Captain Chair / Bench Reverse Crunch', equipment: 'Bench' },
      hotel_room: { name: 'Slow Reverse Crunch + Hollow Tuck', equipment: 'Bodyweight' }
    },
    quickSwaps: ['toes_to_bar', 'dead_bug']
  },
  toes_to_bar: {
    id: 'toes_to_bar',
    name: 'Toes-to-Bar / Kipping Knee-to-Elbow',
    equipment: 'Pull-up rig',
    backRisk: 'moderate',
    yellowBackAlt: 'hanging_knee_raise',
    redBackAlt: 'dead_bug',
    cue: 'Push down on the bar with straight arms (lat engagement) as toes rise. Stay rhythmic without hyperextending the low back on the backswing.',
    scale: 'Strict knees-to-chest on rig or stall bars.',
    rxPlus: 'Unbroken linked kipping Toes-to-Bar.',
    alts: {
      hotel_gym: { name: 'V-Ups / Tuck-Ups', equipment: 'Floor mat' },
      hotel_room: { name: 'V-Ups / Strict Hollow Tuck-Ups', equipment: 'Bodyweight' }
    },
    quickSwaps: ['hanging_knee_raise', 'hollow_hold']
  },
  suitcase_carry: {
    id: 'suitcase_carry',
    name: 'Heavy Single-Arm KB Suitcase Carry',
    equipment: 'Heavy Kettlebell',
    backRisk: 'safe',
    cue: 'Carry heavy KB in ONE hand like a suitcase. Walk tall, shoulders dead level — resist leaning sideways. Pure anti-lateral flexion spine armor!',
    scale: 'Medium KB, 20 m each side.',
    rxPlus: 'Heavy KB (24–32 kg) or offset carry (one KB racked + one KB at side).',
    alts: {
      hotel_gym: { name: 'Heavy Single-Arm DB Suitcase Carry', equipment: 'Heavy Dumbbell' },
      hotel_room: { name: 'Side Plank with Band Row / Hip Abduction', equipment: 'Resistance band' }
    },
    quickSwaps: ['pallof_press', 'sandbag_carry']
  },
  spine_decompression: {
    id: 'spine_decompression',
    name: 'Spine Decompression (Hang + 90/90 Hips)',
    equipment: 'Pull-up rig + Mat',
    station: 'rig',
    backRisk: 'safe',
    cue: 'Runs automatically as 2 separate steps: Passive Rig Hang followed by 90/90 Hip Mobility on the mat.',
    scale: 'Keep toes on floor during hang to control traction.',
    rxPlus: 'Add couch stretch after 90/90 hips.',
    alts: {
      hotel_gym: { name: 'Spine Stretch & 90/90 Hips', equipment: 'Floor mat' },
      hotel_room: { name: 'Spine Stretch & 90/90 Hips', equipment: 'Bodyweight' }
    },
    quickSwaps: ['hip_9090']
  },
  shoulder_band_prep: {
    id: 'shoulder_band_prep',
    name: 'Resistance Band Pull-Aparts',
    equipment: 'Resistance band',
    station: 'rig',
    backRisk: 'safe',
    cue: 'Hold band straight in front at chest height. Pull band wide apart to your chest, squeezing shoulder blades cleanly together.',
    scale: 'Hold band wider for lighter tension.',
    rxPlus: 'Pause 2 seconds with shoulder blades squeezed at full stretch.',
    alts: {
      hotel_gym: { name: 'Resistance Band Pull-Aparts', equipment: 'Resistance band' },
      hotel_room: { name: 'Resistance Band Pull-Aparts', equipment: 'Resistance band' }
    },
    quickSwaps: ['scap_pullup']
  },

  // =========================================================
  // SQUAT & LOWER BODY STRENGTH
  // =========================================================
  goblet_squat: {
    id: 'goblet_squat',
    name: 'Tempo Goblet Squat (KB)',
    equipment: 'Kettlebell',
    backRisk: 'safe',
    cue: 'Hold KB tight against sternum, elbows tucked. Front load acts as a counterbalance so torso stays upright and lumbar stays neutral. 3 sec down, 1 sec pause at bottom.',
    scale: 'Squat to wooden bench / low plyo box to reinforce depth without butt-wink.',
    rxPlus: 'Heavy KB (24–32 kg) or upgrade directly to Double KB Front Squat.',
    alts: {
      hotel_gym: { name: 'Tempo DB Goblet Squat', equipment: 'Dumbbell' },
      hotel_room: { name: 'Banded Tempo Squat (3-1-1)', equipment: 'Resistance band' }
    },
    quickSwaps: ['double_kb_front_squat', 'bulgarian_split_squat']
  },
  double_kb_front_squat: {
    id: 'double_kb_front_squat',
    name: 'Double Kettlebell Front Squat',
    equipment: '2 Kettlebells',
    backRisk: 'safe',
    yellowBackAlt: 'goblet_squat',
    redBackAlt: 'bulgarian_split_squat',
    cue: 'Clean two KBs to rack (wrists straight, forearms vertical, thumbs near collarbone). Brace abs 360°, squat below parallel, drive knees out.',
    scale: 'Single heavy KB Goblet Squat.',
    rxPlus: '2x20–24 kg KBs, 3 sec eccentric tempo.',
    alts: {
      full_gym: { name: 'Barbell Front Squat / Back Squat', equipment: 'Main-floor Barbell + Rack' },
      hotel_gym: { name: 'Double DB Front Squat', equipment: '2 Dumbbells' },
      hotel_room: { name: 'Banded Front Squat + Pause', equipment: 'Heavy resistance band' }
    },
    quickSwaps: ['goblet_squat', 'sandbag_squat', 'bulgarian_split_squat']
  },
  sandbag_squat: {
    id: 'sandbag_squat',
    name: 'Sandbag Bear-Hug Squat',
    equipment: 'Sandbag',
    backRisk: 'moderate',
    yellowBackAlt: 'goblet_squat',
    redBackAlt: 'bulgarian_split_squat',
    cue: 'Hug sandbag high on chest (elbows tight, upper back proud). Forces ferocious core bracing — incredible CrossFit & athletic strength builder.',
    scale: 'Lighter sandbag or KB Goblet Squat.',
    rxPlus: 'Heavy sandbag shoulder squat (alternate shoulders each set).',
    alts: {
      full_gym: { name: 'Barbell Back Squat (High-Bar)', equipment: 'Main-floor Barbell + Rack' },
      hotel_gym: { name: 'Heavy DB Front Squat', equipment: '2 Dumbbells' },
      hotel_room: { name: 'Tempo Split Squat + Banded Squat', equipment: 'Resistance band' }
    },
    quickSwaps: ['double_kb_front_squat', 'goblet_squat']
  },
  bulgarian_split_squat: {
    id: 'bulgarian_split_squat',
    name: 'Rear-Foot-Elevated (Bulgarian) Split Squat',
    equipment: 'Wooden bench / Low plyo box + KB',
    backRisk: 'safe',
    cue: 'Back laces on wooden bench/low box. Slight forward torso lean, drop back knee smoothly. Massive quad/glute strength with HALF the spinal load — gold for running!',
    scale: 'Bodyweight or TRX-assisted split squat.',
    rxPlus: 'Hold 2 KBs at sides or single KB in goblet/contralateral position.',
    alts: {
      hotel_gym: { name: 'DB Bulgarian Split Squat', equipment: 'Bench + Dumbbells' },
      hotel_room: { name: 'Chair/Bed Bulgarian Split Squat (Tempo)', equipment: 'Bodyweight / Band' }
    },
    quickSwaps: ['box_step_up', 'cossack_squat']
  },
  cossack_squat: {
    id: 'cossack_squat',
    name: 'Cossack Squat / Lateral Lunge',
    equipment: 'Kettlebell / Bodyweight',
    backRisk: 'safe',
    cue: 'Wide stance, shift hips back into one heel while opposite toes point up. Opens tight adductors and hips from sitting; builds multi-directional athleticism.',
    scale: 'Hold suspension straps (TRX) for balance and depth.',
    rxPlus: 'Hold 12–16 kg KB in goblet position.',
    alts: {
      hotel_gym: { name: 'DB Goblet Cossack / Lateral Lunge', equipment: 'Dumbbell' },
      hotel_room: { name: 'Assisted / Bodyweight Cossack Squat', equipment: 'Bodyweight' }
    },
    quickSwaps: ['bulgarian_split_squat', 'goblet_squat']
  },
  box_step_up: {
    id: 'box_step_up',
    name: 'Loaded Plyo Box Step-Ups (24" / Low Box)',
    equipment: 'Wooden plyo box + KB / Sandbag',
    backRisk: 'safe',
    cue: 'Plant whole foot on box, drive through the top leg without pushing off back toes. Control the step-down slowly (2 sec) to protect knees and build eccentric running power.',
    scale: 'Lower box, bodyweight only.',
    rxPlus: '24" box with 2 KBs or Sandbag on shoulder.',
    alts: {
      hotel_gym: { name: 'DB Bench Step-Ups / Walking Lunges', equipment: 'Bench + Dumbbells' },
      hotel_room: { name: 'Tempo Reverse Lunges', equipment: 'Bodyweight / Band' }
    },
    quickSwaps: ['box_jump', 'bulgarian_split_squat']
  },
  box_jump: {
    id: 'box_jump',
    name: '24" Plyo Box Jumps (Step Down)',
    equipment: '24-inch wooden plyo box',
    backRisk: 'moderate',
    yellowBackAlt: 'box_step_up',
    redBackAlt: 'box_step_up',
    cue: 'Explode through hips, land SOFTLY like a ninja in a quarter squat, stand tall to open hips, and ALWAYS step down (saves Achilles & lower back).',
    scale: 'Low wooden plyo box jumps or fast 24" box step-ups.',
    rxPlus: '24" Box Jump-Overs for CrossFit class pacing.',
    alts: {
      hotel_gym: { name: 'Alternating Jump Lunges or Fast Bench Step-Ups', equipment: 'Bench / Bodyweight' },
      hotel_room: { name: 'Squat Jumps (Soft Landing) or Broad Jumps', equipment: 'Bodyweight' }
    },
    quickSwaps: ['box_step_up', 'wall_ball']
  },
  wall_ball: {
    id: 'wall_ball',
    name: 'Wall Ball Shots',
    equipment: 'Wall ball (medicine ball)',
    backRisk: 'moderate',
    yellowBackAlt: 'goblet_squat',
    redBackAlt: 'box_step_up',
    cue: 'Hold ball high in front of face (elbows tucked). Full squat, drive explosively through legs into target (~3 m / 10 ft), catch smoothly back into squat.',
    scale: 'Lighter wall ball or Medicine Ball Thruster (press overhead instead of throw).',
    rxPlus: '9 kg (20 lb) ball to 10 ft target in sets of 15–25 unbroken (CrossFit Rx standard!).',
    alts: {
      full_gym: { name: 'Wall Balls or Barbell Thrusters', equipment: 'Wall ball / Barbell' },
      hotel_gym: { name: 'Double DB Thrusters', equipment: '2 Dumbbells' },
      hotel_room: { name: 'Banded Thrusters or Tempo Air Squats', equipment: 'Resistance band' }
    },
    quickSwaps: ['kb_thruster', 'goblet_squat']
  },
  kb_thruster: {
    id: 'kb_thruster',
    name: 'Single / Double KB Thrusters',
    equipment: '1–2 Kettlebells',
    backRisk: 'moderate',
    yellowBackAlt: 'goblet_squat',
    redBackAlt: 'half_kneeling_kb_press',
    cue: 'Full front squat straight into explosive overhead lockout. Keep ribs down at top — do NOT lean back into lumbar extension.',
    scale: 'Single-arm KB thruster (switch arms every 5 reps).',
    rxPlus: 'Double 16–20 kg KB Thrusters (or 43 kg Barbell Thrusters when Rig+Barbell enabled).',
    alts: {
      full_gym: { name: 'Barbell Thrusters (43 kg Rx / scaled)', equipment: 'Main-floor Barbell' },
      hotel_gym: { name: 'Double DB Thrusters', equipment: '2 Dumbbells' },
      hotel_room: { name: 'Banded Thrusters', equipment: 'Resistance band' }
    },
    quickSwaps: ['wall_ball', 'double_kb_front_squat']
  },

  // =========================================================
  // PULL-UPS, RINGS & GYMNASTICS UPPER BODY
  // =========================================================
  strict_pullup_cluster: {
    id: 'strict_pullup_cluster',
    name: 'Strict Pull-Up Clusters (Quality Reps)',
    equipment: 'Functional rig pull-up bar (+ bands for volume)',
    backRisk: 'safe',
    cue: 'Dead hang with hollow core (feet slightly forward, glutes tight — NO banana back!). Pull elbows to ribs until chin clears bar; 2 sec controlled descent. Stop 1–2 reps shy of failure to build fast strength from 3–5 -> 12+.',
    scale: 'Keep strict reps at 2–3 per set; finish remaining volume with light resistance band.',
    rxPlus: 'Strict Chest-to-Bar pull-ups or Weighted Pull-Ups with Dip Belt + plate!',
    alts: {
      hotel_gym: { name: 'Strict Pull-Ups (if cable rack has bar) or Heavy DB Chest-Supported Row', equipment: 'Pull-up bar / DB + Bench' },
      hotel_room: { name: 'Banded Lat Pulldown (Door Anchor) + Towel Table Row', equipment: 'Resistance band' }
    },
    quickSwaps: ['banded_pullup', 'ring_row']
  },
  weighted_pullup: {
    id: 'weighted_pullup',
    name: 'Weighted Strict Pull-Ups (Dip Belt)',
    equipment: 'Pull-up rig + Dip belt with chain + Weight plate',
    backRisk: 'safe',
    cue: 'Loop dip belt cleanly around hips with 5–15 kg plate. Full dead hang, hollow torso, pull chin smoothly over bar. Huge carryover to strict volume, rope climbs, and muscle-ups!',
    scale: 'Strict bodyweight pull-ups with 3 sec eccentric lowering.',
    rxPlus: '+15–25 kg plate on dip belt for 5x3–5.',
    alts: {
      hotel_gym: { name: 'Weighted / Tempo Pull-Ups or Heavy Single-Arm DB Row', equipment: 'Pull-up bar / DB' },
      hotel_room: { name: 'Heavy Banded Pull-Downs + Eccentric Chin-Ups', equipment: 'Resistance band' }
    },
    quickSwaps: ['strict_pullup_cluster', 'ring_row']
  },
  banded_pullup: {
    id: 'banded_pullup',
    name: 'Banded Strict Pull-Ups / Chest-to-Bar (Metcon Volume)',
    equipment: 'Pull-up rig + Your resistance band',
    backRisk: 'safe',
    cue: 'Use just enough band tension so you can hit smooth sets of 6–10 crisp reps inside metcons without losing form or shrugging shoulders.',
    scale: 'Thicker band or steep Ring Rows.',
    rxPlus: 'Unassisted strict pull-ups or controlled kipping pull-ups (once you own 8+ strict reps!).',
    alts: {
      hotel_gym: { name: 'Lat Pulldown or Alternating DB Gorilla Row', equipment: 'Cable / Dumbbells' },
      hotel_room: { name: 'High-Rep Banded Rows / Door-Anchor Pulldowns', equipment: 'Resistance band' }
    },
    quickSwaps: ['ring_row', 'strict_pullup_cluster']
  },
  ring_row: {
    id: 'ring_row',
    name: 'Wooden Gymnastic Ring Rows',
    equipment: 'Wooden gymnastic rings (or Suspension straps)',
    backRisk: 'safe',
    cue: 'Body rigid like a plank from heels to head. Pull rings to lower ribs, pause 1 sec squeezing shoulder blades together. Amazing upper-back posture builder + swim pull stamina!',
    scale: 'Step feet back (more upright body angle).',
    rxPlus: 'Elevate feet on wooden bench / low plyo box (horizontal ring rows).',
    alts: {
      hotel_gym: { name: 'Chest-Supported DB Row (Incline Bench)', equipment: 'Bench + Dumbbells' },
      hotel_room: { name: 'Seated Heavy Band Row (Feet Anchored)', equipment: 'Resistance band' }
    },
    quickSwaps: ['banded_pullup', 'strict_pullup_cluster']
  },
  ring_pushup: {
    id: 'ring_pushup',
    name: 'Gymnastic Ring Push-Ups',
    equipment: 'Wooden gymnastic rings (low)',
    backRisk: 'safe',
    cue: 'Rings set 20–40 cm off floor. Keep hollow core (do NOT let hips sag!). Lower chest between rings and turn rings out slightly at lockout.',
    scale: 'Raise rings higher (incline ring push-ups) or standard floor push-ups.',
    rxPlus: 'Rings low with feet elevated on low plyo box, or transition to Ring Dips.',
    alts: {
      hotel_gym: { name: 'DB Floor Press or Tempo Push-Ups', equipment: 'Dumbbells / Bodyweight' },
      hotel_room: { name: 'Banded Push-Ups / Deficit Push-Ups', equipment: 'Resistance band' }
    },
    quickSwaps: ['ring_dip', 'pushup_standard']
  },
  ring_dip: {
    id: 'ring_dip',
    name: 'Ring Support Hold & Ring Dips',
    equipment: 'Wooden gymnastic rings (+ band)',
    backRisk: 'safe',
    cue: 'Lock elbows straight at top and turn rings slightly out (RTO support). Lower with shoulders over rings until biceps touch rings, press smoothly back up.',
    scale: 'Loop your resistance band across both rings under knees, or do Ring Support Holds + Ring Push-Ups.',
    rxPlus: 'Strict unbroken Ring Dips or Weighted Dips with Dip Belt.',
    alts: {
      hotel_gym: { name: 'Parallel Bar / Bench Dips or DB Incline Press', equipment: 'Bench + Dumbbells' },
      hotel_room: { name: 'Chair Dips + Pike Push-Ups', equipment: 'Bodyweight' }
    },
    quickSwaps: ['ring_pushup', 'half_kneeling_kb_press']
  },
  pushup_standard: {
    id: 'pushup_standard',
    name: 'Hand-Release / Strict Push-Ups',
    equipment: 'Floor mat',
    backRisk: 'safe',
    cue: 'Squeeze glutes and quads so torso and hips rise as ONE piece — no worming the low back off the floor!',
    scale: 'Incline push-ups with hands on wooden bench or low plyo box.',
    rxPlus: 'Ring push-ups or feet-elevated push-ups.',
    alts: {
      hotel_gym: { name: 'Strict Push-Ups / DB Bench Press', equipment: 'Bodyweight / Bench' },
      hotel_room: { name: 'Strict / Banded Push-Ups', equipment: 'Bodyweight / Band' }
    },
    quickSwaps: ['ring_pushup', 'ring_dip']
  },
  rope_climb: {
    id: 'rope_climb',
    name: 'Climbing Rope Pulls / J-Hook Rope Climbs',
    equipment: 'Climbing rope',
    backRisk: 'safe',
    cue: 'Phase 1–2: Lay-to-stand hand-over-hand rope pulls from floor or seated pull-to-stand (huge grip & lat strength). Phase 3–4: Practice J-hook foot clamp and controlled climbs.',
    scale: 'Floor-to-stand hand-over-hand rope pulls (zero height risk, massive back/grip stimulus).',
    rxPlus: 'Full 4.5 m rope climbs with J-hook foot lock or legless partial climbs.',
    alts: {
      hotel_gym: { name: 'Towel Pull-Ups or Heavy Alternating DB Rows', equipment: 'Pull-up bar / DB' },
      hotel_room: { name: 'Heavy Band Pull-Downs + Towel Isometric Pulls', equipment: 'Resistance band + Towel' }
    },
    quickSwaps: ['strict_pullup_cluster', 'ring_row']
  },
  half_kneeling_kb_press: {
    id: 'half_kneeling_kb_press',
    name: 'Half-Kneeling Single-Arm KB Overhead Press',
    equipment: 'Kettlebell + Floor mat',
    backRisk: 'safe',
    cue: 'One knee down on mat (back glute squeezed HARD!). Half-kneeling locks out lower-back hyperextension while building rock-solid overhead strength and shoulder stability.',
    scale: 'Lighter KB, 3 sec controlled lowering.',
    rxPlus: 'Standing Strict Double KB Press or Double KB Push Press.',
    alts: {
      hotel_gym: { name: 'Half-Kneeling Single-Arm DB Press', equipment: 'Dumbbell' },
      hotel_room: { name: 'Half-Kneeling Banded Overhead Press / Pike Push-Up', equipment: 'Resistance band' }
    },
    quickSwaps: ['double_kb_push_press', 'ring_pushup']
  },
  double_kb_push_press: {
    id: 'double_kb_push_press',
    name: 'Double KB Push Press / Push Jerk',
    equipment: '2 Kettlebells',
    backRisk: 'moderate',
    yellowBackAlt: 'half_kneeling_kb_press',
    redBackAlt: 'half_kneeling_kb_press',
    cue: 'Short vertical dip (torso straight up, knees forward), explosive hip-leg drive, punch arms overhead with ribs braced down.',
    scale: 'Single-arm KB Push Press or Half-Kneeling Strict Press.',
    rxPlus: 'Heavy Double KB Push Jerk (2x20–24 kg) or Barbell Push Press when Rig+Barbell enabled.',
    alts: {
      full_gym: { name: 'Barbell Push Press / Push Jerk', equipment: 'Main-floor Barbell' },
      hotel_gym: { name: 'Double DB Push Press', equipment: '2 Dumbbells' },
      hotel_room: { name: 'Pike Push-Ups + Banded Push Press', equipment: 'Bodyweight / Band' }
    },
    quickSwaps: ['half_kneeling_kb_press', 'wall_walk']
  },
  wall_walk: {
    id: 'wall_walk',
    name: 'Wall Walks / Pike Box Handstand Holds',
    equipment: 'Wall / 24" Plyo box',
    backRisk: 'moderate',
    yellowBackAlt: 'ring_pushup',
    redBackAlt: 'ring_pushup',
    cue: 'Maintain tight hollow core the entire time! Never let belly sag toward the wall. Step hands smoothly as far as shoulder mobility allows.',
    scale: 'Feet on 24" wooden box in Pike Hold (30 sec) or shoulder taps.',
    rxPlus: 'Full chest-to-wall walks or Box/Wall Handstand Push-Ups (CrossFit Open staple!).',
    alts: {
      hotel_gym: { name: 'Bench Pike Hold + Shoulder Taps', equipment: 'Bench' },
      hotel_room: { name: 'Wall Walks (Clear Wall) or Pike Push-Ups', equipment: 'Bodyweight' }
    },
    quickSwaps: ['ring_pushup', 'half_kneeling_kb_press']
  },

  // =========================================================
  // HINGE, POSTERIOR CHAIN & ODD OBJECTS
  // =========================================================
  kb_rdl: {
    id: 'kb_rdl',
    name: 'Kettlebell Romanian Deadlift (RDL)',
    equipment: '1–2 Kettlebells',
    backRisk: 'safe',
    yellowBackAlt: 'back_ext_iso',
    redBackAlt: 'glute_bridge',
    cue: 'Soft knees, push hips STRAIGHT BACK like closing a car door with your butt. Spine stays board-flat; stop mid-shin when hamstrings tighten, drive hips through.',
    scale: 'Single heavy KB held between legs, or Kickstand (staggered-stance) KB RDL for extra back safety.',
    rxPlus: 'Double heavy KB RDL (2x24–32 kg) or Barbell Deadlift (when Rig+Barbell enabled).',
    alts: {
      full_gym: { name: 'Barbell Romanian Deadlift / Deadlift', equipment: 'Main-floor Barbell' },
      hotel_gym: { name: 'Double DB Romanian Deadlift', equipment: '2 Dumbbells' },
      hotel_room: { name: 'Heavy Banded RDL / Single-Leg Hip Hinge', equipment: 'Resistance band' }
    },
    quickSwaps: ['back_ext_reps', 'glute_bridge']
  },
  kb_swing: {
    id: 'kb_swing',
    name: 'Russian Kettlebell Swings (Eye Level)',
    equipment: 'Kettlebell',
    backRisk: 'moderate',
    yellowBackAlt: 'glute_bridge',
    redBackAlt: 'back_ext_iso',
    cue: 'Hinge late (wait until forearms almost touch thighs!), snap hips forward with glutes squeezed and ribs braced down at top. Never squat the swing or lean back!',
    scale: 'Moderate weight, crisp sets of 10–12 (stop well before low-back fatigue).',
    rxPlus: '24 kg Russian or American KB swings in CrossFit metcons (Helen-style!).',
    alts: {
      hotel_gym: { name: 'DB Swings or Fast DB Hip-Hinge Clean', equipment: 'Dumbbell' },
      hotel_room: { name: 'Banded Pull-Throughs (Explosive Hip Snap)', equipment: 'Resistance band' }
    },
    quickSwaps: ['kb_rdl', 'back_ext_reps']
  },
  sandbag_clean: {
    id: 'sandbag_clean',
    name: 'Sandbag Ground-to-Shoulder / Sandbag Clean',
    equipment: 'Sandbag',
    backRisk: 'high',
    yellowBackAlt: 'kb_rdl',
    redBackAlt: 'suitcase_carry',
    cue: 'Set back flat over bag, pull bag to lap FIRST, pause/reset spine tall, then explode hips to pop bag onto shoulder. Never round lower back off the floor!',
    scale: 'Lighter sandbag OR Double KB Hang Power Clean.',
    rxPlus: 'Heavy sandbag over-the-shoulder reps (functional CrossFit Games stimulus!).',
    alts: {
      full_gym: { name: 'Barbell Hang Power Clean / Power Clean', equipment: 'Main-floor Barbell' },
      hotel_gym: { name: 'Double DB Hang Power Clean', equipment: '2 Dumbbells' },
      hotel_room: { name: 'Explosive Broad Jumps + Banded High Pulls', equipment: 'Resistance band' }
    },
    quickSwaps: ['kb_rdl', 'sandbag_carry']
  },
  sandbag_carry: {
    id: 'sandbag_carry',
    name: 'Sandbag Bear-Hug or Shoulder Carry',
    equipment: 'Sandbag',
    backRisk: 'moderate',
    yellowBackAlt: 'suitcase_carry',
    redBackAlt: 'suitcase_carry',
    cue: 'Hug bag high on chest, squeeze glutes, take brisk short steps without leaning backward. Builds brutal athletic trunk stamina and work capacity.',
    scale: 'Lighter sandbag or KB Farmer’s Carry.',
    rxPlus: 'Heavy sandbag 40 m unbroken shuttle carries.',
    alts: {
      hotel_gym: { name: 'Heavy DB Farmer’s Carry', equipment: '2 Heavy Dumbbells' },
      hotel_room: { name: 'Loaded Backpack March / Bear Crawl', equipment: 'Bodyweight' }
    },
    quickSwaps: ['suitcase_carry', 'kb_rdl']
  },

  // =========================================================
  // ENGINE, CARDIO & METCON CONDITIONING
  // =========================================================
  c2_rower_z2: {
    id: 'c2_rower_z2',
    name: 'Concept2 RowErg — Zone 2 Aerobic Engine',
    equipment: 'Concept2 rowing machine',
    backRisk: 'safe',
    cue: 'Damper 4–5 (drag ~115–125). Sit tall on sit-bones (NOT slouched!), drive with legs first, lean slightly back at 11 o’clock, pull to lower ribs. Conversational nasal-breathing pace (20–22 spm). Huge running & swimming aerobic carryover!',
    scale: 'Take a 30 sec stand-and-shake every 5 min if lower back tightens while sitting.',
    rxPlus: 'Hold steady split (e.g., 2:00–2:08/500m) with strict stroke rate 20–22 spm. Optional outdoor swap: 20–25 min easy Zone 2 jog or swim.',
    alts: {
      hotel_gym: { name: 'Treadmill Incline Brisk Walk / Easy Jog or Stationary Bike (Zone 2)', equipment: 'Cardio machine' },
      hotel_room: { name: 'Outdoor Easy Zone 2 Run or Shadow-Box + Step-Jack Flow (Zone 2)', equipment: 'Bodyweight' }
    },
    quickSwaps: ['air_bike_z2']
  },
  c2_rower_intervals: {
    id: 'c2_rower_intervals',
    name: 'Concept2 RowErg — Threshold / Power Intervals',
    equipment: 'Concept2 rowing machine',
    backRisk: 'moderate',
    yellowBackAlt: 'air_bike_intervals',
    redBackAlt: 'air_bike_z2',
    cue: 'Hard, crisp leg drive at 26–30 spm without collapsing torso at the catch. Breathe rhythmically (exhale at finish). Builds head-to-head CrossFit metcon engine & 2K Row speed!',
    scale: 'Keep effort at 80% (RPE 7.5), crisp posture over raw wattage.',
    rxPlus: 'Target < 1:50/500m splits on 250–500 m repeats.',
    alts: {
      hotel_gym: { name: 'Treadmill Tempo Intervals or Stationary Bike Sprints', equipment: 'Cardio machine' },
      hotel_room: { name: 'Outdoor Run Intervals (400 m) or Shuttle Sprints / High-Knee EMOM', equipment: 'Bodyweight' }
    },
    quickSwaps: ['air_bike_intervals', 'battle_ropes']
  },
  air_bike_z2: {
    id: 'air_bike_z2',
    name: 'Air Bike — Zone 2 Steady Flush',
    equipment: 'Air bike',
    backRisk: 'safe',
    cue: 'Seat height: slight knee bend at bottom of pedal stroke. Sit tall, push & pull smoothly with arms + legs at steady conversational pace (50–58 RPM). Zero impact, spine-friendly cardio!',
    scale: 'Easy 45–50 RPM aerobic flush.',
    rxPlus: 'Hold 58–65 RPM steady aerobic output.',
    alts: {
      hotel_gym: { name: 'Stationary Bike or Elliptical (Zone 2)', equipment: 'Cardio machine' },
      hotel_room: { name: 'Brisk Outdoor Walk / Easy Jog or Marching + Band Shadow Flow', equipment: 'Bodyweight' }
    },
    quickSwaps: ['c2_rower_z2']
  },
  air_bike_intervals: {
    id: 'air_bike_intervals',
    name: 'Air Bike — Calories / Threshold Intervals',
    equipment: 'Air bike',
    backRisk: 'safe',
    cue: 'Drive hard through BOTH handles and pedals while keeping torso upright (don’t hunch forward!). Safest high-intensity conditioning tool for your lower back!',
    scale: '10–12 cal / work interval at RPE 7.5.',
    rxPlus: '15–20+ cal sprints at 68–75+ RPM (true CrossFit class competition pace!).',
    alts: {
      hotel_gym: { name: 'Stationary Bike High-Resistance Intervals or Treadmill Hill Sprints', equipment: 'Cardio machine' },
      hotel_room: { name: 'Mountain Climbers + Step-Back Burpee Intervals', equipment: 'Bodyweight' }
    },
    quickSwaps: ['c2_rower_intervals', 'battle_ropes']
  },
  battle_ropes: {
    id: 'battle_ropes',
    name: 'Battle Rope Alternating Waves / Slams',
    equipment: 'Battle ropes',
    backRisk: 'safe',
    yellowBackAlt: 'air_bike_intervals',
    redBackAlt: 'air_bike_z2',
    cue: 'Athletic quarter-squat stance, chest tall, ribs braced. Whip fast waves to the anchor using shoulders, lats, and core — amazing anaerobic upper-body stamina for swimming & CrossFit!',
    scale: '20 sec on / 40 sec off alternating waves.',
    rxPlus: '30–40 sec rapid waves + power slams.',
    alts: {
      hotel_gym: { name: 'Fast Ski/DB Snatch Alternations or Bike Sprints', equipment: 'Dumbbell / Bike' },
      hotel_room: { name: 'Fast Shadow-Boxing Punches + Banded Rip Slams', equipment: 'Resistance band' }
    },
    quickSwaps: ['air_bike_intervals', 'c2_rower_intervals']
  },
  burpee_stepback: {
    id: 'burpee_stepback',
    name: 'Controlled Step-Back / Athletic Burpees',
    equipment: 'Floor mat',
    backRisk: 'moderate',
    yellowBackAlt: 'air_bike_intervals',
    redBackAlt: 'pushup_standard',
    cue: 'Step back cleanly to tight plank (ZERO hip sag into lower back!), lower chest with control, step or hop feet outside hands, jump & clap overhead.',
    scale: 'Elevated hands on wooden bench / low plyo box (zero lumbar snap!).',
    rxPlus: 'Crisp full-speed CrossFit Burpees or Burpee Box Jump-Overs.',
    alts: {
      hotel_gym: { name: 'Controlled Step-Back / Athletic Burpees', equipment: 'Floor mat' },
      hotel_room: { name: 'Controlled Step-Back / Athletic Burpees', equipment: 'Bodyweight' }
    },
    quickSwaps: ['air_bike_intervals', 'box_step_up']
  },
  bosu_ankle_balance: {
    id: 'bosu_ankle_balance',
    name: 'BOSU Single-Leg Balance + Calf/Ankle Armor',
    equipment: 'BOSU balance trainer',
    backRisk: 'safe',
    cue: 'Stand barefoot or in flat shoes on BOSU (flat side down first), slight knee bend, hold 30 sec/leg with eyes steady. Builds ankle/knee resilience for running & box jumps.',
    scale: 'Stand on floor mat for single-leg balance + 15 slow calf raises.',
    rxPlus: 'Add light KB passes around torso while balancing single-leg on BOSU.',
    alts: {
      hotel_gym: { name: 'Single-Leg Floor Balance + Elevated Calf Raises', equipment: 'Bodyweight' },
      hotel_room: { name: 'Single-Leg Eyes-Closed Balance + Slow Calf Raises', equipment: 'Bodyweight' }
    },
    quickSwaps: ['spine_decompression']
  }
};

Object.assign(EXERCISES, EXTRA_EXERCISES);
