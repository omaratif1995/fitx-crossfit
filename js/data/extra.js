// Exercises added for the 7-day full-body program: four basic muscle builders and the
// joint-by-joint mobility moves. Pictures: assets/exercises, made by tools/pictures.

const mob = (id, name, equipment, cue, scale) => ({
  id, name, equipment, station: 'mat', backRisk: 'safe', cue,
  scale, rxPlus: 'Breathe out longer and go a little further each time.', alts: {}, quickSwaps: []
});

export const EXTRA_EXERCISES = {
  kb_row: {
    id: 'kb_row', name: 'One-Arm Kettlebell Row', equipment: 'Kettlebell + wooden bench', backRisk: 'safe',
    yellowBackAlt: 'ring_row', redBackAlt: 'ring_row',
    cue: 'One hand on the bench, back flat. Pull the kettlebell to your hip.',
    scale: 'Lighter kettlebell, slower lowering.', rxPlus: 'Heavier kettlebell with a 1-second squeeze at the top.',
    alts: {}, quickSwaps: ['ring_row', 'banded_pullup']
  },
  kb_floor_press: {
    id: 'kb_floor_press', name: 'Kettlebell Floor Press', equipment: '2 kettlebells + floor mat', backRisk: 'safe',
    cue: 'Lie on your back, knees bent. Press up, lower until your elbows touch the floor.',
    scale: 'One kettlebell held with both hands.', rxPlus: 'Heavier kettlebells, 3 seconds down.',
    alts: {}, quickSwaps: ['pushup_standard', 'ring_pushup']
  },
  kb_curl: {
    id: 'kb_curl', name: 'Kettlebell Biceps Curl', equipment: 'Kettlebell', backRisk: 'safe',
    cue: 'Elbows stay at your ribs. Curl up, lower slowly.',
    scale: 'One light kettlebell held with both hands.', rxPlus: '3 seconds down on every rep.',
    alts: {}, quickSwaps: ['ring_row', 'banded_pullup']
  },
  kb_triceps: {
    id: 'kb_triceps', name: 'Kettlebell Triceps Extension', equipment: 'Kettlebell', backRisk: 'safe',
    cue: 'Kettlebell overhead in both hands. Bend only the elbows, then straighten.',
    scale: 'Lighter kettlebell, or do it sitting on the bench.', rxPlus: '3 seconds down on every rep.',
    alts: {}, quickSwaps: ['pushup_standard', 'ring_pushup']
  },
  neck_circles: mob('neck_circles', 'Neck Nods & Half Circles', 'Standing', 'Chin to chest, look up, then slow half circles from side to side.', 'Smaller movement.'),
  arm_circles: mob('arm_circles', 'Big Arm Circles', 'Standing', 'Big slow circles with straight arms. Change direction halfway.', 'Bend your elbows for smaller circles.'),
  wrist_rocks: mob('wrist_rocks', 'Wrist & Elbow Rocks', 'Floor mat', 'On hands and knees, rock your weight forward over your hands and back.', 'Put less weight on your hands.'),
  cat_cow: mob('cat_cow', 'Cat-Cow (Spine)', 'Floor mat', 'Round your back up like a cat, then let it sink gently and look up.', 'Smaller, pain-free movement.'),
  tspine_rotation: mob('tspine_rotation', 'Upper-Back Rotation', 'Floor mat', 'On hands and knees, reach one arm up to the ceiling and follow it with your eyes.', 'Hand behind your head instead of a straight arm.'),
  greatest_stretch: mob('greatest_stretch', 'Lunge & Reach (Hips + Upper Back)', 'Floor mat', 'Long lunge, one hand on the floor, other arm up to the ceiling.', 'Back knee down on the mat.'),
  ankle_rock: mob('ankle_rock', 'Ankle Rocks', 'Floor mat', 'Half kneeling, push your front knee past your toes with the heel down.', 'Hold the rig or a box for balance.'),
  deep_squat_hold: mob('deep_squat_hold', 'Deep Squat Hold (Hips, Knees, Ankles)', 'Floor mat', 'Sit into a deep squat, elbows press your knees out, chest up.', 'Hold on to the rig, or put small plates under your heels.'),
  down_dog: mob('down_dog', 'Down Dog & Calf Pedal', 'Floor mat', 'Hips high, push the floor away, press one heel down, then the other.', 'Keep both knees bent.'),
  childs_pose: mob('childs_pose', 'Child’s Pose', 'Floor mat', 'Sit back on your heels, reach your arms long, breathe into your back.', 'Rest your head on your hands.'),
  chest_stretch: { ...mob('chest_stretch', 'Chest & Shoulder Stretch at the Rig', 'Rig post', 'Hand on the post behind you, turn your chest away gently.', 'Lower your hand on the post.'), station: 'rig' }
};

export const EXTRA_VISUALS = {
  kb_row: { img: 'kb_row', muscles: 'Upper Back • Lats • Biceps', steps: ['One hand on the bench, back flat, kettlebell hanging under your shoulder.', 'Pull the kettlebell to your hip, elbow close to your body.', 'Lower for 2–3 seconds. Change arms when the voice says “switch sides”.'] },
  kb_floor_press: { img: 'kb_floor_press', muscles: 'Chest • Triceps • Shoulders', steps: ['Lie on your back, knees bent, one kettlebell in each hand, elbows on the floor.', 'Press both straight up over your chest.', 'Lower for 2–3 seconds until your elbows touch the floor softly.'] },
  kb_curl: { img: 'kb_curl', muscles: 'Biceps • Forearms', steps: ['Stand tall and hold the kettlebell with both hands in front of your hips.', 'Curl it up to your chest. Your elbows stay at your ribs.', 'Lower for 3 seconds. Don’t swing your back.'] },
  kb_triceps: { img: 'kb_triceps', muscles: 'Triceps • Shoulders', steps: ['Stand tall, ribs down, hold one kettlebell overhead with both hands.', 'Bend only your elbows and lower it behind your head.', 'Straighten your arms fully. Don’t lean back.'] },
  neck_circles: { img: 'neck_circles', muscles: 'Neck', steps: ['Stand tall, shoulders relaxed.', 'Slowly bring your chin to your chest, then look up.', 'Then roll your head from shoulder to shoulder across the front.'] },
  arm_circles: { img: 'arm_circles', muscles: 'Shoulders • Elbows', steps: ['Stand tall with long arms.', 'Draw the biggest slow circles you can.', 'Change direction when you are halfway.'] },
  wrist_rocks: { img: 'wrist_rocks', muscles: 'Wrists • Elbows • Forearms', steps: ['Hands and knees on the mat, fingers forward.', 'Rock your shoulders forward past your hands, then back.', 'Halfway, turn your fingers outwards and go on.'] },
  cat_cow: { img: 'cat_cow', muscles: 'Whole Spine', steps: ['Hands and knees on the mat.', 'Breathe out and round your back up, chin to chest.', 'Breathe in, let your belly sink gently and look up.'] },
  tspine_rotation: { img: 'tspine_rotation', muscles: 'Upper Back • Shoulders', steps: ['Hands and knees, hips stay still.', 'Lift one arm and turn your chest to that side, eyes on your hand.', 'Come back slowly. Change arms when the voice says “switch sides”.'] },
  greatest_stretch: { img: 'greatest_stretch', muscles: 'Hips • Hamstrings • Upper Back', steps: ['Take a long lunge and put one hand on the floor.', 'Turn and reach the other arm up to the ceiling.', 'Breathe out, repeat slowly. Change legs at “switch sides”.'] },
  ankle_rock: { img: 'ankle_rock', muscles: 'Ankles • Calves • Knees', steps: ['Kneel on one knee, front foot flat.', 'Push your front knee forward past your toes, heel stays down.', 'Rock back and repeat. Change legs at “switch sides”.'] },
  deep_squat_hold: { img: 'deep_squat_hold', muscles: 'Hips • Knees • Ankles', steps: ['Feet a bit wider than your shoulders.', 'Sit as low as you can with your heels down.', 'Press your knees out with your elbows and keep your chest up.'] },
  down_dog: { img: 'down_dog', muscles: 'Calves • Hamstrings • Shoulders', steps: ['Hands and feet on the floor, push your hips up and back.', 'Bend one knee and press the other heel down.', 'Change slowly from side to side.'] },
  childs_pose: { img: 'childs_pose', muscles: 'Lower Back • Lats • Hips', steps: ['Kneel and sit back on your heels.', 'Reach both arms long in front of you.', 'Breathe slowly into your lower back.'] },
  chest_stretch: { img: 'chest_stretch', muscles: 'Chest • Front Shoulders', steps: ['Stand next to the rig and put your hand on the post behind you.', 'Step forward and turn your chest away until you feel a stretch.', 'Change arms when the voice says “switch sides”.'] }
};
