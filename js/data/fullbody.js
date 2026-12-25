// 7-day full-body program for a minimal functional rig gym area.
// Every day starts by moving every joint, then trains legs, pushing, pulling, core and heart.
// Muscle part: two pairs of basic lifts, 40-60 s of slow reps per set. Sweat part: stations by the clock.
// Thursday and Sunday are lighter on purpose, so seven days in a row stay possible.

// A slot is an exercise id, or a list of [level 1, level 2, level 3, level 4].
const SQUAT = ['goblet_squat', 'double_kb_front_squat', 'double_kb_front_squat', 'double_kb_front_squat'];
const PULLUP = ['banded_pullup', 'banded_pullup', 'strict_pullup_cluster', 'weighted_pullup'];
const PUSHUP = ['pushup_standard', 'ring_pushup', 'ring_pushup', 'ring_pushup'];
const PRESS = ['half_kneeling_kb_press', 'half_kneeling_kb_press', 'double_kb_push_press', 'double_kb_push_press'];
const BOX = ['box_step_up', 'box_step_up', 'box_jump', 'box_jump'];

export const FULLBODY_DAYS = [
  { id: 1, day: 'Mon', name: 'Monday', title: 'Squat & Pull-Up', line: 'Legs, back and chest, then rower and ropes',
    a: [SQUAT, PULLUP], b: ['kb_floor_press', 'kb_rdl'], pump: ['kb_curl', 'dead_bug'],
    sweat: ['c2_rower_intervals', 'wall_ball', 'battle_ropes', 'sandbag_carry'] },
  { id: 2, day: 'Tue', name: 'Tuesday', title: 'Press & Row', line: 'Shoulders, back and legs, then bike and swings',
    a: [PRESS, 'back_ext_reps'], b: ['kb_row', 'bulgarian_split_squat'], pump: ['kb_triceps', 'hanging_knee_raise'],
    sweat: ['air_bike_intervals', 'kb_swing', 'burpee_stepback', BOX] },
  { id: 3, day: 'Wed', name: 'Wednesday', title: 'Sandbag & Push-Up', line: 'Legs, chest and back, then rower and carries',
    a: ['sandbag_squat', 'ring_row'], b: [PUSHUP, 'kb_rdl'], pump: ['kb_curl', 'shoulder_band_prep'],
    sweat: ['c2_rower_intervals', 'suitcase_carry', 'battle_ropes', BOX] },
  { id: 4, day: 'Thu', name: 'Thursday', title: 'Easy Pump', easy: true, line: 'Light weights, then easy bike and rower',
    a: ['goblet_squat', 'ring_row'], b: ['half_kneeling_kb_press', 'back_ext_iso'], pump: ['dead_bug', 'shoulder_band_prep'],
    sweat: ['air_bike_z2', 'suitcase_carry', 'c2_rower_z2', 'glute_bridge'] },
  { id: 5, day: 'Fri', name: 'Friday', title: 'Big Pump', line: 'Legs, back, chest and arms, then bike and wall balls',
    a: ['bulgarian_split_squat', PULLUP], b: ['kb_floor_press', 'back_ext_reps'], pump: ['kb_curl', 'kb_triceps'],
    sweat: ['air_bike_intervals', 'wall_ball', 'battle_ropes', 'burpee_stepback'] },
  { id: 6, day: 'Sat', name: 'Saturday', title: 'CrossFit Mix', line: 'Squat, press and row, then the longest sweat part',
    a: [SQUAT, PRESS], b: ['kb_row', PUSHUP], pump: ['kb_triceps', 'hanging_knee_raise'],
    sweat: ['c2_rower_intervals', 'kb_swing', BOX, 'sandbag_carry', 'air_bike_intervals'] },
  { id: 7, day: 'Sun', name: 'Sunday', title: 'Easy Full Body', easy: true, line: 'Light full body, then easy rower and bike',
    a: ['box_step_up', 'ring_row'], b: ['pushup_standard', 'glute_bridge'], pump: ['kb_curl', 'dead_bug'],
    sweat: ['c2_rower_z2', 'suitcase_carry', 'air_bike_z2', 'shoulder_band_prep'] }
];

// Done one arm or leg at a time: the set is longer and the voice says "switch sides" halfway.
export const ONE_SIDED = new Set([
  'kb_row', 'half_kneeling_kb_press', 'bulgarian_split_squat', 'suitcase_carry',
  'tspine_rotation', 'greatest_stretch', 'ankle_rock', 'chest_stretch', 'hip_9090'
]);

// Careful first weights (kg). The app then remembers the last weight used.
export const START_KG = {
  goblet_squat: 12, double_kb_front_squat: 10, sandbag_squat: 15, bulgarian_split_squat: 8, box_step_up: 8,
  kb_rdl: 16, kb_swing: 12, kb_row: 12, kb_floor_press: 8, half_kneeling_kb_press: 8, double_kb_push_press: 8,
  kb_curl: 8, kb_triceps: 8, suitcase_carry: 16, sandbag_carry: 15, wall_ball: 6, weighted_pullup: 5
};

export const SWEAT_RX = {
  c2_rower_intervals: 'Strong, steady pulls', air_bike_intervals: 'Fast, but you could hold it',
  c2_rower_z2: 'Easy: you can still talk', air_bike_z2: 'Easy: you can still talk',
  kb_swing: 'Smooth swings, power from the hips', wall_ball: 'Steady reps, deep squat',
  battle_ropes: 'Fast waves, don’t stop', sandbag_carry: 'Keep walking, bag high on your chest',
  suitcase_carry: 'Walk tall, don’t lean', burpee_stepback: 'Steady pace, step back, don’t jump',
  box_step_up: 'Change legs every rep', box_jump: 'Jump up softly, step down',
  glute_bridge: 'Slow reps, squeeze at the top', shoulder_band_prep: 'Slow reps, squeeze your shoulder blades'
};

// Which joints each mobility move covers; the test makes sure every length covers all of them.
export const JOINTS = ['Neck', 'Shoulders', 'Elbows', 'Wrists', 'Spine', 'Hips', 'Knees', 'Ankles'];
export const JOINT_MAP = {
  neck_circles: ['Neck'], arm_circles: ['Shoulders', 'Elbows'], wrist_rocks: ['Wrists', 'Elbows'],
  cat_cow: ['Spine', 'Neck'], tspine_rotation: ['Spine', 'Shoulders'], greatest_stretch: ['Hips', 'Spine'],
  ankle_rock: ['Ankles', 'Knees'], deep_squat_hold: ['Hips', 'Knees', 'Ankles'], down_dog: ['Ankles', 'Shoulders'],
  childs_pose: ['Spine', 'Hips', 'Knees'], chest_stretch: ['Shoulders'], hip_9090: ['Hips'], glute_bridge: ['Hips'], rig_hang: ['Spine', 'Shoulders']
};

// Standing moves first, then the floor, and back up with the deep squat, ready for the first lift.
const MOBILITY = {
  30: ['neck_circles', 'arm_circles', 'wrist_rocks', 'cat_cow', 'greatest_stretch', 'glute_bridge', 'deep_squat_hold'],
  45: ['neck_circles', 'arm_circles', 'wrist_rocks', 'cat_cow', 'childs_pose', 'tspine_rotation', 'greatest_stretch', 'ankle_rock', 'glute_bridge', 'deep_squat_hold'],
  60: ['chest_stretch', 'neck_circles', 'arm_circles', 'wrist_rocks', 'cat_cow', 'childs_pose', 'tspine_rotation', 'greatest_stretch', 'hip_9090', 'ankle_rock', 'down_dog', 'glute_bridge', 'deep_squat_hold']
};

// Rounds per part for each length: [pair A, pair B, arms & core, sweat].
export const SHAPES = {
  30: { a: 3, b: 3, pump: 0, sweat: 1, mobility: MOBILITY[30], hold: 28 },
  45: { a: 4, b: 3, pump: 2, sweat: 2, mobility: MOBILITY[45], hold: 32 },
  60: { a: 4, b: 4, pump: 3, sweat: 3, mobility: MOBILITY[60], hold: 34 }
};

// Short, plain names for the 7-day program.
export const PLAIN_NAMES = {
  goblet_squat: 'Goblet Squat', double_kb_front_squat: 'Kettlebell Front Squat', sandbag_squat: 'Sandbag Squat',
  bulgarian_split_squat: 'Split Squat', box_step_up: 'Box Step-Up', box_jump: 'Box Jump',
  banded_pullup: 'Pull-Up with Band', strict_pullup_cluster: 'Pull-Up', weighted_pullup: 'Pull-Up with Weight', ring_row: 'Ring Row',
  kb_row: 'Kettlebell Row', pushup_standard: 'Push-Up', ring_pushup: 'Ring Push-Up', kb_floor_press: 'Floor Press',
  half_kneeling_kb_press: 'Shoulder Press', double_kb_push_press: 'Push Press', kb_rdl: 'Romanian Deadlift', back_ext_reps: 'Back Extension',
  back_ext_iso: 'Back Extension Hold', glute_bridge: 'Glute Bridge', kb_curl: 'Biceps Curl', kb_triceps: 'Triceps Extension',
  dead_bug: 'Dead Bug', hanging_knee_raise: 'Hanging Knee Raise', shoulder_band_prep: 'Band Pull-Apart',
  c2_rower_intervals: 'Rower', c2_rower_z2: 'Easy Rower', air_bike_intervals: 'Air Bike', air_bike_z2: 'Easy Air Bike',
  kb_swing: 'Kettlebell Swing', wall_ball: 'Wall Ball', battle_ropes: 'Battle Ropes', burpee_stepback: 'Step-Back Burpee',
  sandbag_carry: 'Sandbag Carry', suitcase_carry: 'One-Hand Carry',
  neck_circles: 'Neck', arm_circles: 'Arm Circles', wrist_rocks: 'Wrists & Elbows', cat_cow: 'Cat-Cow', tspine_rotation: 'Upper-Back Rotation',
  greatest_stretch: 'Lunge & Reach', ankle_rock: 'Ankle Rocks', deep_squat_hold: 'Deep Squat Hold', down_dog: 'Down Dog',
  childs_pose: 'Child’s Pose', chest_stretch: 'Chest Stretch', hip_9090: 'Hip Stretch'
};
