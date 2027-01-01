# Swim3D — 五式游泳 3D 動作教學

[English](README.md) | **繁體中文**

![授權：LGPL-2.1](https://img.shields.io/badge/License-LGPL--2.1-blue.svg)
![底模：CC BY 4.0](https://img.shields.io/badge/Base%20mesh-CC%20BY%204.0-lightgrey.svg)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-black.svg)
![171 DEF 骨](https://img.shields.io/badge/Rig-171%20DEF%20joints-orange.svg)
![256 幀](https://img.shields.io/badge/Animation-256%20frames%20%2F%20stroke-teal.svg)
![雙語](https://img.shields.io/badge/UI-EN%20%2F%20%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-green.svg)

單一檔案、中英雙語（英文／繁體中文書面語）的 3D 游泳技術教學頁面。
五種泳式——**蛙式、背式、蝶式、自由式（二拍／六拍打腿）及水下海豚潛泳**
——每式均為 256 幀連續動作週期，建於完整 Rigify 變形骨架之上，
附逐幀字幕、模型實測關節角度、生物力學校準、世界紀錄表及可列印教學表。
無須伺服器、無須建置：以瀏覽器開啟 `five-strokes.html` 即可（支援 `file://`）。

| 海豚潛泳——深水行進波 | 海豚潛泳——破水銜接 |
|---|---|
| ![海豚潛泳鞭打相位](screenshots/dolphin-whip.png) | ![海豚潛泳破水](screenshots/dolphin-breakout.png) |
| 英文介面 | 手機版（375 px） |
| ![英文介面](screenshots/en-dolphin-iso.png) | ![手機英文版](screenshots/mobile-en.png) |

## 主要功能

- **五式各 256 幀**（1× 每週期 4.00 秒，0.25×–2× 播放、逐幀、
  拖動進度、8 個關鍵相位刻度可點擊跳轉）。
- **水下海豚潛泳（第五泳式）**——雙臂與頭部鎖定流線型、胸至腳尖行進波、
  深度剖面巡航 −0.65 米、破水上升並預備第一划抓水。於前端執行期由
  蝶式行進波與蛙式流線姿勢衍生合成（見「誠實標示」）。
- **中英雙語介面**——右上角 **EN / 中文** 按鈕切換全頁：字幕、拆解、
  課表、生物力學、紀錄表、列印表、ARIA 標籤及頁面標題。中文文案為
  繁體中文書面語。語言選擇以 `localStorage` 及 `?lang=en|zh` 保存。
- **逐幀教學字幕**——每式 32 個子事件與 8 個關鍵相位、呼吸窗、
  手腳位置，以及即時實測關節角度（肩／肘／髖／膝、軀幹俯仰、
  肩／髖滾轉、手指張開／屈曲／掌面、胸廓擴張；海豚潛泳另示髖部深度）。
- **輔助標示**——力線箭頭（海豚潛泳雙手不划水，手部箭頭隱藏）、
  滾轉軸、骨架顯示、錯誤對照半透明影（海豚潛泳：抬頭過早、深度過淺）、
  濕潤皮膚 shader、水面／泡沫／水線浮標粒子。
- **生物力學與校準**——肌群、推進力學、四式比較（速度／效率／能量／
  推進來源）、第五泳式解說、傷患預防。
- **世界紀錄前三名**——長池（50 米池）50 米歷來最快三名泳手，
  男女四式全列，附時間、國家、日期及地點（2027 年 1 月 1 日核實，見下）。
- **可列印教學表**——`window.print()` 列印表含五式相位表、拆解、
  課表、紀錄表及完整 LGPL／CC BY 授權聲明，依當前語言輸出。

## 世界紀錄表（摘要）

長池 50 米、歷來最快三名泳手（每人取最佳成績，並列者一併列出；
第一名即現行世界紀錄）。2027 年 1 月 1 日依據 World Aquatics
世界紀錄名單（經 Olympics.com 彙整）、各項目歷來前 25 名名單
（截至 2026 年 8–9 月）及 Swimming World 2026 年歷來排名交叉核對。
附日期／地點的完整中英對照表見頁面「世界紀錄前三名」區及列印表。

| 項目 | 男子第一名 | 女子第一名 |
|---|---|---|
| 50 米自由式 | 20.88 — 麥克沃伊（澳洲，2026） | 23.19 — 道格拉斯（美國，2026） |
| 50 米背式 | 23.55 — 科列斯尼科夫（俄羅斯，2023） | 26.56 — 柯蒂斯（意大利，2026） |
| 50 米蛙式 | 25.95 — 皮蒂（英國，2017） | 29.16 — 梅盧蒂特（立陶宛，2023） |
| 50 米蝶式 | 22.27 — 戈沃羅夫（烏克蘭，2018） | 24.43 — 舍斯特倫（瑞典，2014） |

## 快速開始

- **直接使用：**開啟 `five-strokes.html`（單一檔案，約 6.4 MB）。
  需支援 `DecompressionStream` 的瀏覽器（Chrome／Safari 16.4+）。
- **網址參數：**`?stroke=breast|back|fly|free|dolphin`、
  `&frame=1..256`、`&paused=1`、`&view=iso|side|front|top`、
  `&kick=2|6`（自由式）、`&lang=en|zh`、`&guides=1&ghost=1`。
- **由源碼建置：**前端源碼在 `src/`
  （`index-full.html`、`app62.js`、`i18n62.js`、`data256.js`）。
  以 esbuild 打包（Three.js 於建置時 vendored，MIT 授權）：
  `npx esbuild src/app62.js --alias:three=./vendor/three.module.js --bundle --format=iife --minify --outfile=bundle62.js`，
  再以 `scripts/pack_full.py` 打包單一檔案（內嵌 GLB、SDF 服裝紋理
  及資訊圖）。Headless 驗證：`scripts/verify-five-strokes.mjs`
  （playwright-core + Chromium）。

## 專案結構

```
five-strokes.html        單一檔案教學頁（開啟此檔）
src/                     前端源碼（HTML 外殼、主程式、i18n、256 幀數據）
3D_Assets/               修改版 Blender 源檔 + 匯出 GLB（LGPL 對應源碼）
textures/                皮膚／服裝 SDF 紋理
scripts/                 建置流程（Blender、打包、headless 驗證）
screenshots/             本 README 使用的介面截圖
docs/DEVLOG.md           開發紀錄（四式時期，歸檔）
LICENSE                  LGPL-2.1 全文（上游原檔，未修改）
NOTICE.md                歸屬與修改聲明
```

## 誠實標示

- 海豚潛泳 clip 於**執行期衍生合成**：由蝶式行進波與蛙式流線姿勢
  經振幅包絡、深度／俯仰剖面及破水手部預備組合而成，並非獨立
  動作捕捉；字幕已標示其角度／深度為衍生骨架實測值。播放 1×＝
  1.0 Hz 教學分解節奏；2×＝2.0 Hz，進入菁英 2.0–2.5 Hz 區間。
- 泳式數據為依已發表生物力學範圍校準的設計曲線，並非運動員
  動作捕捉。競賽用途前請由合資格教練核實技術要點。
- 安全：切勿獨自練習長時間水下閉氣（淺水昏厥風險）。本頁為
  教學材料，並非醫療建議。

## 授權與歸屬

- **Swim3D**（René／rene78）— https://github.com/rene78/Swim3D —
  GNU Lesser General Public License v2.1（**LGPL-2.1**），全文見
  [`LICENSE`](LICENSE)。本專案為修改版；修改內容（2026 年 12 月 31 日
  至 2027 年 1 月 1 日）列於 [`NOTICE.md`](NOTICE.md) 及頁面頁尾／
  列印表。對應源碼（修改版 `.blend`＋前端源碼）隨本包提供。
- **底模**「Free Base Mesh」（angelaxiotis，https://skfb.ly/YZ9Z）—
  Creative Commons Attribution 4.0（**CC BY 4.0**）。
- 前端使用 Three.js（MIT），於建置時 vendored。
- 在 LGPL-2.1 第 15–16 條容許範圍內，不提供任何保證。

## 引用

```bibtex
@software{swim3d_five_stroke_coach,
  title  = {Swim3D Five-Stroke 3D Swimming Coach},
  year   = {2027},
  url    = {https://github.com/forumdata-collab/Swim3D},
  note   = {Modified from Swim3D by rene78 (LGPL-2.1); base mesh by
            angelaxiotis (CC BY 4.0)}
}
```

歡迎貢獻：附來源的技術要點修正、新增語言（於 `src/i18n62.js`
加入 locale）、無障礙改善。
