'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface UseBlowDetectionProps {
  threshold?: number; // For frequency data, use 80-120 (default: 100)
  onBlow: () => void;
}

export function useBlowDetection({ threshold = 100, onBlow }: UseBlowDetectionProps) {
  const [isBlowing, setIsBlowing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const lastBlowTimeRef = useRef<number>(0);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      // Don't use audio processing - it filters out blow sounds!
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true
      });
      
      streamRef.current = stream;
      setHasPermission(true);
      
      // Set up audio context and analyser
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      microphoneRef.current = audioContextRef.current.createMediaStreamSource(stream);

      // No smoothing - we want raw audio data to detect blows
      analyserRef.current.fftSize = 256;
      microphoneRef.current.connect(analyserRef.current);

      setIsListening(true);
      startListening();
      
      return true;
    } catch (error) {
      console.error('Microphone access denied:', error);
      setHasPermission(false);
      return false;
    }
  }, []);

  const startListening = useCallback(() => {
    if (!analyserRef.current || !isListening) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const checkAudioLevel = () => {
      if (!analyserRef.current || !isListening) return;

      // Use frequency data instead of time domain data
      analyserRef.current.getByteFrequencyData(dataArray);
      
      // Calculate average frequency level
      const average = dataArray.reduce((acc, val) => acc + val, 0) / bufferLength;

      // Debug: log the audio level
      if (average > 20) { // Only log when there's some sound
        console.log('Audio level:', average);
      }

      const currentTime = Date.now();
      const timeSinceLastBlow = currentTime - lastBlowTimeRef.current;

      // Use threshold directly on frequency average (typically 80-120 works well)
      if (average > threshold && timeSinceLastBlow > 1000) { // Prevent rapid fire
        console.log('🎉 BLOW DETECTED! Average:', average);
        setIsBlowing(true);
        lastBlowTimeRef.current = currentTime;
        onBlow();

        // Reset blowing state after a short delay
        setTimeout(() => {
          setIsBlowing(false);
        }, 500);
      }

      animationFrameRef.current = requestAnimationFrame(checkAudioLevel);
    };

    checkAudioLevel();
  }, [isListening, threshold, onBlow]);

  const stopListening = useCallback(() => {
    setIsListening(false);
    
    if (animationFrameRef.current !== undefined) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }

    audioContextRef.current = null;
    analyserRef.current = null;
    microphoneRef.current = null;
    streamRef.current = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  // Resume audio context if it gets suspended
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return {
    isBlowing,
    isListening,
    hasPermission,
    requestPermission,
    stopListening
  };
}