"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface GreetingCardProps {
  message: string;
  onBack?: () => void;
}

export default function GreetingCard({ message, onBack }: GreetingCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleCardClick = () => {
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ffd1dc] to-[#fff0f5] flex items-center justify-center p-8 relative overflow-hidden">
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

      {/* Floating elements background */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-20"
            initial={{ opacity: 0.2, scale: 0 }}
            animate={{
              opacity: [0.2, 0.5, 0.2],
              scale: [0.5, 1, 0.5],
              rotate: 360,
            }}
            transition={{
              duration: 8 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.3,
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          >
            {
              ["💖", "💕", "🌹", "✨", "💝", "🎀"][
                Math.floor(Math.random() * 6)
              ]
            }
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="relative perspective-1000"
      >
        {!isOpen && (
          <motion.p
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="text-2xl text-center text-gray-700 mb-8 font-medium"
          >
            Bấm vào để xem lời chúc nee bee 💝
          </motion.p>
        )}

        {/* 3D Card Container */}
        <div
          className="w-[700px] max-w-[90vw] min-h-[500px] h-auto cursor-pointer preserve-3d transition-transform duration-1000"
          style={{
            transformStyle: "preserve-3d",
            transform: isOpen ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
          onClick={handleCardClick}
        >
          {/* Front of Card */}
          <motion.div
            className="absolute inset-0 w-full h-full rounded-2xl shadow-2xl backface-hidden"
            style={{
              backfaceVisibility: "hidden",
              background:
                "linear-gradient(135deg, #ffb7b2 0%, #ffd1dc 50%, #fff0f5 100%)",
            }}
            whileHover={!isOpen ? { scale: 1.05, rotateY: 5 } : {}}
          >
            <div className="p-8 h-full flex flex-col items-center justify-center text-center">
              <div className="text-6xl mb-4">🎂</div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                Happy Birthday
              </h2>
              <p className="text-lg text-gray-600 font-medium">12-02-2026</p>

              <div className="absolute bottom-4 right-4 text-pink-500">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>
            </div>
          </motion.div>

          {/* Back of Card */}
          <motion.div
            className="absolute inset-0 w-full h-full rounded-2xl shadow-2xl"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background:
                "linear-gradient(135deg, #fff0f5 0%, #ffd1dc 50%, #ffb7b2 100%)",
            }}
          >
            <div className="p-8 h-full flex flex-col justify-between">
              {/* Left side decoration */}
              <div className="flex h-full gap-6">
                <div className="w-24 flex-shrink-0 flex flex-col items-center justify-center border-r-2 border-pink-200 pr-6">
                  <div className="text-4xl mb-2">💝</div>
                  <div className="text-3xl mb-2">🌹</div>
                  <div className="text-4xl mb-2">💕</div>
                  <div className="text-3xl">✨</div>
                </div>

                {/* Right side message */}
                <div className="flex-1 flex items-start py-4 overflow-y-auto max-h-[450px]">
                  <div className="text-gray-800 w-full">
                    <div className="space-y-2.5 text-[17px] leading-relaxed">
                      {message.split("\n").map((line, index) => (
                        <motion.p
                          key={index}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 1.5 + index * 0.1 }}
                          className={
                            line.includes("Happy Birthday")
                              ? "font-bold text-2xl text-pink-600 mb-2"
                              : ""
                          }
                        >
                          {line}
                        </motion.p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom signature */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 3 }}
                className="text-right text-gray-600 italic text-base border-t-2 border-pink-200 pt-3 mt-4"
              ></motion.div>
            </div>
          </motion.div>
        </div>

        {/* Sparkle effect when opened */}
        {isOpen && (
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-2xl"
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0],
                  x: [0, Math.random() * 200 - 100],
                  y: [0, Math.random() * 200 - 100],
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.1,
                  repeat: Infinity,
                  repeatDelay: 3,
                }}
                style={{
                  left: "50%",
                  top: "50%",
                }}
              >
                ✨
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }

        .preserve-3d {
          transform-style: preserve-3d;
        }

        .backface-hidden {
          backface-visibility: hidden;
        }
      `}</style>
    </div>
  );
}
