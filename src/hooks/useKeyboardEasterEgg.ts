'use client';

import { useEffect, useRef } from 'react';

export function useKeyboardEasterEgg() {
  const audioContextRef = useRef<AudioContext | null>(null);

  const playNote = (frequency: number, duration: number, startTime: number) => {
    if (!audioContextRef.current) return;

    const oscillator = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'triangle'; // Softer sound than square wave

    // Envelope for smoother sound
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.1, startTime + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration - 0.05);
    gainNode.gain.linearRampToValueAtTime(0, startTime + duration);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  };

  const playHappyBirthdayMelody = () => {
    try {
      // Initialize audio context if it doesn't exist
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      // Resume audio context if suspended (required in many browsers)
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }

      const now = audioContextRef.current.currentTime;
      const noteDuration = 0.5;

      // Happy Birthday melody (simplified version)
      // Notes: C D C F E C D C G F C C C A F E D Bb Bb A F G F
      const melody = [
        { note: 261.63, duration: noteDuration },     // C
        { note: 293.66, duration: noteDuration },     // D
        { note: 261.63, duration: noteDuration },     // C
        { note: 349.23, duration: noteDuration },     // F
        { note: 329.63, duration: noteDuration * 2 }, // E (longer)
        { note: 261.63, duration: noteDuration },     // C
        { note: 293.66, duration: noteDuration },     // D
        { note: 261.63, duration: noteDuration },     // C
        { note: 392.00, duration: noteDuration },     // G
        { note: 349.23, duration: noteDuration * 2 }, // F (longer)
        { note: 261.63, duration: noteDuration },     // C
        { note: 261.63, duration: noteDuration },     // C
        { note: 523.25, duration: noteDuration },     // C (high)
        { note: 440.00, duration: noteDuration },     // A
        { note: 349.23, duration: noteDuration },     // F
        { note: 329.63, duration: noteDuration },     // E
        { note: 293.66, duration: noteDuration * 2 }, // D (longer)
        { note: 466.16, duration: noteDuration },     // Bb
        { note: 466.16, duration: noteDuration },     // Bb
        { note: 440.00, duration: noteDuration },     // A
        { note: 349.23, duration: noteDuration },     // F
        { note: 392.00, duration: noteDuration },     // G
        { note: 349.23, duration: noteDuration * 2 }  // F (longer)
      ];

      let currentTime = now + 0.1; // Small delay to start

      melody.forEach((note, index) => {
        playNote(note.note, note.duration, currentTime);
        currentTime += note.duration;
      });

    } catch (error) {
      console.error('Error playing melody:', error);
    }
  };

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'h') {
        event.preventDefault();
        playHappyBirthdayMelody();
      }
    };

    // Add event listener
    window.addEventListener('keydown', handleKeyPress);

    // Cleanup
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  return null; // This hook doesn't return anything, it just sets up the event listener
}