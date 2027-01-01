# 蛙式・背式・蝶式・自由式 3D 動作教學（每式 256 幀・自然皮膚版）

- 單一 HTML：`~/workspace/your_files/swim-3d-strokes.html`（6,977,604 bytes，
  約 6.7MB < 8MB，手機可載入，file:// 可用；需要支援 DecompressionStream
  的瀏覽器，Chrome／Safari 16.4+）。四式切換、256 幀播放/暫停/逐幀、
  拖動進度、8 個關鍵相位刻度（可點選跳轉）、0.25×–2× 慢動作
  （1×＝4 秒/週期，預設 0.5×）、斜視/側面/正面/俯視、每幀字幕
  （32 子事件＋8 相位教學要點＋模型實測關節角度＋手指張開/屈曲/掌面角度）、
  常見錯誤＋節奏筆記、列印教學表（window.print 保留）。
- 動作曲線（唔係插值扮數）：agy Neon 基礎曲線（design64：非均勻錨點相位、
  通道偏移、打腿/滾轉諧波、手指/掌面曲線）喺 256 相位直接求值，疊加
  agy Neon（gemini-4-neon-xhigh）細緻層 design256（`agy-prompt256.txt` →
  `design256-agy-raw.md` → `design256.json`，摘要 `design256.md`）：每式
  32 子事件、11–12 個通道微諧波（wrist/elbow/shoulder/head/trunk/roll/
  hip_bob/ankle/foot）、逐指 MCP/PIP/DIP 屈曲分配＋遠端時滯＋逐指張開時滯、
  逐趾屈曲曲線、8 組肌肉激活曲線。自由式要點對照參考頁
  https://swimming.we1co.me/ 文字版：高肘划水、鞭狀打水、45° 轉頭、
  軸向滾轉 20–30°（該頁 headless 直連被 proxy 擋，皮膚質感未能截圖核實）。
- 示範者（180 部件/幀，176 動畫＋水面/池底/2 水線，7,736 welded 頂點/幀）：
  自然膚色分部位色階＋網頁 shader（膚色垂直漸變、次表面感暖色散射、
  濕潤 fresnel、水線濕帶、程序毛孔/斑駁噪點）；肌肉分件（胸大肌/背闊/
  腹肌三段/腹斜/上背/斜方/三角/肱二/肱三/前臂肌/股四/膕繩/小腿/臀，
  隨 agy 激活曲線脹縮）；面部（頰/眉/鼻+鼻尖/唇/下巴/下頷/耳/胸鎖乳突，
  呼吸窗下頷微張；眼被泳鏡覆蓋）；每手五指三節＋指關節球＋指甲＋魚際/
  小魚際，每腳五趾兩節＋趾甲；泳帽橙＋藍頂＋帽邊、泳鏡深色鏡片＋鏡框＋
  鼻橋＋頭帶、泳褲深藍 jammer＋橙腰邊/褲腳邊＋側條，質感（roughness）
  分明。風格化寫實，非照片級。
- `frames256/` — 每式 256 幀 Sculta scene（共 1,024 幀 `.sculta`＋`logs/`）：
  全數統計 1,024 幀 × 180 部件 = 184,320 部件全部 watertight（WT=ok，
  not_ok=0）。GLB 只保留每 32 幀抽樣（32 個，慳空間；其餘由
  `build_frames256.sh` 重建）。
- 打包：`scripts/pack256.py` 共用拓撲二階差分壓縮 — 緊湊模板（拓撲/材質/
  焊接頂點，gzip+b64 約 60KB，取代成個模板 GLB）；每式第 1 幀絕對位置
  量化 int16（1mm 格），其餘幀 int8 一階＋二階差分（量化空間精確、
  無累積誤差），gzip＋base64 內嵌 `poses256.js`（6.08MB）。重建頂點集
  以最近鄰對照 Sculta GLB 驗證（每式抽查 8/256 幀，最大偏差
  0.95–1.04mm，主要係指甲等細部件）。網頁即時重算法線。
- `pose-meta256.json` — 每幀實測角度/手指/軀幹參數＋部件變換；
  `data256.js` — 字幕數據（`scripts/make_data256.py`）。
- `shots256/` — 四式網頁截圖、手機版、面部/手指/皮膚特寫、列印 PDF、
  headless DOM 檢查（四式 err 皆空）。
- 舊版保留：64 幀 `frames64/`、`data64.js`、`poses64.js`、
  `scripts/app64.js.bak`、`scripts/index64.html.bak`；8 幀 `frames/` 等。

## 重建（256 幀）
```bash
python3 scripts/gen256.py          # 曲線求值 -> frames256/*.sculta + pose-meta256.json
./scripts/build_frames256.sh       # Sculta -> frames256/*.glb + watertight 全數統計
python3 scripts/pack256.py         # 二階差分壓縮 -> poses256.js（附重建驗證）
python3 scripts/make_data256.py    # 字幕 -> data256.js + design256.md
./scripts/build_web.sh             # esbuild -> bundle.js
python3 scripts/pack_single.py     # 內嵌全部 -> ~/workspace/your_files/swim-3d-strokes.html
./scripts/verify256.sh             # headless 截圖四式 + DOM 錯誤檢查
```
未部署，等用戶睇。未核實：真手機（iOS Safari）載入/播放流暢度、
DecompressionStream 在舊瀏覽器的支援、教練對動作細節的專業核實、
參考頁示範者皮膚質感（headless 直連被 proxy 擋，只讀到文字版）。

## 有機升級（2026-12-31，agy Neon + Blender 後處理）

- agy Neon 方案 `design-organic-agy-raw.md`，摘要/採用取捨 `design-organic.md`。
- Blender 4.2.3 headless（`~/workspace/tools/`，用戶目錄免 sudo）：
  `scripts/blender_organic.py` → `organic/swim-organic-subdiv.glb`（細分平滑+
  SSS 皮膚/濕布材質，2.12MB）、`organic/swim-armature-256.glb`（20 骨 armature
  +距離權重綁定 176 部件+四式 256 幀動畫曲線，1.72MB）。
  `scripts/organic_tracks.py`（numpy）→ `organic/armature.json` 關節軌跡、
  `organic/organic-report.json` 拓撲量測。
- 網頁即時有機層：Loop 細分平滑（76 大部件，逐幀稀疏加權）、關節軟組織、
  呼吸胸廓（agy §5.2 窗）、手掌杯狀推水形變、濕皮膚 SSS/微法線/焦散/水下
  霧化/濕泳褲、水花氣泡粒子、輔助線開關（推水力線/滾轉軸/骨骼/錯誤對照），
  列印掣保留。單檔 7,004,937 bytes（約 6.7MB）。截圖 `shots-organic/`
  （四式+特寫+手機+列印 PDF，err 空）。未部署。
- 未核實：真手機效能、Blender GLB 第三方檢視器蒙皮還原、教練核實力線/
  錯誤姿勢；agy 長遠方案（SDF 融合+62 骨蒙皮 ~1.5MB）未做，等裁決。

## 62 骨 Swim3D 基底版（2026-12-31，用戶批准處理上游資產）

- 上游：`swim3d-upstream/` — rene78/Swim3D `3D_Assets/swimmer.glb`
  （1,612,268 B，meshopt 壓縮，Blender 4.2.3 匯入器唔支援，先經
  `scripts/decode_meshopt.mjs`（gltf-transform）無損解壓做
  `swimmer-plain.glb`）＋ `Swimmer.blend`（3,311,640 B，Blender 5.0
  zstd 格式 v0500，4.2.3 開唔到）＋ `LICENSE`（LGPL-2.1 全文）＋
  `3D_Assets-README.md`。授權核實見 `swim3d-upstream-notes.md`：
  Swim3D LGPL-2.1 ＋底模 angelaxiotis CC BY 4.0 雙署名。
- Inspect（`organic/upstream-inspect.json`）：Swimmer 6,202 頂點／
  11,300 面、UVMap（U 0.087–0.993、V 0.01–0.973）、無貼圖灰材質；
  Goggles 3,423 頂點；Rigify rig 918 骨（DEF 163）、166 個權重組；
  只有 Freestyle 動畫。手指三節、腳趾分明、A-pose、身高約 2.0m。
- Build（`scripts/blender62.py --build`，Blender 4.2.3 headless、
  `--disable-autoexec`）：刪 Water/Trace_Hands/Teeth，62 骨 armature
  （軀幹頭 6＋上肢 20×2 含扭轉骨＋下肢 8×2 含趾 3 組），權重守恆
  remap（DEF 分段骨→扭轉骨、面部骨→head/jaw、腳趾按橫向位置分組；
  零權重 0、每頂點 ≤4 骨），Nano Banana 貼圖（`textures/out/` 512
  tileable albedo/normal/roughness，UV repeat 7×7）上 mat_skin，
  mat_jammer/mat_cap 按 rest 位置面分槽、mat_goggle 深色。
  四式 256 幀 retarget：`organic/joints62.json` 方向 FK（保留模型
  骨長，257 採樣點閉合、64fps、4.0s/clip），bake 入 4 個 action。
- 產出：`organic/swim62.glb`（1,892,032 B，62 joints、4 clips、
  WebP 貼圖、asset.copyright 雙署名）；`organic/Swimmer-62bone.blend`
  （4,201,926 B，4.2 格式、貼圖 packed、LICENSE_NOTICE text block，
  LGPL 對應源碼，已重開驗證 62 骨/4 action）；單一 HTML
  `~/workspace/your_files/swim-3d-strokes.html`（2,812,450 B，
  `scripts/pack62.py`，頁尾＋列印表 LGPL/CC BY 聲明、列印掣保留）。
  舊有機版備份 `shots62/old-organic.html`。
- 驗證：`scripts/verify62.mjs`（playwright-core 真實時間載入；
  `--virtual-time-budget` 會令 DecompressionStream 載入停滯）四式
  截圖＋皮膚特寫＋手機版 `shots62/`，console/page error 皆無，
  列印 PDF `shots62/print62.pdf` 含授權聲明。未部署。
- 未核實：真手機效能/流暢度、教練核實動作、泳帽/泳褲邊緣鋸齒
  （面分槽）、水下皮膚偏灰（濕皮膚 shader 霧化）、上游 .blend
  5.0 內容本身（4.2.3 開唔到，只經 GLB 核實）、GLB 1.89MB 高於
  design62 目標 1.5MB（未做 meshopt，因前端未配 decoder；HTML
  gzip 後 2.81MB）。

## 62 骨版手/腳/面異形修復（2026-12-31，用戶回報後）

- 詳情 `scripts/fix62/README-fix62.md`；agy Neon 診斷審查
  `scripts/fix62/agy-fix62-raw.md`。根因：offset 骨 FK 雙重乘 rest
  orientation（指基節脫臼 17 cm、趾基節 28 cm、jaw 13 cm）、
  jaw/趾退化參考軸翻轉 180°/176°、forearm_twist wrap 跳 165°、
  jaw/clavicle 方向定義常數偏移 54°/27°、趾/胯權重硬邊界、
  泳帽平面切分壓面。修法：delta 旋轉 FK、jaw 1-DOF 鉸鏈、膝法線
  趾 ref、語義 ref 不翻號、扭轉 sin 週期分配、軟權重（趾/頷/
  鎖骨/跨中線/Laplacian）、泳帽髮際函數＋泳褲袖口、level-1 細分
  （Swimmer 35,001 頂點）後分槽。四式 256 幀節奏、LGPL/CC BY
  聲明、列印掣不變。舊版備份 `organic/backup-62v1/` +
  `shots62/fix-before/`（含修復前特寫 16 張 + diag62.json）。
- 修復後產出：`organic/swim62.glb` 3,740,404 B（62 joints、4 clips
  ×4.00s、copyright 雙署名）、`organic/Swimmer-62bone.blend`
  5,872,672 B（重開驗證 62 骨/4 action/LICENSE_NOTICE 修復行）、
  單檔 HTML 4,704,330 B（md5 3b15c081669248e75bea27dba9e174ad）。
- 驗證（`shots62/fix-final/`）：32 幀/式邊拉伸 p95 face 1.02–1.05、
  hand 1.12–1.15、foot 1.39–1.70、arm 1.28–1.40、trunk 1.56–1.70
  （修復前 face 2.6–3.4/hand 2.30/foot 2.1–2.4，max 58.6/11.3/17.3）；
  非 pelvis 骨 basis loc 全 0；單幀步進 back ≤5.6°、fly ≤10.4°、
  breast ≤11.8°、free 手掌 28°（源曲線抓水翻掌）；四式手/腳/面
  特寫 16 張正常；`verify62.mjs` 四式+特寫+手機截圖、clips
  breast/back/fly/free:4.00、bones 62、printBtn true、console/page
  error 無；列印 PDF 765,363 B 含 LGPL。未部署。
- 殘留：trunk/arm/foot p95 高於 agy 建議門檻（肩/髖帶及前掌 LBS
  拉伸，無 corrective shape key）；泳帽邊仍有細鋸齒；35k 頂點
  真手機效能、教練核實未做。

## 全 Rigify DEF 版（2027-01-01，腳掌方向／腳型／臀缺角根治）

- 成品單檔 `~/workspace/your_files/swim-3d-strokes.html` 5,370,811 bytes，
  md5 `42c81e99fe168b238ba698b463defcbb`；**未部署**，待真機＋教練驗證。
- 根因：62 骨 retarget 骨骼 frame 以膝平面法線為 x 參考，`allow_flip`
  以 rest world x 種子決定 0°/180° roll 符號；rest x 與膝軸近乎正交，
  符號由微小分量決定，鏡像令左右腳（甚至成條腿）一邊鎖死反轉 256 幀，
  趾骨組再因 gen256 趾列鏡像（拇趾在外側）互相扭轉。源關節軌跡本身
  方向正確（踝角自/背/蝶中位 15–20° 蹠屈、蛙蹬夾背屈至 93°）。
- 修法：膝軸符號正規化至骨盆左（hip_L−hip_R）、直膝平滑混合、腿/腳/趾
  移除 allow_flip；趾關節沿腳掌矢狀面反射（拇趾回內側）；腳骨尾端改
  趾基中心。量測：四式 256 幀 DEF-foot 背向·體前全正（min 0.74–0.95），
  左右反號幀 0。
- 全骨架：源檔保留 918 骨 Rigify（`Rigify918`）＋原 Freestyle action；
  匯出 171 DEF 變形骨（原權重、原 rest transform、解剖重父化），
  非根 basis location max ~3e-7。21 morph（肌肉收縮跟 design256 激活
  曲線＋臀/肩/踝 corrective），morph 權重併入四式 clip（各 4.00s）。
- 泳褲/泳帽：UV 烘焙 2048 SDF 貼圖（`scripts/fixfoot/bake_sdf.py`），
  shader fwidth 抗鋸齒逐像素平滑邊界，zone gating（Lycra matte／
  矽膠帽 satin／皮膚 SSS 只限皮膚）；程序泳池 IBL（PMREM）、背光 SSS、
  定向 caustics、水下霧減弱。臀部「黑橢圓」證實為水線與臀峰交線，
  非幾何塌陷；鋸齒褲腳已消除。
- 曲線質量（GLB 局部旋轉，256 樣本/週期）：新版 jerk p95 普遍 ≤
  Swim3D 原自由式（如上臂 0.19 vs 0.40、前臂 0.43 vs 0.33 例外略高）。
- 重建：`scripts/blender_full.py -- --build` → `scripts/fixfoot/bake_sdf.py`
  → webp → esbuild bundle62.js → `scripts/pack_full.py`。
  agy Neon xhigh 診斷/設計：`scripts/fixfoot/agy-*-raw.md`。
- 驗證：headless 四式＋手機＋zoom 無 console/page error，171 骨、
  列印掣在、列印 PDF 含 LGPL-2.1＋CC BY 4.0 聲明；特寫
  `shots62/full-final/`、原作對比 `shots62/compare/contact-orig-vs-new.png`。
  殘留：真機效能/外觀、教練動作核實未做；segment .001 全旋轉 slerp
  未改 swing-twist（視覺未見橡皮喉）；DQS corrective 未做（臀形靠
  glute morph＋原權重）。

## 泳褲/泳帽位置全面 Audit 修復（2027-01-01，用戶回報背泳泳褲錯位）

- 成品單檔 `~/workspace/your_files/swim-3d-strokes.html` 5,396,297 bytes，
  md5 `ababc32d85d083d91ab51f5fd08b7748`；**未部署**，待真機驗證。
  舊版備份 `organic/backup-audit-trunks-before/`。
- **根因（V 軸翻轉）**：泳褲/泳帽係 UV SDF 貼圖。`bake_sdf.py` 烘焙後
  `flipud`，app 又用 `flipY=false`，shader 實際取樣 `(u,1-v)`：
  jammer 理論入區 1,758 頂點、取樣 false-neg 1,283/false-pos 1,199
  （邊界符號一致率 33.7%），藍色移上腹部（false-pos 中位 z=1.217）、
  前骨盆只覆蓋 32/177、臀 155/242；泳帽理論 983、取樣只剩 103
  （頭頂 91/574、後腦 0/447），只剩額頭一小塊橙。四式皆中招，
  背泳仰臥前幅最明顯。粗糙度/SSS 分區共用同一 SDF，一併錯位。
- 同類問題一併修（agy Neon xhigh 審查
  `scripts/audit-trunks/agy-audit-raw.md`，量測
  `scripts/audit-trunks/audit_glb.py` 四式×256 幀蒙皮求值）：
  腰頭前高後低（1.128/1.098）改前低後高（1.105→1.147，蛙式屈髖
  後腰仍覆臀）；褲腳 t=0.42（briefs 長）改 t=0.73 jammer
  （z≈0.733，膝上約 13cm）；泳帽加耳杯下沉（額 z≈1.916、耳邊
  z≈1.837 約 65% 耳覆蓋、後頸 z≈1.831）；SDF 島外改最近鄰 dilation
  （舊 Gaussian blur 喺中線 UV 邊界切出皮膚裂縫）；WebP 強制 lossless
  並加烘焙閘（取樣 vs 理論符號一致 ≥99.5%、深區誤判 0，唔過唔出檔）；
  Blender 加泳鏡帶幾何（傾斜弧線越耳廓、`mat_strap` 非金屬槽、
  DEF-spine.006 剛性權重，舊版只有鏡片浮喺面）；shader 皮膚 normal
  map 唔再漏上泳褲/泳帽、fresnel 唔再漂白深藍 Lycra、粗糙度分區
  先後次序＋fwidth AA、水線暗帶減弱；SDF 載入改 await＋COLOR_0
  fallback；列印表「62 骨」舊文字改 171 DEF/918 骨源檔。
- 查無問題（唔使修）：腳掌背向·體前四式 256 幀全正（min +0.04）；
  拇趾內側（腳掌本地軸）全正；掌面 PCA 法線跳變 0；臀左右不對稱
  蛙/蝶中位 ≤0.4mm、背/自由約 9–10mm（交替打腿/滾轉，合理）；
  最大頂點步進 3.8–5.8cm/幀（蛙蹬夾）。
- 修後量測：SDF 一致率 jammer 99.6%/cap 99.5%、深區誤判 0；臀
  242/242、頭頂 574/574、面部泳帽誤染 0；腰頭相對骨盆前中位
  +5.5–6.7cm、後 +9.3–10.1cm（四式後高於前 ≥2.7cm）。
- 重建：`blender_full.py -- --build`（GLB 4,896,168 B、171 骨、
  4 clips×4.00s、.blend 13,570,682 B 含 LICENSE_NOTICE 更新）→
  `bake_sdf.py`（閘通過）→ esbuild bundle62.js → `pack_full.py`。
  256 幀/LGPL-2.1+CC BY 聲明/列印掣保留。
- 驗證：headless 四式全身×2＋髖特寫×2＋頭特寫（20 張，
  `shots62/audit-trunks/after/`，對照 `contact-before-after.png`）
  泳褲/泳帽位置正確、console/page error 無、SDF 2048 載入確認；
  列印 PDF `shots62/audit-trunks/after/print-after.pdf` 含
  LGPL/CC BY/171，無「62 骨」。殘留：真手機效能/外觀、教練核實未做。

## 手臂缺角／泳褲缺角／蛙蝶腳出水＋Gemini 姿態標準 Audit（2027-01-01）

- 成品單檔 `~/workspace/your_files/swim-3d-strokes.html` 5,535,346 bytes，
  md5 `834c39679120f5247138a66922080fd3`；**未部署**，待真機驗證。
  舊版備份 `organic/backup-notch-before/`。agy Neon xhigh 審查
  `scripts/audit-notch/agy-notch-raw.md`，量測
  `scripts/audit-notch/audit_notch.py`（四式×256 幀蒙皮+morph 求值：
  三角形變梯度奇異值、腳 mesh 相對水面 y=0），修前/後
  `audit-before.txt`/`audit-after2.txt`，截圖 `shots-before/`/`shots-after/`
  （含 contact-after.png、手機 229 幀、verify/ 列印 PDF）。
- **根因（agy 搵出 5 個真 bug）**：(1) upperarm/forearm `allow_flip`
  以 rest 種子鎖死 180° 臂滾轉（free229 R 肩扭 +149°、腕 +156°，
  手臂缺角主因）；(2) 背泳源曲線肘 pole 腹側反轉（apex·facing +0.29
  vs 其他式 -0.3..-0.54）；(3) morph 驅動符號反轉（trunk 指向頭，
  glute 全幀釘 1.0、shoulder_corr 手垂低先著、舉過頭熄）；(4)
  `DEF-thigh.001/shin.001` slerp 令大腿中段屈 41.8°、蛙踝抬高
  +18.8cm（腳出水+褲腳摺痕主因）；(5) 仙骨中線權重斷層（x=0 零
  thigh 權重）令蛙189 腰頭 V 缺口。另源曲線蝶打腿幅過大（源趾
  +29cm）＋DEF 骨長放大（大腿 .474/小腿 .504 vs 源 .42/.42）。
- **修法**：allow_flip 全關；背泳肘腹側分量喺 joints62 層翻正
  （apex·facing -0.38）；morph 符號修正＋新增前/後肩、肘、髖摺
  corrective（共 29 morph，amp 6–9mm 按 agy 規格）；.001 段骨
  swing slerp 歸零；DEF-breast 跟鎖骨 45%、DEF-pelvis 跟大腿 15%、
  頸偏航分佈 .004/.005；肩/仙骨權重有界 Laplacian 平滑；泳褲後腰
  +8mm＋仙骨 +4mm＋徑向放寬 1.28（三處公式同步，SDF 閘 99.96%/
  深區誤判 0）；SDF 貼圖 anisotropy 8（保留 mipmaps，agy 指關
  mip 會喺手機縮小閃爍）；retarget 層腳水線軟約束（預測 GLB
  膝/踝/趾骨高，成條腿鏈向下轉、關節角保留，下打深度/時機不變）。
- **腳出水修後（mesh max y，修前→修後）**：蛙 +19.5→-0.5cm（0 幀
  出水，踝 -2.0、趾 -7.0）；蝶 +44.2→+1.4cm（踝 -0.5、趾 -3.0，
  輕觸水面）；自由 +28.0→+3.7cm（踝 +1.2，趾尖破水）；背
  +8.3→+1.1cm（踝 -0.5）。229 幀右肩 collapse 三角 175→34、
  smax_p95 1.93→1.26；腰頭四式 collapse ≤3（蛙189 前髖摺 35，
  修前 82）；頭頂肩 smax_p95 仍 ~2.4（腋下皮膚拉伸，截圖平滑
  無缺角，未做 agy 建議嘅 swing-twist 分拆/鎖骨節律全套）。
- **Gemini 姿態標準逐式 audit（joints62 層修正）**：背滾轉 44°✓、
  11/1 點入水✓、抱水肘內角中位 91–95°✓、膝唔出水✓、打腿幅
  源 28–35cm✓，但面全程浸水（頭 mesh max -1.3..-8.3cm）→ 抬頭
  ramp +5.5cm（耳貼水線）；蛙時機（划手腿唔郁→收手收腿→伸手
  蹬腿→滑行 ~0.75s）✓、大腿軀幹 117–121°✓、翻腳掌 85–90°✓，
  外划 1.76→1.51 倍肩寬、膝距 1.83→1.28 倍肩寬；蝶壓胸波浪✓、
  鎖匙孔✓、頭早過手入水✓，入水寬 2.0→~1.2 倍半肩、移臂高
  +22→+13cm 低空、第二次打腿加深（踝谷 -0.33→-0.41 為最強）；
  自由長軸滾轉 48→44°（標準 30–45°）。
- 重建：`joints62.py` → `blender_full.py -- --build`（GLB
  5,007,580 B、171 骨、29 morph、4 clips×4.00s）→ `bake_sdf.py`
  （閘通過）→ esbuild bundle62.js → `pack_full.py`。256 幀/
  LGPL-2.1+CC BY 聲明/列印掣保留。
- 驗證：headless 229 幀手機+臂/髖特寫、四式髖特寫、蝶10/蛙187
  側面全身、背161/蛙27/蝶236 臂特寫無缺角、腳貼水面下；
  verify62 四式+手機+zoom console/page error 無、171 骨、列印
  PDF 771,034 B 含 LGPL/CC BY。殘留：真手機效能/外觀、教練核實、
  頭頂肩拉伸指標、蝶腳輕觸持續 95 幀（max +1.4cm）。

## 更細膩 fine-v2＋背腿方向 audit＋蛙腳/蝶泳拆分（2027-01-01）

- agy Neon xhigh 設計審查 `scripts/fine-v2/agy-fine-raw.md`；agy Neon
  high 腿部審查 `scripts/leg-audit/agy-leg-raw.md`（用戶追加 agy high
  全程，Gemini 蝶泳五階段＋蛙腳四步標準併入）。
- 細膩層：41 morph（加前臂/斜方/腹斜/膕繩/腋下 corrective/膝
  corrective，激活/關節角驅動）；Nano Banana 濕皮膚微貼圖混入
  albedo 高頻＋normal 強化（色調不變）；濕皮膚水珠凝結＋肌肉充血
  （morph 激活餵 shader uniform）＋各向異性濕光澤；shader 水面
  （波紋/fresnel/日光閃/泳道泡沫領）、瓷磚池底＋T 線、接觸影、
  分段水線浮波（InstancedMesh 三色）、水花泡沫三層粒子
  （900→1500，泡沫擴散＋氣泡搖擺）；agy Rank1 燈光：PCFSoft
  陰影（1024）、曝光 1.0、青色池底反光 fill。
- **背泳大小腿方向 audit（真 bug）**：膝點偏移 y 全程負值
  （平均 -7cm），同俯臥自由式同號——仰臥膝蓋應朝上、屈膝小腿
  向下滯後，舊版等同膝反鉸。修法同肘翻正：膝 apex 沿 facing
  反射（骨長精確保留），修後偏移 +1.7..+10.8cm（平均 +5cm），
  腳趾方向同步轉正（f_n 中位 -3.5cm→+2.1cm）。上打推進、
  下打放鬆。
- **蛙腳細緻拆分（Gemini 四步）**：量測舊版膝距 0.52m＞踝距
  0.44m（次序反）、踝內角最細 103°（勾腳淺）。修後：膝距最大
  0.40m≈肩寬、翻腳踝距 0.64–0.66m（膝窄過踝）、踝內角最細
  83°（目標 78–85°）、大腿軀幹最細 123°（目標 120–135°）；
  頁面新增「蛙腳四步拆分：收・翻・蹬・夾（＋滑行）」卡＋列印，
  含每步週期%／實測數／節奏（外划腿不動、內划收腿、手伸過半
  翻腳、伸直爆發蹬夾、滑行 0.5–1 秒）。
- **蝶泳五階段**：外掃腕距由 1.78 倍肩寬收至約 1.58 倍（目標
  1.5 倍）、低空移臂腕高 +13cm 保留、第二次打腿更大更深
  （修正舊字幕「一次強二次輕」錯誤敘述）；頁面新增五階段＋
  海豚腿拆分卡（髖→膝→踝、屈膝 60–70° 爆發伸膝、上抬腳跟
  近水面、早吸氣頭早回）。背/自由亦有打腿方向對照卡。
- 成品單檔見下（打包後更新）；SDF 閘通過（jammer 99.96%/
  cap 99.79%、深區誤判 0）；256 幀/LGPL-2.1+CC BY/列印掣保留。
  未部署，未真機驗證。
- 開源延伸包 `opensource/swim3d-four-strokes/`（.blend 對應源碼、
  GLB、前端源碼、build scripts、textures、LICENSE LGPL-2.1、
  NOTICE 雙署名＋修改註明、README fork 整合說明），經 bridge
  直推 Hermes 叫其 GitHub fork rene78/Swim3D 再延伸。
