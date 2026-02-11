"use client";

import { useEffect, useRef, useState } from "react";
import type { Phase } from "@/app/page";

interface UseBackgroundMusicOptions {
  phase1Url: string; // URL cho nhạc phase 1 (hacker)
  phase2Url: string; // URL cho nhạc phase 2 (cake + card)
  volume?: number; // Volume từ 0 đến 1
  fadeInDuration?: number; // Thời gian fade in (ms)
  fadeOutDuration?: number; // Thời gian fade out (ms)
}

export function useBackgroundMusic(
  currentPhase: Phase,
  options: UseBackgroundMusicOptions
) {
  const {
    phase1Url,
    phase2Url,
    volume = 0.3,
    fadeInDuration = 2000,
    fadeOutDuration = 1000,
  } = options;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [currentTrack, setCurrentTrack] = useState<"phase1" | "phase2" | null>(
    null
  );
  const [isReady, setIsReady] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);

  // Wait for user interaction before allowing audio playback
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleInteraction = () => {
      setUserInteracted(true);
      // Remove listeners after first interaction
      document.removeEventListener("click", handleInteraction);
      document.removeEventListener("keydown", handleInteraction);
      document.removeEventListener("touchstart", handleInteraction);
    };

    document.addEventListener("click", handleInteraction);
    document.addEventListener("keydown", handleInteraction);
    document.addEventListener("touchstart", handleInteraction);

    return () => {
      document.removeEventListener("click", handleInteraction);
      document.removeEventListener("keydown", handleInteraction);
      document.removeEventListener("touchstart", handleInteraction);
    };
  }, []);

  // Initialize audio element
  useEffect(() => {
    if (typeof window !== "undefined") {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.volume = 0; // Start at 0 for fade in
      setIsReady(true);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
    };
  }, []);

  // Fade in function
  const fadeIn = (targetVolume: number, duration: number) => {
    if (!audioRef.current) return;

    const steps = 50;
    const stepDuration = duration / steps;
    const volumeStep = targetVolume / steps;
    let currentStep = 0;

    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }

    fadeIntervalRef.current = setInterval(() => {
      if (!audioRef.current) {
        if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
        return;
      }

      currentStep++;
      audioRef.current.volume = Math.min(volumeStep * currentStep, targetVolume);

      if (currentStep >= steps) {
        if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
      }
    }, stepDuration);
  };

  // Fade out function
  const fadeOut = (duration: number, callback?: () => void) => {
    if (!audioRef.current) return;

    const steps = 50;
    const stepDuration = duration / steps;
    const currentVolume = audioRef.current.volume;
    const volumeStep = currentVolume / steps;
    let currentStep = 0;

    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }

    fadeIntervalRef.current = setInterval(() => {
      if (!audioRef.current) {
        if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
        return;
      }

      currentStep++;
      audioRef.current.volume = Math.max(currentVolume - volumeStep * currentStep, 0);

      if (currentStep >= steps) {
        if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
        if (audioRef.current) {
          audioRef.current.pause();
        }
        if (callback) callback();
      }
    }, stepDuration);
  };

  // Change track
  const changeTrack = (url: string) => {
    if (!audioRef.current || !userInteracted) return;

    audioRef.current.src = url;
    audioRef.current.volume = 0;
    audioRef.current
      .play()
      .then(() => {
        fadeIn(volume, fadeInDuration);
      })
      .catch((error) => {
        console.error("Error playing audio:", error);
      });
  };

  // Handle phase changes
  useEffect(() => {
    if (!isReady || !audioRef.current || !userInteracted) return;

    // Phase 1: hacker - play track 1
    if (currentPhase === "hacker") {
      if (currentTrack !== "phase1") {
        if (currentTrack) {
          fadeOut(fadeOutDuration, () => {
            changeTrack(phase1Url);
            setCurrentTrack("phase1");
          });
        } else {
          changeTrack(phase1Url);
          setCurrentTrack("phase1");
        }
      }
    }
    // Phase video: pause music
    else if (currentPhase === "video") {
      if (audioRef.current && !audioRef.current.paused) {
        fadeOut(fadeOutDuration);
      }
    }
    // Phase 2: cake or card - play track 2
    else if (currentPhase === "cake" || currentPhase === "card") {
      if (currentTrack !== "phase2") {
        if (currentTrack) {
          fadeOut(fadeOutDuration, () => {
            changeTrack(phase2Url);
            setCurrentTrack("phase2");
          });
        } else {
          changeTrack(phase2Url);
          setCurrentTrack("phase2");
        }
      }
    }
  }, [
    currentPhase,
    isReady,
    currentTrack,
    phase1Url,
    phase2Url,
    volume,
    fadeInDuration,
    fadeOutDuration,
    userInteracted,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
    };
  }, []);

  return {
    isPlaying: audioRef.current ? !audioRef.current.paused : false,
    currentTrack,
    userInteracted,
  };
}
