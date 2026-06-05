# TOEIC 90 Days Challenge

Serverless TOEIC 刷題 Web App（Vite + React + Firebase + Gemini），支援跨裝置同步、限時模擬考、錯題本、SRS 單字複習、PWA 離線與每日提醒。

- Live demo: [syzbz.github.io/toeic-90days-challenge](https://syzbz.github.io/toeic-90days-challenge/)
- Contributor-first entry: `Basic Mode` lets new contributors run the reading flow without Firebase credentials.

## Open Source Friendly Setup
- `Basic Mode`：不需要 Firebase，也能直接進 app，用本地題庫練閱讀題，並把書籤、SRS、進度和設定存到 localStorage。
- `Cloud Mode`：接上 Firebase 後可啟用帳號登入、跨裝置同步、雲端資料儲存。
- `AI-Enhanced Mode`：再補 Gemini / TTS / Vertex key，可使用進階出題、解析與多媒體流程。

這個分層是刻意設計的：第一次來的 contributor 不需要先申請一整套雲端資源，也能跑起來、看懂、修東西。

## Why This Project Is Contributor-Friendly
- 不需要先申請 Firebase 或 AI 金鑰，就能在 `Basic Mode` 驗證核心閱讀題流程。
- 本地模式與雲端模式共用同一套畫面與大部分服務邏輯，降低 contributor 理解成本。
- 已提供 `CONTRIBUTING.md`、`CODE_OF_CONDUCT.md`、issue templates、PR template，讓維護與協作流程更明確。
- GitHub Pages demo 可直接驗證公開行為，不需要先在本地還原完整雲端環境。

## Tech Stack
- Frontend: Vite + React + React Router
- Auth/DB: Firebase Authentication + Firestore
- AI: `@google/generative-ai`
  - 出題：`gemini-2.5-flash`
  - 解析：`gemini-3-flash`
  - 備援：`gemini-2.5-flash`
- Deploy: GitHub Pages（GitHub Actions）
- PWA: `manifest.webmanifest` + `public/sw.js`

## Core Features
- Adaptive Difficulty Engine：目標分數 `470/730/860` 對應 `green/blue/gold`
- 模擬考：Part 5 / Part 6 / Part 7 / 綜合模式
- 聽力模擬考：Part 1 / Part 2 / Part 3 / Part 4（併入 `/practice`）
- 題數與時間 preset：`10 題 / 5 分鐘`、`20 題 / 10 分鐘`
- 聽力 Part 3/4 preset：`9 題 / 5 分鐘`、`18 題 / 10 分鐘`（3 題一組）
- 倒數計時與自動交卷
- 交卷後批次解析：題目中譯、選項中譯、正解理由、陷阱解析
- Hybrid Pool 調度採 `part + targetLevel` 雙條件過濾，避免難度混池
- 歷史考卷回顧（可回看當次完整題目與詳解）
- 歷史考卷可刪除（適合移除測試紀錄）
- 單字庫（搜尋、TSL/NGSL 篩選、收藏）
- 每日單字（依設定頁的備考日期，自動分配 Day1..DayN）
- 每日單字與單字庫共用同款卡片（收藏、發音、熟練 +1 行為一致）
- 錯題本（獨立頁）
- SRS 單字複習（熟練定義：答對 >= 3 次）
- 單字小遊戲支援 10 題 / 20 題回合制，回合完成自動結束（不會無限循環）
- 進度頁（Day X/90、連續天數、SRS 已熟練）
- 每日提醒（Web Notifications）
- PWA 離線可用
- Sidebar 可折疊（桌面）
- 聽力多模態前端流程：Gemini -> TTS/Imagen REST -> Firebase Storage 直傳 -> question_pool
- Part 3/4 使用 SSML 多口音單次合成（單一對話音檔）
- Global Audio Manager（切題/切頁自動停止、釋放音訊資源）

## Local Setup
1. 安裝依賴
```bash
npm install
```

2. 建立 `.env`（可從 `.env.example` 複製）
```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_GEMINI_API_KEY=
VITE_TTS_API_KEY=
VITE_VERTEX_AI_KEY=
```

3-key 策略對應：
- `VITE_GEMINI_API_KEY`：Gemini 出題/解析
- `VITE_TTS_API_KEY`：Cloud Text-to-Speech 合成
- `VITE_VERTEX_AI_KEY`：Imagen 生圖（Part 1）

如果暫時沒有填 Firebase / AI keys，仍可直接使用 `Basic Mode`。

3. 啟動開發
```bash
npm run dev
```

4. 建置
```bash
npm run build
npm run preview
```

5. 測試
```bash
npm test
```

## Routes
- `/dashboard`：主儀表板
- `/progress`：Day X/90、streak、SRS mastered
- `/vocabulary`：單字庫 + 收藏
- `/daily-vocab`：每日單字（依備考日程）
- `/review`：單字 SRS 複習
- `/vocab-game`：單字小遊戲
- `/practice`：限時模擬考 + 詳解 + 歷史回顧
- `/grammar`：語法單元 + 小測
- `/mistakes`：錯題本
- `/settings`：Gemini key、模型、目標分數、備考日程、提醒、預設

## Firestore Schema (User Scoped)
- `users/{uid}`
  - `email`
  - `geminiApiKey`
  - `settings.level`（legacy 相容）
  - `settings.targetScore`（`470|730|860`）
  - `settings.targetLevel`（`green|blue|gold`）
  - `settings.part`
  - `settings.examPreset`
  - `settings.vocabPlan.startDate`
  - `settings.vocabPlan.examDate`
  - `settings.reminder.enabled`
  - `settings.reminder.time`
  - `settings.ai.questionModel`
  - `settings.ai.analysisModel`
  - `settings.ai.analysisFallbackModel`
- `users/{uid}/question_pool/{poolDocId}`
  - `part`, `kind`, `hashId`, `size`, `level`
  - `payload`（Part 3/4/6/7 以 passage group 整組保存）
  - 聽力欄位：`audioUrl`, `imageUrl`, `transcript`, `scriptSsml`
- `users/{uid}/examAttempts/{attemptId}`：完整考卷快照與解析
- `users/{uid}/history/{historyId}`：摘要紀錄
- `users/{uid}/mistakes/{mistakeId}`：錯題
- `users/{uid}/bookmarks/{wordId}`：收藏單字
- `users/{uid}/srs/{wordId}`：SRS 狀態
- `users/{uid}/stats/summary`：統計（含 `masteredWords`, `dayX`）

## Notes
- Part 7 本地題庫目前為 0 題，系統會自動用 Gemini 補題（混合來源策略）。
- 若遇到 429/503，會啟動 Exponential Backoff + Jitter，並顯示重試提示。
- 背景擴充題庫按鈕含鎖定機制，避免連點造成 API 爆量。
- 舊 pool 缺 `level` 會在讀取時做 silent lazy migration，不阻塞頁面。
- Stitch API Key 僅用於本機 MCP 工具鏈，不進前端程式碼、不寫入 Firestore。
- `service worker` 目前採 network-first 策略，降低 GitHub Pages 舊版快取殘留問題。
- Spark 方案下無 Cloud Functions；本專案聽力多模態生成完全在前端執行。
- 請在 GitHub Repository Secrets/Variables 同步設定三把 key（`VITE_GEMINI_API_KEY`、`VITE_TTS_API_KEY`、`VITE_VERTEX_AI_KEY`），避免 Pages 版本缺 key。
- 請同步部署 `storage.rules`（`users/{uid}/audio/*`、`users/{uid}/images/*` 僅 owner 可讀寫）。

## Contributing
- 開始前先看 [CONTRIBUTING.md](./CONTRIBUTING.md)
- 建議每個 PR 都回答：這個改動在 `Basic Mode` 是否仍然可用？
- 如果功能依賴 Firebase 或雲端金鑰，請在 PR 說明裡寫清楚 fallback 行為

## License
[MIT](./LICENSE)

