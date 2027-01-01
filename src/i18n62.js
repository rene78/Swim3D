// Bilingual (Traditional Chinese written style / English) content layer.
// data256.js stays untouched; English captions overlay it by index.
// Dolphin (5th stroke) data is defined here in both languages and
// injected into DATA.strokes by app62.js at startup.
export const STR = {
  zh: {
    title: '五式游泳 3D 動作教學｜蛙・背・蝶・自由・海豚潛泳',
    eyebrow: '游泳教練課堂 · 五式 256 幀',
    h1: '蛙式・背式・蝶式・自由式・水下海豚潛泳 3D 動作教學',
    lede: '依課堂順序學習：<strong>先觀看示範，再拆解動作、糾正錯誤，最後按課表練習。</strong>選擇泳式，拖動進度或以慢動作播放，點擊 8 個關鍵相位刻度逐幀觀察；可拖動畫面旋轉視角。',
    step1: '1 示範', step2: '2 拆解動作', step3: '3 常見錯誤', step4: '4 自由式課表',
    step5: '5 肌群與力學', stepFifth: '進階 第五泳式', stepRecords: '世界紀錄前三名', step6: '6 傷患預防',
    navAria: '課堂順序', demoAria: '動作示範', tabsAria: '選擇泳式',
    kicker1: '步驟 1 · 觀看示範', loading: '載入中…', hint: '拖動旋轉・雙指縮放',
    playLabel: '播放', prev: '◀ 上一幀', next: '下一幀 ▶', prevAria: '上一幀', nextAria: '下一幀',
    slow: '0.5× 慢動作', scrubAria: '動作進度', play: '播放', pause: '暫停',
    capKicker: '此幀觀察重點', chipsLabel: '實測角度與身體數據',
    chipsLabelDolphin: '衍生 3D 模型實測角度與深度（非獨立動作捕捉）',
    viewLabel: '視角', viewIso: '斜視', viewSide: '側面', viewFront: '正面', viewTop: '俯視',
    print: '列印教學表', optLabel: '輔助顯示',
    optWet: '濕皮膚・焦散', optParticles: '水花氣泡', optGuides: '推水力線・滾轉軸',
    optSkeleton: '171 骨骨骼', optGhost: '錯誤對照',
    kickLabelTitle: '自由式打腿', kick6: '六拍・衝刺加速', kick2: '二拍・長距離省力',
    guidesNote: '力線：橙色＝手、青色＝腳，箭頭指向推水反作用力（推進方向），長度隨手腳速度變化；紫線＝身體滾轉軸；橙色半透明影＝常見錯誤姿勢。水下海豚潛泳僅顯示腳部力線，雙手保持流線、不划水。',
    kicker2: '步驟 2 · 拆解動作', kicker3: '步驟 3 · 糾正錯誤', kickerTip: '教練總提示',
    tipTitle: '整體教學提示', kicker4: '步驟 4 · 下水練習（自由式專項）',
    workoutTitle: '自由式變速專項課表：1800 米（精簡 1200 米／進階 2400 米）',
    kicker5a: '步驟 5A · 肌群與發力', biomechTitle: '四式肌群・推進力學資訊圖（原創圖）',
    kicker5b: '步驟 5B · 四式效率比較', compareTitle: '四式比較數據：速度／效率／能量／推進來源',
    kickerFifth: '進階 · 第五泳式', fifthTitle: '第五泳式：水下海豚潛泳（Underwater Dolphin Kick）',
    kickerRecords: '世界紀錄 · 長池 50 米', recordsTitle: '四式世界紀錄前三名：時間・泳手・國家',
    kicker6: '步驟 6 · 持續訓練', injuryTitle: '傷患預防：常見問題與陸上練習',
    specSummary: '技術規格與版本說明（256 幀・骨骼・貼圖・校準）',
    footerTitle: '角度定義、安全與授權', licenseIntro: '授權聲明（英文原文為準）：',
    specBody: '每式 256 幀連續動作（8 個關鍵相位刻度可點選，32 個子事件字幕），拖動進度或以慢動作播放（背式放慢：1×＝5.0 秒／週期，預設 0.5×＝10 秒；水下海豚潛泳 1× 為教學分解節奏，每週期 4 踢約 1.0 Hz，2× 約 2.0 Hz，接近菁英實戰踢頻 2.0–2.5 Hz）；可拖動畫面旋轉視角。動作曲線：agy Neon 設計（細緻相位／通道偏移／微諧波）；全 Rigify 版：人物基底延伸自 rene78/Swim3D（LGPL-2.1，底模 CC BY 4.0，見頁尾授權聲明），918 骨 Rigify 源檔與 171 DEF 變形骨原始權重、41 個 corrective／肌肉 morph、Nano Banana 肌肉皮膚貼圖與濕皮膚水珠凝結／肌肉充血／次表面散射／焦散／水下霧化、shader 水面波紋泡沫與水線浮波與瓷磚池底、水花氣泡泡沫、推水力線／滾轉軸／骨骼／錯誤對照開關；自由式含轉體呼吸（右側吸氣、一鏡水下、約 75% 水下吐氣泡、不抬頭）與二拍／六拍打腿切換（對角重拍錨定入水、換氣不停腿不剪刀）與 1800 米變速專項課表（精簡 1200 米／進階 2400 米，列印表同步）；生物力學增益：四式肌群／推進力學原創資訊圖、四式比較數據（速度／效率／能量／推進來源）、第五泳式水下海豚潛泳 3D（前端執行期由蝶式行進波與蛙式流線姿勢衍生合成：雙臂鎖定流線、每週期 4 踢、深度剖面約 −0.65 米、破水銜接；角度與深度標籤為衍生骨架實測值，非獨立動作捕捉）、四式長池 50 米世界紀錄前三名（核實日期見紀錄區）、傷患預防練習，動作按 EVF／背 40–50° 滾轉／蛙窄膝鞭夾／蝶行進波兩踢校準（agy high 審查）。中文為書面語，右上角可切換英文（EN／中文）。',
    footerIntro: '角度定義：肩角 0°＝手臂貼身指向腳、180°＝伸直指向頭前方；肘／膝／髖角 180°＝完全伸直。字幕教學要點及設計角度來自 agy 動作設計表；角度標籤顯示 3D 模型實測值，與設計值有輕微出入。本頁為教學示意，下水練習請在教練指導及安全水域進行，切勿閉氣硬撐長潛，慎防淺水昏厥。',
    frameTag: (label, idx, phase) => `${label} · 第 ${idx + 1}/256 幀 · ${phase}`,
    capTitle: (label, idx, pct, ev, tempo) => `${label} 第 ${idx + 1}/256 幀（週期 ${pct.toFixed(0)}%）：${ev}（${tempo}）`,
    capTip: (phase, tip) => `關鍵相位「${phase}」：${tip}`,
    capMeta: (breath, pos, pitch, roll, hip) => `呼吸：${breath}　|　手腳位置：${pos}　|　設計：軀幹俯仰 ${pitch}°、滾轉 ${roll}、髖部 ${hip}cm`,
    errTitle: (label) => `${label}常見錯誤`, rhythm: '節奏：',
    errorPrefix: '發生錯誤：', loadFail: '載入模型失敗：',
    noDecomp: '此瀏覽器不支援 DecompressionStream，請以較新版本 Chrome／Safari 開啟',
    langBtn: 'EN', langAria: 'Switch to English',
  },
  en: {
    title: 'Five-Stroke 3D Swimming Coach | Breast, Back, Fly, Free, Dolphin',
    eyebrow: 'Swimming Coach Lesson · 5 Strokes × 256 Frames',
    h1: 'Breaststroke · Backstroke · Butterfly · Freestyle · Underwater Dolphin Kick — 3D Technique Coach',
    lede: 'Follow the lesson order: <strong>watch the demo, break down the technique, correct common errors, then train to the workout set.</strong> Pick a stroke, scrub the timeline or play in slow motion, and tap the 8 key-phase markers frame by frame; drag to orbit the view.',
    step1: '1 Demo', step2: '2 Breakdown', step3: '3 Common Errors', step4: '4 Freestyle Workout',
    step5: '5 Muscles & Mechanics', stepFifth: 'Advanced: 5th Stroke', stepRecords: 'World Record Top 3', step6: '6 Injury Prevention',
    navAria: 'Lesson order', demoAria: 'Technique demo', tabsAria: 'Choose stroke',
    kicker1: 'Step 1 · Watch the Demo', loading: 'Loading…', hint: 'Drag to orbit · Pinch to zoom',
    playLabel: 'Playback', prev: '◀ Prev frame', next: 'Next frame ▶', prevAria: 'Previous frame', nextAria: 'Next frame',
    slow: '0.5× Slow', scrubAria: 'Stroke progress', play: 'Play', pause: 'Pause',
    capKicker: 'What to Watch in This Frame', chipsLabel: 'Measured Angles & Body Data',
    chipsLabelDolphin: 'Measured from Derived 3D Clip (Runtime Synthesized, Not Motion Capture)',
    viewLabel: 'View', viewIso: '3/4 View', viewSide: 'Side', viewFront: 'Front', viewTop: 'Top',
    print: 'Print Lesson Sheet', optLabel: 'Overlays',
    optWet: 'Wet Skin & Caustics', optParticles: 'Splash & Bubbles', optGuides: 'Force Vectors & Roll Axis',
    optSkeleton: '171-Bone Skeleton', optGhost: 'Error Ghost',
    kickLabelTitle: 'Freestyle Kick', kick6: '6-Beat · Sprint', kick2: '2-Beat · Distance',
    guidesNote: 'Force vectors: orange = hands, teal = feet; arrows point along the reaction force (propulsion direction) and scale with limb speed. Purple line = body roll axis; translucent orange figure = common-error posture. Underwater dolphin kick shows foot vectors only — hands stay streamlined and do not pull.',
    kicker2: 'Step 2 · Technique Breakdown', kicker3: 'Step 3 · Correct the Errors', kickerTip: 'Coach’s Overall Cues',
    tipTitle: 'Overall Teaching Cues', kicker4: 'Step 4 · Pool Practice (Freestyle Set)',
    workoutTitle: 'Freestyle Variable-Pace Workout: 1800 m (Lite 1200 m / Advanced 2400 m)',
    kicker5a: 'Step 5A · Muscles & Force', biomechTitle: 'Muscle & Propulsion Mechanics Infographic (Original Artwork)',
    kicker5b: 'Step 5B · Stroke Efficiency Compared', compareTitle: 'Four Strokes Compared: Speed / Efficiency / Energy / Propulsion Source',
    kickerFifth: 'Advanced · The Fifth Stroke', fifthTitle: 'The Fifth Stroke: Underwater Dolphin Kick',
    kickerRecords: 'World Records · Long Course 50 m', recordsTitle: 'World Record Top 3 by Stroke: Time · Swimmer · Nation',
    kicker6: 'Step 6 · Train for the Long Term', injuryTitle: 'Injury Prevention: Common Problems & Dryland Exercises',
    specSummary: 'Technical Specifications & Version Notes (256 Frames · Rig · Textures · Calibration)',
    footerTitle: 'Angle Definitions, Safety & License', licenseIntro: 'License notice (English original governs):',
    specBody: 'Each stroke is a continuous 256-frame cycle (8 clickable key-phase markers, 32 sub-event captions); scrub or play in slow motion (backstroke is slowed: 1× = 5.0 s/cycle, default 0.5× = 10 s; underwater dolphin kick at 1× is a teaching breakdown rhythm — 4 kicks per cycle ≈ 1.0 Hz, and 2× ≈ 2.0 Hz approaches the elite race kick rate of 2.0–2.5 Hz). Drag to orbit. Motion curves: agy Neon design (fine phases / channel offsets / micro-harmonics). Full Rigify build: character base extended from rene78/Swim3D (LGPL-2.1; base mesh CC BY 4.0 — see license below), 918-bone Rigify source with original 171 DEF deform weights, 41 corrective/muscle morphs, Nano Banana muscle/skin textures with wet-skin beading, muscle flush, subsurface scattering, caustics and underwater fog, shader water ripple/foam, waterline floats and tiled pool floor, splash/bubble/foam particles, and force-vector / roll-axis / skeleton / error-ghost overlays. Freestyle includes roll breathing (right-side inhale, one goggle submerged, ~75% underwater exhale bubbles, no head lift), 2-beat/6-beat kick switching (diagonal anchor beats at hand entry; no stopping or scissoring while breathing) and the 1800 m variable-pace workout (lite 1200 m / advanced 2400 m, mirrored in the print sheet). Biomechanics extras: original muscle/propulsion infographics, four-stroke comparison data (speed / efficiency / energy / propulsion source), a 3D underwater dolphin kick (synthesized at runtime from the butterfly traveling wave and breaststroke streamline: arms locked streamlined, 4 kicks per cycle, ~−0.65 m depth profile, breakout transition; angle/depth labels are measured from the derived skeleton, not independent motion capture), long-course 50 m world-record top 3 per stroke (verification date in the records section), and injury-prevention exercises. Technique calibrated to EVF, 40–50° backstroke unit roll, narrow-knee breaststroke whip and the butterfly traveling-wave two-kick pattern (agy high review). Chinese copy is in written style; use the top-right toggle for English (EN / 中文).',
    footerIntro: 'Angle definitions: shoulder 0° = arm by the side pointing to the feet, 180° = extended overhead; elbow/knee/hip 180° = fully straight. Caption cues and design angles come from the agy motion design tables; angle labels show values measured from the 3D model and may differ slightly from design targets. This page is a teaching illustration — practise in the pool only under coaching supervision in safe water, never force long breath-hold underwater swims, and beware shallow-water blackout.',
    frameTag: (label, idx, phase) => `${label} · Frame ${idx + 1}/256 · ${phase}`,
    capTitle: (label, idx, pct, ev, tempo) => `${label} frame ${idx + 1}/256 (cycle ${pct.toFixed(0)}%): ${ev} (${tempo})`,
    capTip: (phase, tip) => `Key phase “${phase}”: ${tip}`,
    capMeta: (breath, pos, pitch, roll, hip) => `Breathing: ${breath} | Limb position: ${pos} | Design: trunk pitch ${pitch}°, roll ${roll}, hips ${hip} cm`,
    errTitle: (label) => `${label} — Common Errors`, rhythm: 'Rhythm: ',
    errorPrefix: 'Error: ', loadFail: 'Failed to load model: ',
    noDecomp: 'This browser does not support DecompressionStream; please open with a recent Chrome/Safari',
    langBtn: '中文', langAria: '切換至繁體中文',
  },
};
export const STROKE_LABEL = {
  zh: { breast: '蛙式', back: '背式', fly: '蝶式', free: '自由式', dolphin: '海豚潛泳' },
  en: { breast: 'Breaststroke', back: 'Backstroke', fly: 'Butterfly', free: 'Freestyle', dolphin: 'Dolphin Kick' },
};
export const TEMPO_EN = { '停留': 'Hold', '緩慢': 'Slow', '加速': 'Accel', '減速': 'Decel', '爆發': 'Burst', '鞭打': 'Whip' };
export const ANKLE_EN = { '蹠屈': 'plantarflexed', '背屈(勾腳)': 'dorsiflexed (turned out)', '放鬆': 'relaxed' };
// English caption overlay, index-aligned with data256.js.
export const DATA_EN = {
  breast: {
    frames: [
      ['Streamline Glide', 'Glide', 'Head neutral, slow exhale', 'Arms extended squeezing the ears, legs together and straight', 'Hold a maximal streamline and glide fully to cut drag'],
      ['Outsweep Catch', 'Catch', 'Head rises slightly with the chest, keep exhaling', 'Palms turn slightly out past the shoulders, elbows flexed high, legs straight', 'Set the forearms with high elbows to catch water; do not let the elbows sink'],
      ['High-Elbow Insweep', 'Insweep', 'Gaze forward-down, exhale faster', 'Forearms sweep in under the chest, elbows above hands, legs flat', 'Accelerate the insweep to lift the chest; legs stay streamlined'],
      ['Gather & Breathe', 'Breathe', 'Mouth clears for a quick inhale, do not tilt the head back', 'Hands gather under the chin, elbows by the ribs, heels begin to recover', 'Stop the elbows under the shoulders, then shoot forward and inhale on the rise'],
      ['Shoot & Recover Legs', 'Shoot', 'Inhale done; tuck the head between the arms', 'Hands shoot forward at the surface, heels to glutes, knees narrower than shoulders', 'Shoot the arms as the legs recover; keep thighs level to limit drag'],
      ['Extend & Turn Out', 'Turn-out', 'Head buried between the arms, breath held', 'Arms near full extension pressing the chest down, knees narrow, feet dorsiflexed and turned out', 'Narrow knees with turned-out feet form the propulsive surface; do not flare the knees'],
      ['Narrow Whip Back', 'Whip', 'Head neutral facing down, slow exhale', 'Upper body locked in streamline, inner feet sweep back in a narrow arc', 'Grip the water with the soles and whip back narrowly to accelerate'],
      ['Snap Together', 'Snap', 'Head neutral, steady slow exhale', 'Arms tight by the ears, legs snap together with pointed toes', 'Snap the legs together and point the toes at the end of the kick, into a fast glide'],
    ],
    events: ['Streamline glide held','Fingertips lead to cut drag','Trunk flat, slight sink','Late glide, preparing','Palms begin to turn','Shoulder blades open slightly','Hands rotate out to slice water','Outsweep widens the catch','Wrists flex to press water','Outsweep past shoulders into catch','High elbows set, forearms fold','High-elbow insweep','Lats drive elbows in','Chest and shoulders rise through surface','Palms meet at chest','Head peak, inhale','Elbows tuck, ready to shoot','Palms together shoot forward','Arms shoot, legs recover','Heels to glutes, low drag','Head tucks between arms into water','Arms fully extended, chest pressed','Feet turn out to lock water','Knees extend, soles catch water','Quads initiate the whip','Narrow whip bursts backward','Feet sweep in an arc','Calves turn in for the whip-snap','Ankles snap together','Toes point, locking the streamline','Hips level, wake settles','Back to streamline glide'],
    errors: [
      'Knees flare out or thighs drop vertically during recovery → keep knee spacing narrower than shoulder width, hip angle above 125°, heels to glutes to reduce frontal drag.',
      'Insweep too deep with elbows behind the shoulder line → stop elbows under the shoulders at about 95°, then gather and shoot forward quickly to keep propulsion continuous.',
      'No dorsiflexion/turn-out, or glide too short → turn the feet out symmetrically at the end of recovery, whip, snap together and glide fully before the next pull.',
    ],
    velocityNotes: [
      'The streamline glide holds over a quarter of the cycle at low drag; the outsweep catch starts slowly to build feel for the water.',
      'High-elbow insweep into the arm shoot is the upper-body burst; narrow whip into the leg snap is the highest propulsion burst of the cycle.',
      'Palm turn leads the wrist into the outsweep; head inhale/tuck lags the thoracic rise slightly; the ankle snap lags knee extension markedly.',
      'Glide holds briefly at 0–15%, with very short loading decelerations at the 51% inhale peak and 72% turn-out, then the 81–90% whip-snap burst.',
      'Scapulae lead the wrists into outsweep and shoot; distal finger joints (PIP, then DIP) lag in sequence to wrap water; toes lock the flow last after the ankle whip.',
    ],
  },
  back: {
    frames: [
      ['L Entry / R Finish', 'L Entry', 'Head steady looking up, inhale begins', 'Left straight arm enters pinky-first, right hand by thigh about to exit', 'Let the left side sink to help the pinky slice in; head must not turn with the shoulders'],
      ['L Catch / R Recovery Starts', 'L Catch', 'Head steady looking up, inhale continues', 'Left shoulder sinks, elbow flexes to catch; right thumb exits first', 'Use the 45° roll to set a high-elbow catch; right straight arm exits'],
      ['L Pull / R Mid-Recovery', 'L Pull', 'Head steady looking up, inhale done', 'Left forearm vertical pushing toward the feet, right arm over shoulder palm rotating out', 'Core reverses left to right, turning the high elbow into linear thrust'],
      ['L Finish / R Late Recovery', 'L Finish', 'Head steady looking up, ready to exhale', 'Left elbow extends past the hip pressing down slightly, right hand lands ahead of head', 'Accelerate the finish to drive the right shoulder down into the right entry'],
      ['R Entry / L Finish', 'R Entry', 'Head steady looking up, exhale begins', 'Right straight arm enters pinky-first, left hand by thigh about to exit', 'Roll into the right entry; lift the left shoulder to reduce recovery drag'],
      ['R Catch / L Recovery Starts', 'R Catch', 'Head steady looking up, exhale continues', 'Right shoulder sinks, elbow flexes to catch; left thumb exits first', 'Roll to 45° and catch facing the feet; keep a steady 6-beat kick'],
      ['R Pull / L Mid-Recovery', 'R Pull', 'Head steady looking up, exhale continues', 'Right forearm vertical pushing toward the feet, left arm over shoulder palm rotating out', 'Hold the 90° high-elbow catch; core rotation releases the thrust'],
      ['R Finish / L Late Recovery', 'R Finish', 'Head steady looking up, exhale done', 'Right elbow extends past the hip pressing down slightly, left hand lands ahead of head', 'Finish the right push to sink the left shoulder, seamlessly into the next cycle'],
    ],
    events: ['Left pinky slices in','Left arm straight, palm sinks','Left shoulder rolls down','Left palm turns out to catch','Left elbow flexes seeking anchor','Left high-elbow catch','Left forearm vertical pull','Left lats accelerate the pull','Left elbow nears waist, loading push','Left mid-push, right recovery peak','Left triceps take over the push','Left palm presses by thigh','Left wrist presses back, speeding up','Left finish presses down with whip','Left thumb exits first','Left recovery starts, right readies entry','Right pinky slices in','Right arm straight, palm sinks','Right shoulder rolls down','Right palm turns out to catch','Right elbow flexes seeking anchor','Right high-elbow catch','Right forearm vertical pull','Right lats accelerate the pull','Right elbow nears waist, loading push','Right mid-push, left recovery peak','Right triceps take over the push','Right palm presses by thigh','Right wrist presses back, speeding up','Right finish presses down with whip','Right thumb exits first','Right recovery starts, left readies entry'],
    errors: [
      'Flat body with no roll, or head swaying with shoulders → keep shoulder–hip unit roll about 45° each side, ears in the water, head steady looking up.',
      'Recovery crosses the centreline causing snaking → aim the pinky straight ahead of the same-side shoulder line (about 11 and 1 o’clock) to slice in.',
      'Knees bend excessively out of the water like cycling → drive from the hips with a slight-flex whip upbeat, knee angle at least 150°, only toes breaking the surface.',
    ],
    velocityNotes: [
      'Backstroke has no clear glide hold; only a brief buffer as the pinky slices in and sinks to the catch, with even left/right half-cycle rhythm.',
      'Mid-to-late pull into the thigh-side downward whip-push is the main burst, with continuous 6-beat upbeat kick holding a high hip line.',
      'Trunk roll and palm tangent lead the wrist into the catch; the head stays stable lagging the trunk; ankle up-whip lags knee extension.',
      'No glide pause in either half-cycle; only slight deceleration at 0% and 50% pinky entry, with finish whip-push bursts at 40% and 90% plus 6-beat upbeat kick.',
      'Scapulae lead trunk roll into the catch; finger joints lag in sequence from pinky side to distal DIP; toes follow the ankle up-whip to flick the surface.',
    ],
  },
  fly: {
    frames: [
      ['Entry & Chest Press / Kick 1 Loads', 'Entry', 'Head neutral, slow exhale', 'Hands slice in shoulder-width pressing the chest, hips high, knees flexed loading kick 1', 'Press the chest actively on entry to lift the hips and load the first kick'],
      ['Outsweep Catch / Kick 1', 'Catch', 'Head steady facing down, keep exhaling', 'Hands sweep slightly out, elbows flex to catch; legs drive down and whip straight', 'First downbeat follows hand entry immediately, aiding the catch and holding speed'],
      ['High-Elbow Insweep / Legs Rise', 'Insweep', 'Gaze moves forward, exhale faster', 'Forearms insweep under chest and belly into a keyhole; legs rise straight', 'Keep elbows above hands sweeping back and in, lifting the chest with the motion'],
      ['Push & Breathe / Kick 2 Loads', 'Breathe', 'Chin at the surface, quick inhale', 'Hands accelerate back past the belly sides, hips lift, knees flex loading kick 2', 'Inhale low with chin at the surface; do not lift the head excessively and sink the hips'],
      ['Finish & Exit / Kick 2', 'Kick 2', 'Inhale done; head dives back early', 'Hands push past thighs, pinkies exit first, second strong downbeat completes', 'Second downbeat pairs with the push finish to help the arms exit lightly'],
      ['Early Recovery / Head First', 'Recovery', 'Head submerges before arms, breath held', 'Arms swing forward low and wide at the surface, head re-enters, legs begin to rise', 'Head returns before the arms, using gravity to start the chest-press wave'],
      ['Mid Recovery / Wave Travels', 'Wave', 'Head neutral facing down, exhale begins', 'Arms relaxed low over the shoulders, palms down-back, legs near surface', 'Relax neck and shoulders in a low recovery; chest presses down guiding the wave'],
      ['Late Recovery / Ready to Press', 'Press', 'Head between arms, slow exhale continues', 'Arms reach forward near water, chest pressed hips floating, slight knee flex into kick 1 load', 'Hands slice forward at shoulder width, flowing into chest press and kick 1'],
    ],
    events: ['Hands enter, chest presses','Shoulders reach forward pressing water','Brief forward glide','Chest press travels to hips loading legs','Palms turn out seeking water','Outsweep catch with kick 1','Kick 1 ends, feet whip up','Elbows flex, palms set deep catch','Forearms vertical pressing water','Lats drive the insweep','Elbows high wrists low gathering water','High-elbow insweep, legs lift','Palms meet under belly','Keyhole hands turn to push','Chin skims surface, slight lift','Chest rises, triceps burst','Push skims face, inhale','Inhale peak, push continues','Palms accelerate past hips','Wrists flick out, loading kick','Finish exits with kick 2','Pinkies exit first, head dives','Head tucks early underwater','Arms swing over shoulders out of wake','Early recovery sweeps fast','Low recovery skims past face','Recovery over shoulders, wrists relax','Mid-recovery wave travels down','Shoulders reach forward to close','Late recovery decelerates','Fingertips tilt down to slice surface','Palms aim for entry'],
    errors: [
      'Kicking only by bending knees with no chest-press transmission → initiate from the chest press, transmit through the core to hips, then whip the calves into a wave.',
      'Inhaling with head lifted too high or too late, going vertical and sinking hips → inhale low with chin at surface early in the push; head back before arms pass shoulders.',
      'Two kicks mistimed or second kick missing → strictly keep the rhythm: one kick at entry catch, one kick at push exit.',
    ],
    velocityNotes: [
      'After entry chest press only a very short forward hold links into the heavy first kick; aerial recovery is a low, fast swing taking a short, sharp share.',
      'Keyhole insweep into push-exit is the arm core burst, with two dolphin whip kicks — entry and a larger, deeper exit kick — sustaining wave propulsion.',
      'Palm turn and head dive lead the wrists; chest press, hip wave, knee flex and ankle whip lag in head-to-tail sequence.',
      'A very brief hold at 7% after entry; kick 1 at 16% aiding the catch and the larger deeper kick 2 at 61% on exit form twin whip peaks; push into low recovery is sharp.',
      'Scapulae lead chest press starting whole-body wave transmission; distal DIP lags markedly flicking water at push end; toes follow the ankle completing the two-kick dolphin tail.',
    ],
  },
  free: {
    frames: [
      ['L Entry / R Finish', 'L Entry', 'Right finish rolls head right, inhale begins', 'Left fingers slice in along shoulder line reaching forward, right hand pushes to thigh', 'Left hand reaches along the shoulder line to prevent snaking; turn the head with the right push finish to start inhaling'],
      ['L Catch / R Recovery Inhale', 'L Catch', 'Quick inhale early in right recovery, left goggle stays underwater, do not lift head', 'Left elbow flexes, palm sinks, forearm vertical high-elbow catch; right elbow lifts out relaxed', 'Left high-elbow catch supports the front; inhale low with one goggle submerged, do not lift the head'],
      ['L Pull / R High-Elbow Recovery', 'L Pull', 'Head returns facing down as right recovery passes shoulder, slow exhale begins', 'Left vertical forearm pushes back under chest, elbow above hand; right high elbow moves forward at surface', 'Return the head before the right recovery passes the shoulder; core drives the high-elbow vertical push back'],
      ['L Finish / R Recovery Reach', 'L Finish', 'Face steady to pool floor, slow mouth-nose exhale', 'Left elbow extends past hip accelerating back, right arm reaches forward along shoulder line ready to slice in', 'Accelerate the left finish to turn the body right; right recovery leads relaxed without crossing centreline'],
      ['R Entry / L Finish', 'R Entry', 'Head steady to pool floor not turning with shoulders, slow exhale continues', 'Right fingers slice in along shoulder line reaching forward, left hand pushes to thigh', 'Right side sinks extending stroke length; head fixed facing pool floor holding horizontal streamline'],
      ['R Catch / L Elbow Lift Exit', 'R Catch', 'Head steady neutral to pool floor, even exhale continues', 'Right elbow flexes, palm sinks, forearm vertical high-elbow catch; left elbow lifts out relaxed', 'Use the 40° right roll to set the high-elbow water surface; left recovery exits elbow-led and relaxed'],
      ['R Pull / L High-Elbow Recovery', 'R Pull', 'Head steady neutral to pool floor, steady exhale continues', 'Right vertical forearm pushes back under chest, elbow above hand; left high elbow moves forward at surface', 'Keep right elbow above hand pushing straight back; drive 6-beat kick from hips with slight knee flex'],
      ['R Finish / L Recovery Reach', 'R Finish', 'Head to pool floor, exhale finishes fast at right push end ready to inhale', 'Right elbow extends past hip accelerating back, left arm reaches forward along shoulder line ready to slice in', 'Empty remaining air at right push finish driving the left turn, seamlessly into next-cycle head-turn inhale'],
    ],
    events: ['Left fingertips insert slicing water','Left shoulder reaches, roll entry','Left front-quadrant extension glide','Axial roll 25°, steady streamline','Left wrist slight flex seeking anchor','Left high-elbow catch, inhale starts','Head turn 45°, inhale peak','Left high-elbow vertical arm pressure','Left forearm vertical pull back','Head returns, axial roll back','Left mid-push, right high-elbow recovery','Left lats to triceps push','Left palm skims hip accelerating push','Left finish, right arm reaches forward','Left fingertips whip-push, wrist relaxes exit','Left elbow lifts recovery, left leg whips','Right fingertips insert slicing water','Right shoulder reaches, roll entry','Right front-quadrant extension glide','Axial roll 25°, steady streamline','Right wrist slight flex seeking anchor','Right high-elbow catch loading','Left high-elbow recovery over shoulder','Right high-elbow vertical arm pressure','Right forearm vertical pull back','6-beat whip kick steady','Right mid-push, left high-elbow recovery','Right lats to triceps push','Right palm skims hip accelerating push','Right finish, left arm reaches forward','Right fingertips whip-push, wrist relaxes exit','Right elbow lifts recovery, right leg whips'],
    errors: [
      'Hand entry crosses centreline or catch drops the elbow → slice fingers straight ahead of the same-side shoulder line, flex elbow to set a vertical forearm high-elbow catch (elbow above hand), avoiding snaking and slipping water.',
      'Head lifts too high or turns too late when breathing → turn the head with the right push finish and body roll, keep one goggle underwater to inhale, face back to pool floor as right recovery passes the shoulder.',
      'Excessive knee-bend cycling kick or flat body with no roll → drive from hips with slight knee flex (knee angle above 150°), pointed toes 6-beat whip kick, with shoulder–hip unit roll 35–45° each side.',
    ],
    velocityNotes: [
      'After entry a brief low-drag front-quadrant extension glide holds; high-elbow catch loads more slowly to establish the early vertical forearm surface.',
      'Push under chest to hip-side whip finish is the core propulsion burst; 6-beat kick adds slight force at opposite hand entry to steady posture.',
      'Palm slice, high-elbow recovery lift and shoulder roll all lead the wrist; right head-turn inhale lags the trunk; ankle whip lags the knee joint.',
      'Brief front-quadrant holds at 7–10% and 57–60% maintaining 20–30° axial roll; 45° right head-turn breathing at 19% links high-elbow pull into finish whip-push.',
      'Scapulae lead wrist reach and high-elbow recovery lift; distal PIP/DIP lag buffering water pressure with relaxed wrist recovery; toes follow knee-ankle completing the 6-beat whip kick.',
    ],
  },
};
export const TIPS_EN = [
  'High-elbow catch principle: breaststroke, backstroke, butterfly and freestyle all flex the elbow first to build a vertical forearm surface facing backward (elbow above hand), turning pull force into horizontal thrust rather than pressing down.',
  'Core transmission and drag reduction first: streamline glide (breaststroke), 35–45° long-axis roll (backstroke, freestyle) and chest–hip wave (butterfly) shrink frontal area and borrow core power; drag reduction beats brute-force pulling.',
  'Breathing fits the streamline rhythm: exhale underwater early, inhale low using push lift (breaststroke, butterfly), supine rhythm (backstroke) or the long-axis roll trough (freestyle); do not lift the head and sink the hips breaking horizontal streamline.',
];
// ---- Fifth stroke data (zh written style + en), same shape as data256 ----
const DOLPHIN_FRAMES256 = (() => {
  const anchors = [0, 12, 25, 38, 50, 63, 78, 90];
  const depth = [[0,-18],[12,-45],[25,-65],[63,-62],[78,-42],[90,-18],[100,-18]];
  const pitchP = [[0,-6],[12,-14],[25,-4],[38,2],[50,-2],[63,1],[78,11],[90,6],[100,-6]];
  const interp = (pts, p) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, va] = pts[i], [b, vb] = pts[i + 1];
      if (p >= a && p <= b) { const u = (p - a) / (b - a); return va + (vb - va) * (0.5 - 0.5 * Math.cos(u * Math.PI)); }
    }
    return pts[pts.length - 1][1];
  };
  const out = [];
  for (let i = 0; i < 256; i++) {
    const p = i / 256 * 100;
    let anchor = 0; anchors.forEach((a, k) => { if (p >= a) anchor = k; });
    const wave = Math.sin(i / 64 * Math.PI * 2); // 4 kicks / cycle
    out.push({
      anchor, pitch: Math.round(interp(pitchP, p) * 10) / 10, rollUp: 0, rollLo: 0,
      hipCm: Math.round(interp(depth, p)), headPitch: -10, headYaw: 0,
      angles: { L: { shoulder: 176, elbow: 176, hip: Math.round(168 + wave * 14), knee: Math.round(150 - Math.max(0, wave) * 42) },
                R: { shoulder: 176, elbow: 176, hip: Math.round(168 + wave * 14), knee: Math.round(150 - Math.max(0, wave) * 42) } },
      fingers: { L: { spread: 2, curl: 4, palm_pitch: 86 }, R: { spread: 2, curl: 4, palm_pitch: 86 } },
    });
  }
  return out;
})();
export const DOLPHIN = {
  zh: {
    label: '海豚潛泳', anchorPhasePct: [0, 12, 25, 38, 50, 63, 78, 90],
    frames: [
      { n:1, name:'流線入水', pitch:'-6', roll:'0', hip:'-18', breath:'閉氣，鼻部微吐', armL:'176/176', armR:'176/176', legL:'172/168/蹠屈', legR:'172/168/蹠屈', pos:'雙臂前伸夾耳、掌心重疊，頭夾臂間，雙腿併直', tip:'入水即鎖定流線，雙手重疊、肱二頭肌夾耳，迎水面最小' },
      { n:2, name:'下潛定位', pitch:'-14', roll:'0', hip:'-45', breath:'閉氣，緩慢微吐', armL:'176/176', armR:'176/176', legL:'160/128/蹠屈', legR:'160/128/蹠屈', pos:'壓胸斜向下潛，啟動第一踢，雙臂不動', tip:'俯角約 14° 下潛至最佳深度，切勿過陡多游斜距' },
      { n:3, name:'壓胸起波', pitch:'-4', roll:'0', hip:'-65', breath:'閉氣', armL:'176/176', armR:'176/176', legL:'166/142/蹠屈', legR:'166/142/蹠屈', pos:'抵達約 0.65 米深度，胸椎下壓起波', tip:'波浪由胸腹起動，不可僅靠屈膝硬踢' },
      { n:4, name:'髖部傳導', pitch:'+2', roll:'0', hip:'-65', breath:'閉氣', armL:'176/176', armR:'176/176', legL:'154/112/蹠屈', legR:'154/112/蹠屈', pos:'行進波傳至髖部，屈髖屈膝蓄勢', tip:'胸→腹→髖逐節延遲傳遞，振幅向腳遞增' },
      { n:5, name:'踝部鞭打', pitch:'-2', roll:'0', hip:'-65', breath:'閉氣', armL:'176/176', armR:'176/176', legL:'176/174/蹠屈', legR:'176/174/蹠屈', pos:'伸膝鞭打，腳背壓水加速，雙腿併攏', tip:'下打為推進段，腳尖振幅約 0.45–0.65 米，雙腳不分開' },
      { n:6, name:'節奏踢進', pitch:'+1', roll:'0', hip:'-62', breath:'閉氣', armL:'176/176', armR:'176/176', legL:'162/132/蹠屈', legR:'162/132/蹠屈', pos:'等深連續踢進，軀幹波浪平穩', tip:'保持等深不上下漂浮；菁英踢頻 2.0–2.5 Hz，本模型 2× 約 2.0 Hz' },
      { n:7, name:'上升準備', pitch:'+11', roll:'0', hip:'-42', breath:'閉氣，準備破水', armL:'176/172', armR:'176/172', legL:'158/120/蹠屈', legR:'158/120/蹠屈', pos:'胸椎引導上浮，頸保持中立不後仰，最後一踢發力', tip:'上升俯仰約 11°，頭隨胸微抬，切勿仰頭看水面' },
      { n:8, name:'破水銜接', pitch:'+6', roll:'0', hip:'-18', breath:'破水後接第一划呼吸節奏', armL:'168/160', armR:'168/160', legL:'170/162/蹠屈', legR:'170/162/蹠屈', pos:'頭肩破水，雙臂微張預備第一划', tip:'速度接近水面游速即銜接第一划，頭保持低；模型末段平滑回正以利循環觀察' },
    ],
    events: [[0,'流線入水鎖定','停留'],[4,'雙掌重疊夾耳','停留'],[8,'壓胸斜向下潛','加速'],[12,'下潛定位啟踢','加速'],[16,'第一踢下打','鞭打'],[20,'接近最佳深度','減速'],[25,'壓胸起波','加速'],[29,'波傳腹核心','加速'],[33,'髖部屈曲蓄勢','緩慢'],[38,'髖部傳導','加速'],[42,'膝部延遲屈曲','緩慢'],[46,'伸膝啟動鞭打','爆發'],[50,'踝部鞭打峰值','鞭打'],[54,'腳背壓水加速','爆發'],[58,'上抬放鬆回位','減速'],[63,'節奏踢進巡航','加速'],[67,'等深保持','停留'],[71,'連續行進波','加速'],[75,'準備上升','緩慢'],[78,'上升準備發力','爆發'],[82,'胸引上浮','加速'],[86,'最後一踢推進','鞭打'],[90,'破水銜接','爆發'],[93,'頭肩破水','加速'],[96,'雙臂微張備划','緩慢'],[98,'平滑回正流線','減速'],[99,'銜接第一划示意','停留'],[100,'回歸流線入水','停留'],[2,'頭夾臂間中立','停留'],[22,'深度穩定過渡','減速'],[56,'波浪回傳胸腹','緩慢'],[84,'速度保持上升','加速']].slice(0,32),
    errors: [
      '僅靠屈膝硬踢、缺乏胸腹行進波（腳踏車踢）→由胸椎下壓起動，經核心與髖部逐節傳遞至踝部鞭打，屈膝僅為波浪傳遞的結果。',
      '深度過淺受興波阻力、或過深多游斜距→保持約 0.5–1.0 米（理想約 0.6–0.8 米）等深踢進，上升角度平緩。',
      '抬頭過早、流線破壞或滑行至停才破水→頭夾臂間保持中立，速度接近水面游速時以最後一踢同步銜接第一划；切勿閉氣硬撐長潛，慎防淺水昏厥。',
    ],
    velocityNotes: [
      '每週期 4 踢（64 幀／踢）；1× 為教學分解節奏約 1.0 Hz，2× 約 2.0 Hz，接近菁英實戰踢頻 2.0–2.5 Hz。',
      '下潛與上升段振幅包絡漸變，巡航段（約 25–63%）振幅最大且等深，破水段收束至流線。',
      '行進波由胸→腹→髖→膝→踝逐節延遲傳遞，振幅向腳遞增；雙臂全程鎖定流線，不參與划水。',
      '深度剖面：水面流線入水，下潛至約 −0.65 米巡航，末段上升破水並平滑回正，無縫循環。',
      '15 米規則：自由、背、蝶出發與轉身後頭須於 15 米線前破水；蛙式水下僅准一次長划臂、一次海豚踢與一次蛙腿。',
    ],
    kick: { beats: 4, downbeatL: [16, 41, 66, 91], amplitudeCm: 55 },
    frames256: DOLPHIN_FRAMES256,
  },
  en: {
    label: 'Dolphin Kick', anchorPhasePct: [0, 12, 25, 38, 50, 63, 78, 90],
    frames: [
      { n:1, name:'Streamline Entry', tick:'Entry', pitch:'-6', roll:'0', hip:'-18', breath:'Breath held, slight nasal exhale', armL:'176/176', armR:'176/176', legL:'172/168/plantarflexed', legR:'172/168/plantarflexed', pos:'Arms extended squeezing ears, stacked hands, head between arms, legs together straight', tip:'Lock the streamline on entry: stacked hands, biceps squeezing ears, minimal frontal area' },
      { n:2, name:'Dive to Depth', tick:'Dive', pitch:'-14', roll:'0', hip:'-45', breath:'Breath held, slow slight exhale', armL:'176/176', armR:'176/176', legL:'160/128/plantarflexed', legR:'160/128/plantarflexed', pos:'Chest presses down diving diagonally, first kick starts, arms still', tip:'Dive at about 14° to optimal depth; do not go steeper and swim extra diagonal distance' },
      { n:3, name:'Chest-Press Wave', tick:'Chest', pitch:'-4', roll:'0', hip:'-65', breath:'Breath held', armL:'176/176', armR:'176/176', legL:'166/142/plantarflexed', legR:'166/142/plantarflexed', pos:'Reaches about 0.65 m depth, thoracic spine presses down starting the wave', tip:'The wave starts from chest and abdomen; do not kick by bending knees alone' },
      { n:4, name:'Hip Transmission', tick:'Hips', pitch:'+2', roll:'0', hip:'-65', breath:'Breath held', armL:'176/176', armR:'176/176', legL:'154/112/plantarflexed', legR:'154/112/plantarflexed', pos:'Traveling wave reaches hips, hip and knee flexion load the kick', tip:'Chest → abdomen → hips transmit with segmental delay; amplitude grows toward the feet' },
      { n:5, name:'Ankle Whip', tick:'Whip', pitch:'-2', roll:'0', hip:'-65', breath:'Breath held', armL:'176/176', armR:'176/176', legL:'176/174/plantarflexed', legR:'176/174/plantarflexed', pos:'Knees extend whipping, insteps press water accelerating, legs together', tip:'The downbeat is the propulsive phase; toe amplitude about 0.45–0.65 m, feet stay together' },
      { n:6, name:'Rhythmic Kicking', tick:'Cruise', pitch:'+1', roll:'0', hip:'-62', breath:'Breath held', armL:'176/176', armR:'176/176', legL:'162/132/plantarflexed', legR:'162/132/plantarflexed', pos:'Continuous kicking at constant depth, trunk wave steady', tip:'Hold constant depth without bobbing; elite kick rate 2.0–2.5 Hz, this model at 2× is about 2.0 Hz' },
      { n:7, name:'Ascent Preparation', tick:'Ascent', pitch:'+11', roll:'0', hip:'-42', breath:'Breath held, preparing breakout', armL:'176/172', armR:'176/172', legL:'158/120/plantarflexed', legR:'158/120/plantarflexed', pos:'Thoracic spine leads ascent, neck neutral without tilting back, final kick drives', tip:'Ascend at about 11° pitch, head rises slightly with chest; do not look up at the surface' },
      { n:8, name:'Breakout Transition', tick:'Breakout', pitch:'+6', roll:'0', hip:'-18', breath:'After breakout, join first-stroke breathing rhythm', armL:'168/160', armR:'168/160', legL:'170/162/plantarflexed', legR:'170/162/plantarflexed', pos:'Head and shoulders break surface, arms open slightly ready for first stroke', tip:'Connect the first stroke as speed nears surface pace, head low; model returns smoothly to streamline for loop viewing' },
    ],
    events: [[0,'Streamline entry locked','Hold'],[4,'Stacked hands squeeze ears','Hold'],[8,'Chest presses, diagonal dive','Accel'],[12,'Dive positioning, kick starts','Accel'],[16,'First kick downbeat','Whip'],[20,'Approaching optimal depth','Decel'],[25,'Chest-press wave starts','Accel'],[29,'Wave travels to core','Accel'],[33,'Hips flex loading','Slow'],[38,'Hip transmission','Accel'],[42,'Knees flex with delay','Slow'],[46,'Knee extension starts whip','Burst'],[50,'Ankle whip peak','Whip'],[54,'Insteps press water accelerating','Burst'],[58,'Upbeat relaxes back','Decel'],[63,'Rhythmic cruise kicking','Accel'],[67,'Constant depth held','Hold'],[71,'Continuous traveling wave','Accel'],[75,'Preparing ascent','Slow'],[78,'Ascent preparation drives','Burst'],[82,'Chest leads upward float','Accel'],[86,'Final kick propulsion','Whip'],[90,'Breakout transition','Burst'],[93,'Head and shoulders break surface','Accel'],[96,'Arms open slightly ready to stroke','Slow'],[98,'Smooth return to streamline','Decel'],[99,'First-stroke connection shown','Hold'],[100,'Back to streamline entry','Hold'],[2,'Head neutral between arms','Hold'],[22,'Depth stabilises in transition','Decel'],[56,'Wave returns to chest and abdomen','Slow'],[84,'Speed held through ascent','Accel']].slice(0,32),
    errors: [
      'Kicking only by bending knees with no chest–abdomen traveling wave (bicycle kick) → initiate from thoracic press, transmit segment by segment through core and hips to the ankle whip; knee flexion is a result of wave transmission.',
      'Too shallow suffering wave drag, or too deep swimming extra diagonal distance → kick at constant depth about 0.5–1.0 m (ideally about 0.6–0.8 m) with a gentle ascent angle.',
      'Head lifts too early breaking streamline, or gliding to a stop before breakout → keep head neutral between arms and connect the first stroke with the final kick as speed nears surface pace; never force long breath-hold underwater swims — beware shallow-water blackout.',
    ],
    velocityNotes: [
      'Four kicks per cycle (64 frames per kick); 1× is a teaching breakdown rhythm of about 1.0 Hz, 2× about 2.0 Hz approaches the elite race kick rate of 2.0–2.5 Hz.',
      'Amplitude envelope ramps through dive and ascent, is maximal at constant depth in the cruise segment (about 25–63%), and closes to streamline at breakout.',
      'The traveling wave transmits chest → abdomen → hips → knees → ankles with segmental delay, amplitude growing toward the feet; arms stay locked streamlined throughout and do not pull.',
      'Depth profile: surface streamline entry, dive to about −0.65 m cruise, then ascent breakout with smooth return to streamline for a seamless loop.',
      '15 m rule: in freestyle, backstroke and butterfly the head must break the surface before the 15 m mark after starts and turns; breaststroke underwater allows only one long arm pull, one dolphin kick and one breaststroke kick.',
    ],
    kick: { beats: 4, downbeatL: [16, 41, 66, 91], amplitudeCm: 55 },
    frames256: DOLPHIN_FRAMES256,
  },
};

DOLPHIN.zh.events.sort((a,b)=>a[0]-b[0]); DOLPHIN.en.events.sort((a,b)=>a[0]-b[0]);
// ---- Breakdown / workout / content sections (en; zh lives in app62.js
// for the four strokes, dolphin zh below, all in written style) ----
export const BREAKDOWN_EXTRA = {
  zh: { dolphin: { title: '水下海豚潛泳拆解：流線・深度・行進波・破水', items: [
    '總綱：雙臂全程鎖定流線（掌心重疊、肱二頭肌夾耳、頭夾臂間），推進完全來自胸腹行進波傳至踝部鞭打；本模型每週期 4 踢，1× 約 1.0 Hz 為教學分解節奏，2× 約 2.0 Hz 接近菁英實戰踢頻。',
    '① 流線入水與下潛（0–25%）：水面流線進入，壓胸以約 14° 俯角下潛至約 0.65 米最佳深度；深度約 0.5–1.0 米可近乎消除興波阻力，過深則多游斜距。',
    '② 壓胸起波（約 25%）：胸椎下壓起動波浪，腹核心接續傳導；切勿僅靠屈膝硬踢，屈膝是波浪傳遞的結果而非發力起點。',
    '③ 髖膝傳導（約 38%）：波浪逐節延遲傳至髖、膝，振幅向腳遞增；髖部屈曲蓄勢，膝部延遲屈曲。',
    '④ 踝部鞭打（約 50%）：伸膝鞭打、腳背壓水，下打為推進段；腳尖振幅約 0.45–0.65 米，雙腳併攏不分開，上抬放鬆。',
    '⑤ 節奏踢進（約 63%）：等深連續踢進，不上下漂浮；踢速須快於水面游速才值得延長水下距離，切勿盲目踢滿 15 米。',
    '⑥ 上升破水（78–100%）：胸椎引導以約 11° 上浮，頸保持中立不後仰；速度接近水面游速時以最後一踢同步銜接第一划，頭保持低。實戰破水後直接銜接第一划，本模型末段平滑回正流線以利循環觀察。',
    '規則與安全：自由、背、蝶出發與轉身後頭須於 15 米線前破水；蛙式水下僅准一次長划臂、一次海豚踢與一次蛙腿。切勿閉氣硬撐長潛，慎防淺水昏厥，切勿獨自練習長潛。',
  ] } },
  en: {
    breast: { title: 'Breaststroke Kick in Four Steps: Recover · Turn Out · Whip · Snap (+ Glide)', items: [
      'Rhythm overview: legs stay still streamlined during the outsweep; leg recovery starts during the insweep; feet turn out only after hands shoot past halfway; whip-snap bursts only after arms lock extended.',
      '① Leg recovery (about 53–70%): recover slowly, heels toward glutes (not knees driving to chest); measured minimum thigh–trunk angle about 139°, maximum knee spacing 0.33 m ≈ 0.8× shoulder width (narrow-knee calibration); do not flare knees, drive thighs forward adding drag, or let heels break the surface.',
      '② Turn-out (about 62–72%): begin dorsiflexion and eversion only after hands shoot past halfway; do not splay toes during recovery (measured toe eversion grows from 12° in recovery to 75° at turn-out completion, minimum ankle angle 78°); knees narrower than ankles (knee spacing 0.33 m, ankle spacing 0.69 m), soles turned back and out forming the propulsive surface; turn-out completes as arms lock extended; turning out too early with loose feet is a common error.',
      '③ Whip-snap (about 71–83%): burst only after arms lock extended; soles keep facing back sweeping out and back in an arc, then turn inward whipping together, feet accelerating together, finishing straight, together, toes pointed; toes stay underwater throughout (measured highest about −11 cm); whip-snap is faster than recovery, do not drag it out.',
      '④ Glide (from about 83%): arms extended forward, head low, legs together straight gliding; start the outsweep only as speed falls near pull speed; rhythm is pull → breathe → kick → glide, arms and legs do not drive at the same time.',
    ] },
    fly: { title: 'Butterfly in Five Phases + Dolphin Kick Breakdown', items: [
      '① Entry: hands enter shoulder-width, palms 45° out-down, fingertips slice first, first kick downbeat synchronised, head enters before hands.',
      '② Outsweep catch: hands sweep out to about 1.5× shoulder width (measured peak wrist spacing about 1.58× shoulder width), high-elbow EVF — elbow 0.27 m above hand, forearm angle closed to 13–16° near vertical facing water (after calibration).',
      '③ Insweep: high-elbow catch sweeping in and back, elbow flexed about 90°, palms meet under belly in a keyhole; do not drop elbows or cross centreline.',
      '④ Push and exit: push to beside thighs, pinkies exit first, second kick synchronised (larger and deeper); inhale early — chin at surface quick inhale during push, head back early; do not lift head excessively sinking hips.',
      '⑤ Low recovery: arms move forward low at the surface (measured maximum wrist height +13 cm), relax neck and shoulders, head enters first driving the chest-press wave.',
      'Dolphin kick: hip → knee → ankle wave transmission; flex hips and knees 60–70° before the downbeat then burst knee extension whipping; upbeat heels near surface without breaking it; two kicks per cycle, the second (at push exit) larger and deeper.',
    ] },
    back: { title: 'Backstroke Arm in Six Phases + Kick (Slowed Rebuild, 2027-01-01)', items: [
      'Slowed rhythm: backstroke 1× = 5.0 s/cycle (other strokes 4.0 s), default 0.5× slow motion = 10 s/cycle; arm phases reallocated — 57% underwater / 43% recovery (old 65%/35% recovery was too rushed), one hand finishes as the other enters, continuous windmill alternation. The old pull wrist stalled then teleported (measured 29.8 m/s); rebuilt as an S-curve trajectory with smooth wrist acceleration throughout (peak 1.45 m/s at 1×).',
      'Body: shoulder–hip long-axis unit roll 40–45° (measured shoulders ±44°, hips ±41°, after calibration), head still, ears submerged, face out of water; do not sway the head side to side with the arms.',
      '① Entry: straight arm (measured elbow inner angle 170°) pinky-first at 11/1 o’clock (measured pinky about 7 cm below thumb, palm facing out), at the shoulder line without crossing centreline or slapping water.',
      '② Catch: sink to catch 15–30 cm immediately on entry (measured wrist depth about 22–31 cm in the press-down segment), flex elbow to about 90° (measured minimum 91°), palm facing forward (toward feet) anchoring; do not glide waiting or sweep straight arm downward.',
      '③ Pull: S-curve pull back beside the body near the surface, palm and forearm pushing water toward feet, speed gradually increasing (measured mean wrist speed rises 0.64 to 1.06 m/s at 1×); hand stays on its own side; do not cross centreline or sweep deep. Measured mid-pull wrist depth about 47 cm in the model (geometry of shoulder sinking during roll); in the pool use the beside-body feel as reference.',
      '④ Push: extend past waist pushing past hip to outer thigh (measured wrist about 5–6 cm past hip), palm pressing down completing propulsion. ⑤ Exit: thumb exits first (measured thumb about 7 cm above pinky, palm toward thigh); do not exit pinky-first twisting the shoulder. Wrist stays firm slightly flexed throughout (measured wrist flexion ≤26°; old catch folded wrist 122°, fixed).',
      '⑥ Recovery: straight relaxed arm (measured elbow 167–173°, not locked) moves forward over shoulder in a vertical arc; thumb-first after exit, smooth wrist rotation about 180° around the peak (palm toward feet at peak), pinky-first set before entry; do not flip the wrist at the last moment; do not recover with bent elbow, hand over face, or slap entry.',
      'Kick: 6-beat kick paired with alternating arms; upbeat is the propulsive phase — drive from hips, thigh leading calf whipping up, instep pushing water, toes “boiling” the surface without breaking it; downbeat relaxes straight back down. Knees face up and stay underwater (measured knee highest −0.7 to −4.4 cm); do not sit-flex hips kicking knees out of water or kick soles into spray.',
    ] },
    free: { title: 'Freestyle Roll Breathing + Shoulder Roll + 2-Beat / 6-Beat Kick', items: [
      'Shoulder roll: core-driven long-axis roll 35–45° (measured shoulders ±42°, hips ±28° synchronised, shoulder–hip twist about 15°), shoulder sinks on the pulling side and lifts out on the recovery side; roll peaks slightly before recovery peak, body near horizontal at entry then immediately rolls toward the entry side; do not swim flat throughout or roll past 45°. Head stays stable facing pool floor on the non-breathing side, not rolling with the body; when breathing the head turns first with the roll.',
      'Roll breathing overview: head turns with shoulder roll toward the recovery side to inhale, without lifting to look forward (measured head pitch stays about 10–13° throughout, turn peak about 90°); ear and cheek at the surface, mouth clearing in the bow-wave pocket beside the head, one goggle underwater and one above (measured at inhale peak left goggle about −2 cm, right goggle about +5 cm, mouth about +1 cm). Demo breathes right side every 2 strokes; practise every 3 strokes alternating sides (bilateral breathing) for symmetry.',
      'Breathing timing (synchronised with recovery): right push finish with left entry reach (about 88–94% of cycle) starts head turn; inhale as right hand exits lifting elbow into recovery (mouth clears about 13–21%, frames 33–53); return head immediately after inhaling, back facing pool floor before recovery passes overhead (head down by about 32%, right hand enters about 38%). Front-quadrant rhythm: one hand reaches supporting while the other pulls; breathing must not disrupt alternation; do not turn late or keep looking sideways after inhaling.',
      'Exhale timing: underwater exhale takes about 75% of the cycle, small bubbles exhaled continuously and slowly from mouth and nose (see bubbles in view), accelerating to empty at right push finish before turning for a quick inhale; do not hold breath then blast it out at the last moment, or exhale only when surfacing to inhale.',
      'Entry coordination: correct roll timing lets the entry hand extend into water near the shoulder line (measured entry elbow about 100°, hand about 0.34 m from centreline) with enough recovery clearance (wrist height about +0.31 m); rolling too early submerges the recovery hand and makes entry wide and bent.',
      'Kick overview (diagonal principle): right hand entry → left leg main kick, left hand entry → right leg main kick. Heavy-beat downbeat velocity peaks exactly at hand entry (measured frames 98/226, about 1.08 m/s at 1×), beat bottom about 10 frames after entry; drive from hips, thigh leading calf whipping down, knees facing down, calf lagging upward when knees flex, ankles relaxed toes pointed. Switch 2-beat/6-beat on the page to compare (switching does not jump frames).',
      '6-beat kick (sprint, default): six beats 1-2-3 / 4-5-6 per full cycle, three per stroke; beats 1 and 4 are heavy diagonal beats (amplitude about 0.32 m), beats 2, 3, 5, 6 light (about 0.23 m, speed about 0.65 m/s) maintaining continuous propulsion. Beat spacing even (measured beat-bottom intervals 42–46 frames); do not vary tempo or put heavy beats on the wrong side.',
      '2-beat kick (distance economy): only one diagonal heavy beat per stroke (amplitude similar to 6-beat heavy beats), feet trailing streamlined with slight balance flutter otherwise; do not sneak extra beats into a 4-beat; propulsion from long pull and roll, oxygen-saving but slow to accelerate, suited to cruising, warm-up and cool-down.',
      'Breathing without stopping or scissoring: kick rhythm continues while turning to inhale, feet stay narrow (measured ankle spacing about 0.15 m, within hip width); do not splay feet sideways or split them vertically for balance — scissor kick is the main cause of hip sink and snaking when breathing. In the 6-beat breathing window feet cross at mid-position; in 2-beat feet are near level streamlined while breathing.',
      'Contrast with backstroke: same leg, prone knee point below the hip–ankle line, supine above it — reversing direction hyperextends the knee. Small dense continuous amplitude with long-axis roll (measured shoulders ±42°, hips ±28°), toes just boiling the surface without kicking spray.',
    ] },
    dolphin: { title: 'Underwater Dolphin Kick Breakdown: Streamline · Depth · Traveling Wave · Breakout', items: [
      'Overview: arms stay locked streamlined throughout (stacked hands, biceps squeezing ears, head between arms); propulsion comes entirely from the chest–abdomen traveling wave to the ankle whip. This model shows 4 kicks per cycle: 1× ≈ 1.0 Hz teaching breakdown rhythm, 2× ≈ 2.0 Hz approaching elite race kick rate.',
      '① Streamline entry and dive (0–25%): enter streamlined at the surface, chest-press dive at about 14° to optimal depth about 0.65 m; depth about 0.5–1.0 m nearly eliminates wave drag, deeper only adds diagonal distance.',
      '② Chest-press wave (about 25%): thoracic press initiates the wave, abdominal core transmits it onward; do not kick by bending knees alone — knee flexion results from wave transmission, not the force origin.',
      '③ Hip–knee transmission (about 38%): wave transmits with segmental delay to hips and knees, amplitude growing toward feet; hips flex loading, knees flex delayed.',
      '④ Ankle whip (about 50%): knee extension whips, insteps press water; downbeat is the propulsive phase; toe amplitude about 0.45–0.65 m, feet together without splitting, upbeat relaxed.',
      '⑤ Rhythmic kicking (about 63%): continuous kicking at constant depth without bobbing; extend underwater distance only when kick speed truly exceeds surface swim speed — do not blindly kick the full 15 m.',
      '⑥ Ascent and breakout (78–100%): thoracic spine leads ascent at about 11°, neck neutral without tilting back; connect the first stroke with the final kick as speed nears surface pace, head low. In racing, breakout connects directly into the first stroke; this model returns smoothly to streamline at the end for loop viewing.',
      'Rules and safety: in freestyle, backstroke and butterfly the head must break the surface before the 15 m mark after starts and turns; breaststroke underwater allows only one long arm pull, one dolphin kick and one breaststroke kick. Never force long breath-hold underwater swims — beware shallow-water blackout — and never practise long underwater swims alone.',
    ] },
  },
};
export const WORKOUT_EN = {
  intro: 'Goal: train 2-beat (distance economy) ↔ 6-beat (sprint acceleration) pace switching. The diagonal principle holds throughout — right hand entry with left leg heavy beat, left hand entry with right leg heavy beat; while breathing the feet do not stop and do not scissor. Distances assume a 25 m pool; RPE is rate of perceived exertion (1 easiest, 10 maximal).',
  rows1800: [
    ['Warm-up 300 m', '200 m easy freestyle 2-beat + 100 m backstroke/breaststroke alternating', '3–4', 'Continuous, or 15–20 s rest per 100 m', 'Long strokes, steady exhale, wake the diagonal rhythm'],
    ['Drills 400 m (8×50 m)', 'Four drills ×2×50 m (25 m drill + 25 m swim): ① front-quadrant diagonal beat ② single-arm freestyle ③ six-kick switch ④ 2-to-6 pace change', '4–5', '15–20 s rest per 50 m', 'Opposite foot heavy-beats only at hand entry; feet narrow, no scissor'],
    ['Main A 4×100 m', 'Each 100 m: first 75 m 2-beat cruise + last 25 m 6-beat acceleration', '5–6 → 8', '25–30 s rest per 100 m', 'Switch to 6-beat at the 75 m wall; do not shorten stroke length'],
    ['Main B 8×50 m', 'Odd 50 m 2-beat easy, even 50 m 6-beat fast, alternating', '4–5 / 8–8.5', '15–20 s after odd, 25–30 s after even', 'Widen the economy-vs-acceleration contrast; keep kicking while breathing'],
    ['Speed 6×25 m', '6-beat all-out', '8.5–9', '30–40 s rest per 25 m', 'Beats 1 and 4 anchored at entry; do not kick chaotically chasing tempo'],
    ['Cool-down 150 m', 'Easy 2-beat + backstroke shoulder opening', '2–3', 'Continuous', 'Relax neck and shoulders, clear lactate'],
  ],
  variants: [
    ['Warm-up', '200 m', '300 m', '400 m', '3–4'],
    ['Drills (diagonal / single-arm / six-kick switch / 2-to-6)', '4×50 m = 200 m', '8×50 m = 400 m', '10×50 m = 500 m', '4–5'],
    ['Main A (75 m 2-beat + 25 m 6-beat)', '3×100 m = 300 m', '4×100 m = 400 m', '6×100 m = 600 m', '5–6→8'],
    ['Main B (odd 2-beat easy / even 6-beat fast)', '6×50 m = 300 m', '8×50 m = 400 m', '10×50 m = 500 m', '4–5 / 8–8.5'],
    ['Speed (6-beat all-out)', '4×25 m = 100 m', '6×25 m = 150 m', '8×25 m = 200 m', '8.5–9'],
    ['Cool-down', '100 m', '150 m', '200 m', '2–3'],
    ['Total distance', '1200 m', '1800 m', '2400 m', '—'],
  ],
  drills: [
    'Front-quadrant diagonal beat: front hand reaches waiting; only as the recovery hand enters, heavy-beat once with the opposite foot (right entry → left foot, left entry → right foot); feet trail streamlined while gliding without random kicking.',
    'Single-arm freestyle (25 m right / 25 m left): non-pulling hand reaches forward, isolating single-side diagonal counter-torque; breathing scissor shows up immediately.',
    'Six-kick switch: side-lying narrow six beats (check feet within body width, breathing relaxed), one stroke to the other side, anchoring the switch stroke with a heavy beat.',
    '2-to-6 pace change: 25 m 2-beat + 25 m 6-beat alternating, rehearsing the gear change of Main A/B; feet never stop while breathing.',
  ],
  safety: [
    'Shoulders: reduce speed at any front-shoulder pinching pain; enter on the shoulder-width track without crossing centreline, using 30–40° hip roll to unload.',
    'Do not hold breath: even in 25 m sprints do not hold breath throughout or over-restrict breathing; exhale continuously underwater and inhale normally every 2–3 strokes, preventing shallow-water blackout — especially careful swimming alone.',
    'Cramp / back: ankles relaxed whipping without locking, core lightly braced without lumbar sag; calf cramp → switch to easy 2-beat or rest and hydrate.',
    'Stop if in pain: this workout is a teaching illustration; practise in the pool only under coaching supervision in safe water.',
  ],
};
export function workoutHTMLEn(tbl) {
  return `<p>${WORKOUT_EN.intro}</p>` +
    '<h4>Standard 1800 m</h4>' +
    tbl(['Phase', 'Content', 'RPE', 'Rest', 'Focus'], WORKOUT_EN.rows1800) +
    '<h4>Lite 1200 m / Standard 1800 m / Advanced 2400 m</h4>' +
    tbl(['Phase', 'Lite 1200 m', 'Standard 1800 m', 'Advanced 2400 m', 'RPE'], WORKOUT_EN.variants) +
    '<h4>Drill Cues</h4><ol>' + WORKOUT_EN.drills.map(e => `<li>${e}</li>`).join('') + '</ol>' +
    '<h4>Safety Notes</h4><ol>' + WORKOUT_EN.safety.map(e => `<li>${e}</li>`).join('') + '</ol>';
}
export function biomechHTMLEn(tbl, img) {
  return `<figure><img class="info" alt="Muscle infographic for four strokes: freestyle, backstroke, breaststroke, butterfly with prime movers highlighted" src="${img || ''}">
  <figcaption>Original infographic (top to bottom: freestyle / backstroke / breaststroke / butterfly); orange indicates prime-mover groups, not precise percentages — EMG intensity varies greatly with phase and technique, and figures such as “lats contribute 45%” have no unified measured basis. The table below grades ★★★ prime movers / ★★ synergists and stabilisers.</figcaption></figure>` +
  tbl(['Stroke', '★★★ Prime Propulsive Muscles', '★★ Synergist / Stabiliser', 'Propulsion Mechanics'], [
    ['Freestyle', 'Latissimus dorsi, pectoralis major, triceps (push), anterior/middle deltoids', 'Rotator cuff, serratus anterior, obliques (roll transmission), glutes/quadriceps', 'EVF high-elbow catch: forearm vertical early facing water, whole forearm + palm as paddle; 35–45° long-axis roll borrows core power'],
    ['Backstroke', 'Latissimus dorsi, posterior deltoids, teres major, pectoralis major, biceps/triceps', 'Rhomboids, mid/lower trapezius, obliques, hamstrings (upbeat propulsion)', 'Supine “equivalent EVF” is a side elbow-flex catch: forearm perpendicular to travel direction, elbow flexed about 90°; shoulder–hip unit roll 40–45°'],
    ['Breaststroke', 'Hip adductors, gluteus maximus/medius, quadriceps (whip), pectoralis major + lats (insweep)', 'Tibialis anterior/peroneals (turn-out), core anti-extension, upper-back extensors', 'Narrow-knee whip: knees narrower than shoulders, ankles turned out wider than knees, inner soles whip back and in; high-elbow insweep must not press vertically down'],
    ['Butterfly', 'Latissimus dorsi, pectoralis major, deltoids, triceps, rectus abdominis + erector spinae, gluteus maximus + quadriceps + hamstrings', 'Rotator cuff, mid/lower trapezius, iliopsoas, calf triceps', 'Traveling wave: chest press → hips → knees → ankles with segmental delay, amplitude growing toward feet; two kicks per cycle, push-exit kick larger'],
  ]) +
  '<p>This 3D model is calibrated to these points (measured): freestyle/butterfly EVF forearm angle closed from 32–34° to 10–16° (elbow 0.27–0.28 m above wrist, wrist trajectory unchanged); backstroke shoulder roll ±44°, hip roll ±41° unit roll with stable head; breaststroke maximum knee spacing 0.33 m (0.8× shoulder width), whip closing speed 2.59 m/s; butterfly traveling wave chest → spine → hips → knees → ankles with H2 phase delay segment by segment, two kick bottoms at entry and push-exit (second deeper).</p>';
}
export function compareHTMLEn(tbl) {
  const bar = (arm, leg) => `<div class="bar"><i style="width:${arm}%;background:#0b6fa4"></i><i style="width:${leg}%;background:#e8730c"></i></div>`;
  return tbl(['Metric', 'Freestyle', 'Butterfly', 'Backstroke', 'Breaststroke'], [
    ['Men’s 50 m world-record mean speed (incl. dive)', '2.40 m/s (20.88 s, McEvoy 2026)', '2.25 m/s (22.27 s, Govorov 2018)', '2.12 m/s (23.55 s, Kolesnikov 2023)', '1.93 m/s (25.95 s, Peaty 2017)'],
    ['In-water cruise speed (approx., freestyle = 100%)', '2.15–2.25 m/s (100%)', '1.95–2.10 (about 93%)', '1.85–1.95 (about 88%)', '1.65–1.80 (about 80%)'],
    ['Propelling efficiency (Froude, approx.)', '50–65%', '40–55%', '45–60%', '35–50%'],
    ['Energy cost per unit distance (mid-speed approx.)', 'Lowest 0.8–1.1 kJ/m', 'High 1.2–1.6', 'Second-lowest 1.0–1.3', 'High 1.3–1.7'],
    ['Arm : leg propulsion (elite approx.)', '85–90 : 10–15', '70–80 : 20–30', '80–85 : 15–20', '45–55 : 45–55'],
  ]) +
  '<h4>Arm (blue) : Leg (orange) Propulsion Share</h4>' +
  [['Freestyle', 87, 13], ['Butterfly', 75, 25], ['Backstroke', 82, 18], ['Breaststroke', 50, 50]]
    .map(([n, a, l]) => `${n} ${a}:${l}${bar(a, l)}`).join('') +
  '<ol>' +
  '<li>50 m records include dive + underwater dolphin kick; mid-pool pure swim speed is about 8–12% lower; breaststroke speed fluctuates most within the cycle (slow glide, whip burst).</li>' +
  '<li>Do not confuse propelling efficiency with gross metabolic efficiency: the latter is only about 5–10% (far below cycling at 20–25%); online claims of “80–90% freestyle efficiency” are exaggerated.</li>' +
  '<li>Butterfly/breaststroke energy cost over the same distance is about 1.3–1.7× freestyle (approaching 2× only at high speed); “butterfly burns twice the fat” is an oversimplification.</li>' +
  '<li>Modern wave breaststroke arms contribute 40–50%, not the old textbook “arms 20% legs 80%”; only beginners rely mostly on legs (about 30:70). Freestyle sprint 6-beat legs can reach 15–20%; distance 2-beat about 5–10%, mainly stabilising the body.</li></ol>';
}
export function fifthHTMLEn(img) {
  return `<figure><img class="info" alt="Underwater dolphin kick and butterfly traveling-wave infographic" src="${img || ''}">
  <figcaption>Original infographic: top = underwater dolphin kick (streamline, propulsion arrow backward); bottom = butterfly traveling wave (chest → hips → knees → ankles) and two kicks.</figcaption></figure>` +
  '<ol>' +
  '<li><b>Why it is fastest</b>: wave drag is about 30–50% of total drag swimming fast at the surface; submerging nearly eliminates wave drag, and the streamline presents a small frontal area, sustaining the 2.5–3.0 m/s start/turn speed faster than surface swimming. Use the dolphin tab above to watch the 3D clip: streamline, traveling wave, depth and breakout.</li>' +
  '<li><b>15 m rule</b>: in freestyle, backstroke and butterfly, after starts and every turn the head must break the surface before the 15 m mark. Breaststroke has no 15 m rule — underwater allows only one long arm pull + one dolphin kick + one breaststroke kick, head surfacing before the second arm pull recovers.</li>' +
  '<li><b>Optimal depth</b> about 0.5–1.0 m (ideally 0.6–0.8 m); deeper than 1.2 m only adds diagonal distance wasting time.</li>' +
  '<li><b>Rhythm</b>: elite kick rate 2.0–2.5 Hz (120–150 kicks per minute), toe amplitude 0.45–0.65 m; the wave travels from chest and abdomen to toes — do not kick by bending knees alone.</li>' +
  '<li><b>Breakout transition</b>: connect the first stroke as soon as speed falls near surface pace, head low, final kick synchronised with the underwater stroke start; do not glide to a stop before surfacing.</li>' +
  '<li><b>Do not blindly kick the full 15 m</b>: if underwater kicking is slower than surface swimming (common for recreational and fatigued distance swimmers), forcing it only slows you and starves oxygen; extend distance only when kick speed truly exceeds swim speed. Never force breath-holding — beware shallow-water blackout, never practise long underwater swims alone.</li></ol>';
}
export function injuryHTMLEn(tbl) {
  return tbl(['Common Problem', 'Higher-Risk Strokes', 'Main Causes', 'Dryland Prevention'], [
    ['Swimmer’s shoulder (impingement / rotator cuff)', 'Freestyle, butterfly, backstroke', 'Dropped elbow, thumb-first entry over-internal-rotation, hand crossing centreline, poor scapular control, excessive paddles', 'Band shoulder external rotation 2–3 sets × 12–15 (3 s slow lowering) 3×/week; prone Y-T-W / wall slides 2–3×10–15; thoracic open-book 2×8–10/side'],
    ['Breaststroker’s knee (MCL / patellofemoral)', 'Breaststroke', 'Knees flaring wider than shoulders, insufficient hip internal rotation causing knee valgus torque, sudden breaststroke kick volume increase', 'Clamshell / monster walk 2–3×12–15/side; Copenhagen plank 2–3×15–30 s/side; hip 90-90 mobility 2×8–10/side'],
    ['Lower back pain (lumbar hyperextension)', 'Butterfly, breaststroke', 'Stiff thoracic spine forcing lumbar compensation, head lifting too high to breathe, weak core anti-extension', 'Dead bug / hollow hold 2–3×8–12 or 20–40 s; Pallof press / side plank 2–3×10–12/side, 3×/week'],
    ['Neck stiffness / strain', 'All strokes', 'Head lifting to breathe without roll, breaststroke/butterfly looking forward, backstroke looking toward feet', 'Chin tuck 2×10–12 (hold 5 s) 3×/week; neutral head–spine technique correction'],
  ]) +
  '<ol>' +
  '<li>Load management: weekly swim volume increase about ≤10–15%; paddles ≤15–20% of a session, stop when shoulders fatigue; alternate four strokes to spread local load.</li>' +
  '<li>Red flags: pain &gt;3/10, pain waking you at night, pain worsening after warm-up or lasting over 24 hours — stop the provoking movement and seek sports physiotherapy assessment.</li>' +
  '<li>Technique itself is prevention: EVF without dropped elbow, entry without crossing centreline, breaststroke knees narrower than shoulders, butterfly/breaststroke without lumbar hyperextension head lift. Exercises here are teaching illustrations; consult a professional first if injured.</li></ol>';
}
// ---- World-record top 3 (long course 50 m, all-time fastest performers,
// one best time per swimmer; ties listed). Verified 2027-01-01 against
// World Aquatics record lists via Olympics.com / Wikipedia all-time top 25
// (correct as of Aug–Sep 2026) and Swimming World 2026 all-time rankings.
export const RECORDS = {
  men: {
    free: [['20.88','Cameron McEvoy','卡梅倫・麥克沃伊','Australia','澳洲','2026-03-20','Shenzhen','深圳'],
           ['20.91','César Cielo','塞薩爾・西埃洛','Brazil','巴西','2009-12-18','São Paulo','聖保羅'],
           ['20.94','Frédérick Bousquet','弗雷德里克・布斯凱','France','法國','2009-04-26','Montpellier','蒙彼利埃']],
    back: [['23.55','Kliment Kolesnikov','克利門特・科列斯尼科夫','Russia','俄羅斯','2023-07-27','Kazan','喀山'],
           ['23.71','Hunter Armstrong','亨特・阿姆斯特朗','United States','美國','2022-04-28','Greensboro','格林斯伯勒'],
           ['23.92','Justin Ress','賈斯汀・雷斯','United States','美國','2022-04-28','Greensboro','格林斯伯勒'],
           ['23.92','Xu Jiayu','徐嘉余','China','中國','2026-06-17','Hangzhou','杭州']],
    breast: [['25.95','Adam Peaty','亞當・皮蒂','Great Britain','英國','2017-07-25','Budapest','布達佩斯'],
             ['26.20','Qin Haiyang','覃海洋','China','中國','2023-07-25','Fukuoka','福岡'],
             ['26.20','Simone Cerasuolo','西蒙尼・切拉蘇奧洛','Italy','意大利','2026-08-14','Paris','巴黎']],
    fly: [['22.27','Andrii Govorov','安德烈・戈沃羅夫','Ukraine','烏克蘭','2018-07-01','Rome','羅馬'],
          ['22.35','Caeleb Dressel','凱萊布・德雷塞爾','United States','美國','2019-07-22','Gwangju','光州'],
          ['22.36','Egor Kornev','葉戈爾・科爾涅夫','Russia','俄羅斯','2026-08-10','Paris','巴黎']],
  },
  women: {
    free: [['23.19','Kate Douglass','凱特・道格拉斯','United States','美國','2026-08-15','Irvine','爾灣'],
           ['23.55','Gretchen Walsh','格雷琴・沃爾什','United States','美國','2026-06-28','Rome','羅馬'],
           ['23.61','Sarah Sjöström','莎拉・舍斯特倫','Sweden','瑞典','2023-07-29','Fukuoka','福岡']],
    back: [['26.56','Sara Curtis','薩拉・柯蒂斯','Italy','意大利','2026-08-13','Paris','巴黎'],
           ['26.86','Kaylee McKeown','凱莉・麥基翁','Australia','澳洲','2023-10-20','Budapest','布達佩斯'],
           ['26.90','Katharine Berkoff','凱瑟琳・伯科夫','United States','美國','2026-08-13','Irvine','爾灣']],
    breast: [['29.16','Rūta Meilutytė','魯塔・梅魯蒂特','Lithuania','立陶宛','2023-07-30','Fukuoka','福岡'],
             ['29.30','Benedetta Pilato','貝內黛塔・皮拉托','Italy','意大利','2021-05-22','Budapest','布達佩斯'],
             ['29.40','Lilly King','莉莉・金','United States','美國','2017-07-30','Budapest','布達佩斯']],
    fly: [['24.43','Sarah Sjöström','莎拉・舍斯特倫','Sweden','瑞典','2014-07-05','Borås','布羅斯'],
          ['24.51','Gretchen Walsh','格雷琴・沃爾什','United States','美國','2026-06-26','Rome','羅馬'],
          ['24.99','Kate Douglass','凱特・道格拉斯','United States','美國','2026-08-12','Irvine','爾灣']],
  },
};
export function recordsHTML(lang, tbl) {
  const zh = lang !== 'en';
  const names = zh ? { free:'自由式', back:'背式', breast:'蛙式', fly:'蝶式' }
                   : { free:'Freestyle', back:'Backstroke', breast:'Breaststroke', fly:'Butterfly' };
  let html = zh
    ? '<p>長池（50 米池）50 米歷來最快三名泳手（每人取最佳成績，並列者一併列出）。第一名即現行世界紀錄。核實日期：2027 年 1 月 1 日，依據 World Aquatics 世界紀錄名單（經 Olympics.com 彙整）、各項目歷來前 25 名名單（截至 2026 年 8–9 月）及 Swimming World 2026 年歷來排名交叉核對；2026 年多項紀錄被打破（男子自由式麥克沃伊 20.88、女子自由式道格拉斯 23.19、女子背式柯蒂斯 26.56 等），舊教材數字已過時。</p>'
    : '<p>All-time fastest three performers over long-course (50 m pool) 50 m, one best time per swimmer, ties listed. Rank 1 is the current world record. Verified 1 January 2027 against the World Aquatics world-record lists (compiled by Olympics.com), each event’s all-time top-25 list (correct as of August–September 2026) and Swimming World’s 2026 all-time rankings; several records fell in 2026 (men’s freestyle McEvoy 20.88, women’s freestyle Douglass 23.19, women’s backstroke Curtis 26.56, among others), so older textbook figures are out of date.</p>';
  for (const sex of ['men', 'women']) {
    html += `<h4>${zh ? (sex === 'men' ? '男子' : '女子') : (sex === 'men' ? 'Men' : 'Women')}</h4>`;
    const rows = [];
    for (const key of ['free', 'back', 'breast', 'fly']) {
      RECORDS[sex][key].forEach((r, i) => {
        rows.push([i === 0 ? names[key] : '', String(i + 1), r[0] + ' s',
          zh ? `${r[2]}（${r[1]}）` : r[1], zh ? r[4] : r[3], r[5], zh ? r[7] : r[6]]);
      });
    }
    html += tbl(zh ? ['泳式','名次','時間','泳手','國家','日期','地點']
                   : ['Stroke','Rank','Time','Swimmer','Nation','Date','Place'], rows);
  }
  html += zh
    ? '<p>註：男子背式第三名並列（雷斯與徐嘉余同為 23.92 秒）；男子蛙式第二名並列（覃海洋與切拉蘇奧洛同為 26.20 秒）。2009 年成績（西埃洛、布斯凱）屬當年泳衣年代，紀錄仍獲承認。來源：<a href="https://www.olympics.com/ioc/news/swimming-long-course-world-records">Olympics.com 長池世界紀錄彙整</a>；<a href="https://en.wikipedia.org/wiki/List_of_swimming_world_records">世界紀錄名單</a>。</p>'
    : '<p>Notes: men’s backstroke rank 3 is tied (Ress and Xu Jiayu, both 23.92); men’s breaststroke rank 2 is tied (Qin Haiyang and Cerasuolo, both 26.20). The 2009 marks (Cielo, Bousquet) date from that era’s swimsuits and remain ratified. Sources: <a href="https://www.olympics.com/ioc/news/swimming-long-course-world-records">Olympics.com long-course world records</a>; <a href="https://en.wikipedia.org/wiki/List_of_swimming_world_records">List of swimming world records</a>.</p>';
  return html;
}
