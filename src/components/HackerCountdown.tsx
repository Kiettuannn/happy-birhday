"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ParticleHeart from "./ParticleHeart";
import MatrixBackground from "./MatrixBackground";

interface HackerCountdownProps {
  targetDate: Date;
  canProceed: boolean;
  onComplete: () => void;
}

export default function HackerCountdown({
  targetDate,
  canProceed,
  onComplete,
}: HackerCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [showGlitch, setShowGlitch] = useState(false);
  const [showParticleHeart, setShowParticleHeart] = useState(false);
  const [countdownComplete, setCountdownComplete] = useState(false);

  // Target: 0h ngày 12/02/2026 (February 12, 2026 00:00:00)
  const birthdayTime = new Date("2026-02-12T00:00:00").getTime();
  // const birthdayTime = new Date("2026-02-11T22:55:00").getTime();

  // Auto transition when time comes
  useEffect(() => {
    if (countdownComplete) {
      const autoTimer = setTimeout(() => {
        setShowParticleHeart(true);
      }, 3000); // Auto transition after 3 seconds

      return () => clearTimeout(autoTimer);
    }
  }, [countdownComplete]);

  // Countdown logic đến 0h 12/02
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = birthdayTime - now;

      if (distance < 0) {
        setTimeLeft("🎂 HAPPY BIRTHDAY! 🎉");
        setCountdownComplete(true);
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeLeft(
          `${days}d ${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
        );
      } else {
        setTimeLeft(
          `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [birthdayTime]);

  // Handle proceed
  const handleProceed = () => {
    setShowGlitch(true);
    setTimeout(() => {
      setShowParticleHeart(true);
    }, 2000);
  };

  return (
    <div className="relative w-full h-screen bg-[#1a1a1a] overflow-hidden">
      {/* Matrix background only when not showing particle heart */}
      {!showParticleHeart && <MatrixBackground opacity={0.08} />}

      {showParticleHeart ? (
        <ParticleHeart onComplete={onComplete} />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center text-[#ffb3d9] font-mono"
          >
            <div className="text-3xl md:text-4xl mb-12">
              Đợi chút chíu nha bee, đừng bấm skip nha, tới giờ là tự qua hàa
            </div>

            <div className="text-6xl md:text-8xl font-bold mb-12 tracking-wider">
              {timeLeft}
            </div>

            <div className="text-xl md:text-2xl mb-8">
              {countdownComplete
                ? "🎂 Chúc mừng sinh nhật bee Linh! 🎉"
                : "Chờ đến giờ..."}
            </div>

            {countdownComplete && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleProceed}
                className="px-8 py-4 text-2xl font-bold border-2 border-[#ffb3d9] text-[#ffb3d9] bg-transparent hover:bg-[#ffb3d9] hover:text-black transition-all duration-300"
              >
                🎉
              </motion.button>
            )}
          </motion.div>

          {/* Skip button - appears during countdown */}
          {!countdownComplete && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              onClick={handleProceed}
              className="absolute bottom-8 right-8 px-6 py-3 text-sm font-mono border border-[#ffb3d9]/50 text-[#ffb3d9]/70 bg-transparent hover:bg-[#ffb3d9]/10 hover:text-[#ffb3d9] hover:border-[#ffb3d9] transition-all duration-300 backdrop-blur-sm"
            >
              SKIP →
            </motion.button>
          )}
        </div>
      )}

      {showGlitch && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 z-20"
        >
          <div className="glitch-overlay">
            <div className="glitch-line"></div>
            <div className="glitch-line"></div>
            <div className="glitch-line"></div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
