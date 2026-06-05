import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import PracticeReadingPanel from "./PracticeReadingPanel";
import PracticeListeningPanel from "./PracticeListeningPanel";
import { audioManager } from "../lib/audioManager";
import { Banner } from "../ui/Banner";

export default function PracticePage() {
  const { isGuest } = useAuth();
  const [tab, setTab] = useState("reading");

  function switchTab(next) {
    if (next === "listening" && isGuest) return;
    audioManager.stopAll();
    setTab(next);
  }

  return (
    <div className="stack-lg">
      <div className="row wrap">
        <button
          type="button"
          className={`choice-chip ${tab === "reading" ? "active" : ""}`}
          onClick={() => switchTab("reading")}
        >
          閱讀題 (Part 5~7)
        </button>
        <button
          type="button"
          className={`choice-chip ${tab === "listening" ? "active" : ""}`}
          onClick={() => switchTab("listening")}
          disabled={isGuest}
        >
          聽力題 (Part 1~4)
        </button>
      </div>

      {isGuest && (
        <Banner tone="info">
          Basic Mode 目前先開放閱讀題練習與本地記錄。聽力模式需要雲端題庫與媒體上傳流程，建議登入並完成 Firebase / API 設定後使用。
        </Banner>
      )}

      {tab === "reading" ? <PracticeReadingPanel /> : <PracticeListeningPanel />}
    </div>
  );
}
