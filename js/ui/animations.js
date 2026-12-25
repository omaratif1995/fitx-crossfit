import { EXTRA_VISUALS } from '../data/extra.js';

// Exercise Visual Representation & Step-by-Step Guide Library
// Every exercise has one 16:9 start -> finish illustration, its muscles and 3 plain steps.
// Never photos of real people: every picture is AI-made or drawn by tools/pictures (see tools/pictures/SOURCES.json).

export const EXERCISE_VISUAL_MAP = {
  // Spine, Core & Warm-up
  mcgill_big3: {
    img: 'mcgill_curlup',
    muscles: 'Deep Core • Lower Back',
    steps: ['Auto-guides 1 exercise at a time: Curl-Up → Side Plank Left → Side Plank Right → Bird-Dog.', 'Hold every position strictly with a neutral lower back.', 'Never rush — slow controlled breathing on every hold.']
  },
  mcgill_curlup: {
    img: 'mcgill_curlup',
    muscles: 'Deep Abs • Spine Stability',
    steps: ['Lie on your back with ONE knee bent and the other leg flat.', 'Slide both hands flat under your lower back to protect your natural arch.', 'Brace abs and lift head & shoulder blades just 2–3 cm off the floor; hold 8 sec, relax, repeat.']
  },
  mcgill_sideplank_left: {
    img: 'mcgill_sideplank',
    muscles: 'Left Obliques • Spine Armor',
    steps: ['Place your LEFT elbow directly under your left shoulder.', 'Lift hips off the mat into one straight line from ankles to head.', 'Squeeze glutes & breathe steadily behind a braced core.']
  },
  mcgill_sideplank_right: {
    img: 'mcgill_sideplank',
    flipX: true,
    muscles: 'Right Obliques • Spine Armor',
    steps: ['Roll onto your RIGHT side with right elbow directly under your shoulder.', 'Lift hips cleanly into one straight line without sagging.', 'Keep chest proud and breathe steadily until the chime.']
  },
  mcgill_birddog: {
    img: 'mcgill_birddog',
    muscles: 'Lower Back • Glutes • Core',
    steps: ['Start on hands and knees with a completely flat tabletop back.', 'Slowly reach opposite arm forward and push opposite heel straight back (not high up!).', 'Hold 6–8 sec without letting hips twist, then switch sides smoothly.']
  },
  scap_pullup: {
    img: 'scap_pullup',
    muscles: 'Lower Traps • Lats • Shoulders',
    steps: ['Hang from the pull-up bar with completely straight arms.', 'Pull shoulder blades smoothly down and back so your chest rises slightly.', 'Pause 1 sec, lower back to a relaxed hang, and repeat cleanly.']
  },
  rig_hang: {
    img: 'rig_hang',
    muscles: 'Lumbar Decompression • Grip',
    steps: ['Grip the pull-up bar gently (toes can lightly touch a box or floor).', 'Relax your torso and let gravity gently lengthen your lower back.', 'Take slow 4-second inhales and 6-second exhales.']
  },
  hip_9090: {
    img: 'hip_9090',
    muscles: 'Hip Flexors • Lower Back Relief',
    steps: ['Kneel on one knee on the floor mat with front foot planted flat.', 'Squeeze your back glute gently and shift hips slightly forward (tall chest).', 'Hold calmly, then switch legs halfway through the timer.']
  },
  dead_bug: {
    img: 'dead_bug',
    muscles: 'Deep Core • Spine Stability',
    steps: ['Lie on back with knees bent 90° and arms pointing straight up.', 'Press lower back gently flat into the floor.', 'Exhale slowly as opposite arm & leg extend, then return and switch.']
  },
  pallof_press: {
    img: 'pallof_press',
    muscles: 'Anti-Rotation Core • Obliques',
    steps: ['Anchor band at chest height on rig and step sideways for tension.', 'Stand tall, squeeze glutes, hold band at center of chest.', 'Press hands straight forward without letting your torso twist.']
  },
  back_ext_iso: {
    img: 'back_ext',
    muscles: 'Lower Back • Glutes • Hamstrings',
    steps: ['Set pad just below hip bones on the 45° back-extension bench.', 'Hold torso in one straight neutral line with legs (squeeze glutes).', 'Stop flat — NEVER arch past straight!']
  },
  back_ext_reps: {
    img: 'back_ext',
    muscles: 'Glutes • Hamstrings • Back',
    steps: ['Hinge forward from your hips keeping your spine long and neutral.', 'Squeeze glutes & hamstrings to rise to a straight body line.', 'Pause 1–2 sec flat at top — avoid over-arching your lower back.']
  },
  glute_bridge: {
    img: 'glute_bridge',
    muscles: 'Glutes • Hamstrings',
    steps: ['Lie on mat with knees bent, feet flat, ribs tucked down.', 'Drive through heels to lift hips into a straight shoulder-to-knee line.', 'Squeeze glutes hard for 2 sec without arching your lower back.']
  },
  hollow_hold: {
    img: 'hollow_hold',
    muscles: 'Full Anterior Core',
    steps: ['Lie on mat and glue your lower back flat into the floor.', 'Lift shoulder blades & legs into a tight banana shape.', 'Bend knees immediately if your lower back lifts off the mat.']
  },
  hanging_knee_raise: {
    img: 'hanging_knee_raise',
    muscles: 'Abs • Spine Decompression',
    steps: ['Hang with your back flat against the wooden stall bars.', 'Curl knees smoothly upward toward chest (zero swinging).', 'Lower slowly for 3 seconds to stay completely strict.']
  },
  toes_to_bar: {
    img: 'toes_to_bar',
    muscles: 'Abs • Lats • Grip',
    steps: ['Hang from pull-up bar and push down on bar with straight arms.', 'Lift knees or toes smoothly up to touch the bar.', 'Control the swing back without over-arching your low back.']
  },
  suitcase_carry: {
    img: 'suitcase_carry',
    muscles: 'Side Core • Grip • Spine Armor',
    steps: ['Hold one heavy kettlebell in ONE hand at your side like a suitcase.', 'Walk tall with shoulders dead level — resist leaning sideways.', 'Switch hands halfway through the distance.']
  },
  spine_decompression: {
    img: 'spine_decompression',
    muscles: 'Lumbar Relief • Hips • Mobility',
    steps: ['Hang gently from rig/stall bars (toes lightly touching if needed) for 30–45s.', 'Let gravity gently lengthen and relax your lower back.', 'Follow with slow 90/90 hip switches and deep nasal exhales.']
  },
  shoulder_band_prep: {
    img: 'shoulder_band_prep',
    muscles: 'Upper Back • Shoulders',
    steps: ['Hold resistance band straight in front at shoulder height.', 'Pull band wide apart to chest by squeezing shoulder blades together.', 'Follow with smooth straight-arm scapular pull-ups on the rig.']
  },

  // Legs & Squats
  goblet_squat: {
    img: 'goblet_squat',
    muscles: 'Quads • Glutes • Core',
    steps: ['Hold kettlebell tight against chest with elbows tucked.', 'Sit hips down between knees (3 sec down), chest proud and tall.', 'Drive through your whole foot to stand strong.']
  },
  double_kb_front_squat: {
    img: 'double_kb_front_squat',
    muscles: 'Quads • Glutes • Upper Back',
    steps: ['Rack two kettlebells high on chest, wrists straight, forearms vertical.', 'Brace abs 360° and squat below parallel with tall torso.', 'Drive knees out and stand tall without leaning forward.']
  },
  sandbag_squat: {
    img: 'sandbag_squat',
    muscles: 'Legs • Core • Upper Back',
    steps: ['Bear-hug sandbag high against chest with proud upper back.', 'Drop hips deep into a full squat while squeezing the bag tight.', 'Drive strongly through mid-foot to stand tall.']
  },
  bulgarian_split_squat: {
    img: 'bulgarian_split_squat',
    muscles: 'Quads • Glutes • Running Stability',
    steps: ['Place back foot laces-down on wooden bench or low plyo box.', 'Lower back knee smoothly straight down with slight forward lean.', 'Drive cleanly through front heel — zero spine compression!']
  },
  cossack_squat: {
    img: 'cossack_squat',
    muscles: 'Inner Thighs • Hips • Quads',
    steps: ['Take a wide stance and shift weight fully onto one heel.', 'Keep opposite leg straight with toes pointed upward.', 'Hold TRX straps if needed for smooth depth.']
  },
  box_step_up: {
    img: 'box_step_up',
    muscles: 'Glutes • Quads • Knees',
    steps: ['Plant whole foot firmly on top of the wooden plyo box.', 'Stand tall driving only through the top leg (don’t bounce off back toe).', 'Lower slowly for 2 seconds with full knee control.']
  },
  box_jump: {
    img: 'box_jump',
    muscles: 'Explosive Legs • Conditioning',
    steps: ['Swing arms and jump explosively onto the 24-inch wooden box.', 'Land softly in a quarter squat and stand fully upright.', 'Always STEP DOWN one foot at a time to protect joints.']
  },
  wall_ball: {
    img: 'wall_ball',
    muscles: 'Legs • Shoulders • Lungs',
    steps: ['Hold wall ball high in front of face with elbows tucked.', 'Squat below parallel, then explode upward tossing ball to target.', 'Catch softly and flow smoothly into the next squat.']
  },
  kb_thruster: {
    img: 'kb_thruster',
    muscles: 'Full Body • Legs • Shoulders',
    steps: ['Drop into a full front squat with kettlebells racked at shoulders.', 'Drive explosively out of the bottom straight into overhead press.', 'Keep ribs braced down at top — never lean back.']
  },

  // Pull-Ups, Back & Gymnastics
  strict_pullup_cluster: {
    img: 'strict_pullup',
    muscles: 'Lats • Upper Back • Biceps',
    steps: ['Start in a full dead hang with hollow core (legs slightly forward).', 'Pull elbows down to ribs until chin clears the bar cleanly.', 'Lower for 2 seconds; stop 1–2 reps shy of failure for fast gains.']
  },
  weighted_pullup: {
    img: 'weighted_pullup',
    muscles: 'Max Back & Pull Strength',
    steps: ['Loop the dip belt securely with plate hanging between thighs.', 'Keep hollow torso and pull chin cleanly over bar.', 'Lower smoothly with full control back to dead hang.']
  },
  banded_pullup: {
    img: 'banded_pullup',
    muscles: 'Lats • Pull-Up Volume',
    steps: ['Loop resistance band over bar and under foot or knee.', 'Pull smoothly chin-over-bar with tight hollow body.', 'Lower cleanly — use just enough band for crisp unbroken reps.']
  },
  ring_row: {
    img: 'ring_row',
    muscles: 'Mid-Back • Lats • Posture',
    steps: ['Hold wooden rings and walk feet forward to lean back in a plank.', 'Keep body rigid from heels to head (squeeze glutes).', 'Pull rings to lower ribs, pause 1 sec squeezing shoulder blades.']
  },
  ring_pushup: {
    img: 'ring_pushup',
    muscles: 'Chest • Triceps • Core',
    steps: ['Set rings low; form a rigid hollow plank (zero hip sag!).', 'Lower chest smoothly between rings with elbows ~45°.', 'Press to lockout and gently turn rings out at top.']
  },
  ring_dip: {
    img: 'ring_dip',
    muscles: 'Chest • Triceps • Shoulders',
    steps: ['Press to straight-arm support on rings, shoulders pushed down.', 'Lower slowly until shoulders reach rings (add band if needed).', 'Press smoothly back to locked-out support.']
  },
  pushup_standard: {
    img: 'pushup_standard',
    muscles: 'Chest • Triceps • Core',
    steps: ['Hands beneath shoulders, glutes & abs braced tight.', 'Lower chest all the way to mat in one rigid line.', 'Press up as a single board — never let hips sag.']
  },
  rope_climb: {
    img: 'rope_climb',
    muscles: 'Grip • Lats • Full Back',
    steps: ['Level 1–2: Lie under rope and pull hand-over-hand to standing.', 'Lower hand-over-hand back down with tight core.', 'Level 3–4: Clamp rope with J-hook foot lock and climb smoothly.']
  },
  half_kneeling_kb_press: {
    img: 'half_kneeling_kb_press',
    muscles: 'Shoulders • Triceps • Core',
    steps: ['Kneel on one knee on mat (squeeze back glute hard to lock spine!).', 'Rack kettlebell on the kneeling-leg side, forearm vertical.', 'Press straight overhead until bicep aligns by ear.']
  },
  double_kb_push_press: {
    img: 'double_kb_push_press',
    muscles: 'Shoulders • Hips • Power',
    steps: ['Stand tall with two kettlebells racked and ribs braced down.', 'Dip knees straight down 10 cm, then drive hips explosively.', 'Punch both bells straight overhead to a crisp lockout.']
  },
  wall_walk: {
    img: 'wall_walk',
    muscles: 'Shoulders • Overhead Core',
    steps: ['Start in tight plank with feet pressed against the wall.', 'Walk feet up wall and hands back only while core stays rigid.', 'Walk back down slowly under complete control.']
  },

  // Hinge & Odd Objects
  kb_rdl: {
    img: 'kb_rdl',
    muscles: 'Hamstrings • Glutes • Back',
    steps: ['Soft knees, hold kettlebells close to thighs, chest proud.', 'Push hips STRAIGHT BACK until you feel strong hamstring tension.', 'Keep spine board-flat, then drive hips forward to stand.']
  },
  kb_swing: {
    img: 'kb_swing',
    muscles: 'Glutes • Hamstrings • Conditioning',
    steps: ['Hike bell high between thighs with a flat spine.', 'Snap hips forward explosively to float kettlebell to eye level.', 'Wait until arms touch ribs before hinging back!']
  },
  sandbag_clean: {
    img: 'sandbag_clean',
    muscles: 'Full Posterior Chain • Power',
    steps: ['Flatten back over sandbag and pull it cleanly to your lap first.', 'Reset tall chest, then explode hips to pop bag onto shoulder.', 'Control it down — never round lower back off the floor.']
  },
  sandbag_carry: {
    img: 'sandbag_carry',
    muscles: 'Full Trunk • Upper Back • Grit',
    steps: ['Hug sandbag high against chest with arms wrapped tight.', 'Stand tall, squeeze glutes, take brisk steady steps.', 'Breathe steadily behind braced abs without leaning back.']
  },

  // Cardio & Conditioning
  c2_rower_z2: {
    img: 'c2_rower',
    muscles: 'Heart & Lungs • Legs • Back',
    steps: ['Damper 4–5. Sit tall on sit-bones (don’t slouch!).', 'Drive legs first → slight lean back → pull handle to lower ribs.', 'Return arms → lean → knees at smooth conversational pace.']
  },
  c2_rower_intervals: {
    img: 'c2_rower',
    muscles: 'VO2 Max • Legs • Pulling Power',
    steps: ['Tall posture at catch; drive legs hard through footboard.', 'Pull briskly to lower ribs at 26–30 strokes/min.', 'Hold consistent splits without collapsing your lower back.']
  },
  air_bike_z2: {
    img: 'air_bike',
    muscles: 'Heart & Lungs • Zero-Impact',
    steps: ['Adjust seat so knee has slight bend at bottom of pedal stroke.', 'Sit upright — push & pull handles smoothly with legs.', 'Hold conversational Zone 2 pace (50–58 RPM).']
  },
  air_bike_intervals: {
    img: 'air_bike',
    muscles: 'Anaerobic Engine • Back-Safe',
    steps: ['Keep chest upright — don’t hunch over when pushing hard!', 'Drive forcefully with BOTH arms and legs together.', 'Safest high-intensity conditioning machine for your lower back.']
  },
  battle_ropes: {
    img: 'battle_ropes',
    muscles: 'Shoulders • Lats • Cardio',
    steps: ['Drop into athletic quarter-squat with tall braced chest.', 'Whip fast alternating waves all the way to the anchor.', 'Keep rhythmic steady breaths — don’t hold your breath!']
  },
  burpee_stepback: {
    img: 'burpee_stepback',
    muscles: 'Full Body Conditioning',
    steps: ['Hands down and step feet cleanly back to a rigid plank.', 'Lower chest with control (zero hip sag!), step feet up.', 'Stand tall and add a crisp overhead hop & clap.']
  },
  bosu_ankle_balance: {
    img: 'bosu_ankle_balance',
    muscles: 'Ankles • Hips • Running Armor',
    steps: ['Stand on one foot in center of BOSU (or floor), knee slightly soft.', 'Fix eyes on a steady spot ahead and balance 30 sec/leg.', 'Builds bulletproof ankle & knee stability for running.']
  }
};

Object.assign(EXERCISE_VISUAL_MAP, EXTRA_VISUALS);

export function getExerciseMeta(exId) {
  return (
    EXERCISE_VISUAL_MAP[exId] || {
      img: 'goblet_squat',
      muscles: 'Full Body Athletic',
      steps: ['Set a tall, braced core before moving.', 'Move smoothly through full pain-free range.', 'Control every rep and breathe steadily.']
    }
  );
}

/**
 * Renders the crisp 16:9 Start -> Finish illustrated exercise card.
 */
export function renderExerciseAnimation(exId, compact = false) {
  const { img, flipX } = getExerciseMeta(exId);
  const src = `./assets/exercises/${img}.webp`;
  const cls = compact ? 'ex-visual-frame ex-visual-sm' : 'ex-visual-frame';
  const flipStyle = flipX ? ' style="transform:scaleX(-1)"' : '';
  return `
    <div class="${cls}">
      <img src="${src}" alt="Start to finish exercise demonstration" class="ex-visual-img"${flipStyle} loading="eager" decoding="async" />
    </div>
  `;
}
