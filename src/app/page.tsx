"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HackerCountdown from "@/components/HackerCountdown";
import VideoPlayer from "@/components/VideoPlayer";
import InteractiveCake from "@/components/InteractiveCake";
import GreetingCard from "@/components/GreetingCard";
import { useKeyboardEasterEgg } from "@/hooks/useKeyboardEasterEgg";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";

// Constants
const TARGET_DATE = new Date("2026-02-12T00:00:00");
const VIDEO_URL =
  "https://res.cloudinary.com/dpasjinez/video/upload/v1770816502/cmsn_hvlvi4.mp4";
const BIRTHDAY_MESSAGE =
  "Happy Birthday, Điệp Linh! 💕\n\nNếu mấy năm trước ngày hôm nay là một ngày bình thường đối với anh hoi, tuy nhiên kể từ năm nayy cho đến năm nào đó :vv hôm nay trở thành ngày đặc biệt với anhh. Còn với bee hì đây là lần thứ 21 bee đón nhận ngày sinh nhật này. Anh chúc cobee ngày sinh nhật thật vui vẻ bên cạnh người thân và gia đình, bạn bè. Chúc bee giữ vững niềm đam mê của mình, tập trung phát triển bản thân nhiều hơn nữa, để ý tới sức khoẻ của mình nhìu hơn. Có như z thì mới sống vui vẻ đồ chớ, z thì anh mới có người kêu anh dậy sớm haha. Thui thì lần sinh nhật này anhh không ở gần bee được, nên chỉ làm được thế này thôi. Anh mong bé mở lòng đón nhận giúp anhh nha, anh hy vọng sẽ có ngày anhh đón sinh nhật cùng với bee. Lần nữa chúc em tuổi mới đạt được những gì mà em đã đặt raa như vision board em đã làm nha. 🌙✨";

// Background Music URLs - Thay đổi URLs này thành link nhạc của bạn
const PHASE1_MUSIC_URL =
  "https://res.cloudinary.com/dpasjinez/video/upload/v1770826082/V%C6%B0%E1%BB%9Dn_m%C3%A2y_v%E1%BB%ABa_hay_%C3%82n_ng%E1%BB%9D_ft._MYLINA_%E1%BB%90p_phi_x%E1%BB%93_Em_Vy_yxnc5c.mp3"; // Nhạc cho phase hacker
const PHASE2_MUSIC_URL =
  "https://res.cloudinary.com/dpasjinez/video/upload/v1770822730/SaveTik.io_7182170238174137606_ott2zy.mp3"; // Nhạc cho phase cake và card

export type Phase = "hacker" | "video" | "cake" | "card";

export default function HomePage() {
  const [currentPhase, setCurrentPhase] = useState<Phase>("hacker");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [canProceed, setCanProceed] = useState(false);
  const [showDebugPanel, setShowDebugPanel] = useState(false);

  useKeyboardEasterEgg();

  // Background Music - Tự động phát nhạc nền theo phase
  useBackgroundMusic(currentPhase, {
    phase1Url: PHASE1_MUSIC_URL,
    phase2Url: PHASE2_MUSIC_URL,
    volume: 0.3, // Âm lượng từ 0 đến 1
    fadeInDuration: 2000, // 2 giây fade in
    fadeOutDuration: 1000, // 1 giây fade out
  });

  // Check if we should skip hacker phase based on date or debug
  useEffect(() => {
    const now = new Date();
    const urlParams = new URLSearchParams(window.location.search);
    const debugMode = urlParams.get("debug") === "true";
    const skipTo = urlParams.get("phase"); // video, cake, card

    if (now >= TARGET_DATE || debugMode) {
      setCanProceed(true);
    }

    // Skip directly to specific phase for debugging
    if (skipTo) {
      switch (skipTo) {
        case "video":
          setCurrentPhase("video");
          break;
        case "cake":
          setCurrentPhase("cake");
          break;
        case "card":
          setCurrentPhase("card");
          break;
      }
    }
  }, []);

  // Debug panel toggle (Ctrl + D)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "d") {
        e.preventDefault();
        setShowDebugPanel((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handlePhaseTransition = (nextPhase: Phase) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentPhase(nextPhase);
      setIsTransitioning(false);
    }, 1000);
  };

  const handleHackerComplete = () => {
    handlePhaseTransition("video");
  };

  const handleVideoComplete = () => {
    handlePhaseTransition("cake");
  };

  const handleCakeComplete = () => {
    handlePhaseTransition("card");
  };

  const handleBack = () => {
    if (currentPhase === "video") {
      handlePhaseTransition("hacker");
    } else if (currentPhase === "cake") {
      handlePhaseTransition("video");
    } else if (currentPhase === "card") {
      handlePhaseTransition("cake");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 overflow-hidden relative">
      <AnimatePresence mode="wait">
        {isTransitioning && (
          <motion.div
            key="glitch"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black flex items-center justify-center"
          >
            <div className="text-white text-4xl font-mono animate-pulse">
              Loading...
            </div>
          </motion.div>
        )}

        {currentPhase === "hacker" && !isTransitioning && (
          <motion.div
            key="hacker"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
          >
            <HackerCountdown
              targetDate={TARGET_DATE}
              canProceed={canProceed}
              onComplete={handleHackerComplete}
            />
          </motion.div>
        )}

        {currentPhase === "video" && !isTransitioning && (
          <motion.div
            key="video"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
          >
            <VideoPlayer
              videoUrl={VIDEO_URL}
              onComplete={handleVideoComplete}
              onBack={handleBack}
            />
          </motion.div>
        )}

        {currentPhase === "cake" && !isTransitioning && (
          <motion.div
            key="cake"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
          >
            <InteractiveCake
              onComplete={handleCakeComplete}
              onBack={handleBack}
            />
          </motion.div>
        )}

        {currentPhase === "card" && !isTransitioning && (
          <motion.div
            key="card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
          >
            <GreetingCard message={BIRTHDAY_MESSAGE} onBack={handleBack} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Debug Panel - Ctrl+D to toggle */}
      {showDebugPanel && (
        <div className="fixed top-4 right-4 z-50 bg-black/90 text-white p-4 rounded-lg border border-[#ffb3d9] font-mono text-sm">
          <div className="mb-2 text-[#ffb3d9] font-bold">🛠️ DEBUG PANEL</div>
          <div className="mb-2">
            Current: <span className="text-yellow-400">{currentPhase}</span>
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setCurrentPhase("hacker")}
              className="px-3 py-1 bg-[#ffb3d9] text-black rounded hover:bg-white transition-colors"
            >
              → Countdown
            </button>
            <button
              onClick={() => setCurrentPhase("video")}
              className="px-3 py-1 bg-[#ffb3d9] text-black rounded hover:bg-white transition-colors"
            >
              → Video
            </button>
            <button
              onClick={() => setCurrentPhase("cake")}
              className="px-3 py-1 bg-[#ffb3d9] text-black rounded hover:bg-white transition-colors"
            >
              → Cake
            </button>
            <button
              onClick={() => setCurrentPhase("card")}
              className="px-3 py-1 bg-[#ffb3d9] text-black rounded hover:bg-white transition-colors"
            >
              → Card
            </button>
            <div className="mt-2 text-xs text-gray-400">Ctrl+D to hide</div>
          </div>
        </div>
      )}
    </div>
  );
}
