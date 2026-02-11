"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Cake from "./Cake";
import "../styles/cake.css";

interface InteractiveCakeProps {
  onComplete: () => void;
  onBack?: () => void;
}

export default function InteractiveCake({
  onComplete,
  onBack,
}: InteractiveCakeProps) {
  const [age, setAge] = useState(21); // 21 candles for birthday
  const [elementPositions, setElementPositions] = useState<
    Array<{ x: number; y: number }>
  >([]);
  const [blowDetected, setBlowDetected] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [audioInitialized, setAudioInitialized] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Manual blow handler for backup
  const handleManualBlow = () => {
    setBlowDetected(true);
    setShowConfetti(true);

    // Trigger completion after animation
    setTimeout(() => {
      onComplete();
    }, 3000);
  };

  // Generate random positions for candles based on age
  useEffect(() => {
    const newPositions = Array.from(
      { length: age - elementPositions.length },
      () => ({
        x: Math.random() * 230 + 10,
        y: Math.random() * 20,
      }),
    );

    setElementPositions((prevPositions) => [...prevPositions, ...newPositions]);
  }, [age, elementPositions.length]);

  // Initialize microphone and detect blow
  useEffect(() => {
    if (blowDetected || !permissionGranted) return; // Only initialize when permission granted

    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let microphone: MediaStreamAudioSourceNode | null = null;
    let animationFrameId: number;
    let isBlown = false;

    const handleBlow = () => {
      isBlown = true;
      setBlowDetected(true);
      setShowConfetti(true);

      // Stop audio context
      if (audioContext?.state === "running") {
        audioContext.suspend();
      }

      // Trigger completion after animation
      setTimeout(() => {
        onComplete();
      }, 3000);
    };

    const initializeMicrophone = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

        audioContext = new (
          window.AudioContext || (window as any).webkitAudioContext
        )();
        analyser = audioContext.createAnalyser();
        microphone = audioContext.createMediaStreamSource(stream);

        microphone.connect(analyser);

        analyser.fftSize = 256;
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        setAudioInitialized(true);

        console.log("🎤 Microphone initialized successfully!");

        const detectBlow = () => {
          if (!analyser || isBlown) return;

          analyser.getByteFrequencyData(dataArray);

          const average =
            dataArray.reduce((acc, val) => acc + val, 0) / bufferLength;

          // Log audio level for debugging
          if (average > 20) {
            console.log("Audio level:", average);
          }

          // Threshold for blow detection - increase for less sensitivity
          if (average > 80 && !isBlown) {
            console.log("🎉 BLOW DETECTED! Average:", average);
            handleBlow();
            return;
          }

          animationFrameId = requestAnimationFrame(detectBlow);
        };

        detectBlow();
      } catch (error) {
        console.error("Error accessing microphone:", error);
        setAudioInitialized(false);
        setPermissionDenied(true);
      }
    };

    initializeMicrophone();

    // Cleanup
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      if (audioContext) {
        audioContext.close();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permissionGranted]); // Run when permission is granted

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ffd1dc] to-[#fff0f5] flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Back button */}
      {onBack && (
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          onClick={onBack}
          className="fixed top-8 left-8 z-20 flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm text-gray-800 rounded-full font-semibold hover:bg-white hover:shadow-lg transition-all duration-300 group"
        >
          <svg
            className="w-5 h-5 transition-transform group-hover:-translate-x-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </motion.button>
      )}

      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none z-50">
            {[...Array(50)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  backgroundColor: ["#ff69b4", "#ffd1dc", "#ffb7b2", "#fff0f5"][
                    Math.floor(Math.random() * 4)
                  ],
                  left: Math.random() * 100 + "%",
                  top: "-10px",
                }}
                initial={{ y: -10, opacity: 1 }}
                animate={{
                  y: window.innerHeight + 50,
                  x: [0, Math.random() * 200 - 100],
                  rotate: 360,
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  ease: "linear",
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <motion.h1
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl md:text-6xl font-bold text-center text-gray-800 mb-6 mt-4"
      >
        {blowDetected
          ? "🎉 Happy Birthday! 🎉"
          : "Cobee nhắm mắt lại và ước đi nee! 🎂"}
      </motion.h1>

      {!blowDetected && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xl text-center text-gray-700 mb-6 max-w-2xl"
        >
          {permissionGranted
            ? "Thổi vào micro để điều ước của bee trở thành hiện thực nháa"
            : "Nhấn nút này để bật mic nha bee 🎤"}
        </motion.p>
      )}

      {blowDetected && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xl text-center text-gray-700 mb-8"
        >
          Điều ước của bee sẽ trở thành hiện thực!✨
        </motion.p>
      )}

      {/* Microphone Permission Button */}
      {!permissionGranted && !permissionDenied && !blowDetected && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onClick={() => {
            setPermissionGranted(true);
          }}
          className="px-8 py-4 mb-12 bg-[#ffb7b2] text-white text-lg font-semibold rounded-full hover:bg-[#ff9999] transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          🎤 Enable Microphone
        </motion.button>
      )}

      {permissionDenied && !blowDetected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-gray-600 mb-8"
        >
          <p>
            Microphone access denied. Please enable it in your browser settings.
          </p>
        </motion.div>
      )}

      {/* Cake Component */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: "backOut" }}
        className="mt-8"
      >
        <Cake elementPositions={elementPositions} blowDetected={blowDetected} />
      </motion.div>

      {/* Manual Blow Button - Backup option */}
      {(permissionGranted || permissionDenied) && !blowDetected && (
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.5 }}
          onClick={handleManualBlow}
          className="fixed bottom-8 right-8 z-20 px-6 py-3 bg-gradient-to-r from-[#ff9999] to-[#ffb7b2] text-white text-base font-semibold rounded-full hover:from-[#ff7777] hover:to-[#ff9999] transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2"
        >
          💨 Thổi nến (Nút này chỉ dùng khi mic bee gặp trục trặc hoi nha)
        </motion.button>
      )}
    </div>
  );
}
