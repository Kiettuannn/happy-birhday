/**
 * Utility functions for the birthday website
 */

/**
 * Format time remaining until target date
 */
export function formatTimeRemaining(targetDate: Date): string {
  const now = new Date().getTime();
  const distance = targetDate.getTime() - now;

  if (distance < 0) {
    return '00:00:00:00';
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  return `${days.toString().padStart(2, '0')}:${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Check if target date has been reached
 */
export function hasTargetDatePassed(targetDate: Date): boolean {
  return new Date() >= targetDate;
}

/**
 * Check for debug mode in URL parameters
 */
export function isDebugMode(): boolean {
  if (typeof window === 'undefined') return false;
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('debug') === 'true';
}

/**
 * Generate random matrix characters for the hacker effect
 */
export function getRandomMatrixChar(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ハッピーバースデー♥'.split('');
  return chars[Math.floor(Math.random() * chars.length)];
}

/**
 * Calculate RMS (Root Mean Square) for audio analysis
 */
export function calculateRMS(dataArray: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < dataArray.length; i++) {
    const normalized = (dataArray[i] - 128) / 128;
    sum += normalized * normalized;
  }
  return Math.sqrt(sum / dataArray.length);
}

/**
 * Debounce function for performance optimization
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Generate confetti particle properties
 */
export interface ConfettiParticle {
  x: number;
  y: number;
  color: string;
  size: number;
  velocity: { x: number; y: number };
  rotation: number;
}

export function generateConfettiParticle(): ConfettiParticle {
  const colors = ['#ff69b4', '#ffd1dc', '#ffb7b2', '#fff0f5', '#ff1493'];
  
  return {
    x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 800),
    y: -10,
    color: colors[Math.floor(Math.random() * colors.length)],
    size: Math.random() * 6 + 2,
    velocity: {
      x: (Math.random() - 0.5) * 4,
      y: Math.random() * 3 + 2
    },
    rotation: Math.random() * 360
  };
}

/**
 * Constants for the birthday website
 */
export const CONSTANTS = {
  // Phase transition delays
  GLITCH_DURATION: 2000,
  SMOKE_DURATION: 1000,
  CONFETTI_DURATION: 3000,
  
  // Audio thresholds
  BLOW_THRESHOLD: 0.1,
  BLOW_COOLDOWN: 1000,
  
  // Animation durations
  CARD_FLIP_DURATION: 1000,
  CANDLE_EXTINGUISH_DELAY: 500,
  
  // Colors
  HACKER_COLORS: {
    background: '#1a1a1a',
    primary: '#ff00ff'
  },
  BIRTHDAY_COLORS: {
    primary: '#ffd1dc',
    secondary: '#fff0f5', 
    accent: '#ffb7b2'
  }
} as const;

/**
 * Type definitions
 */
export type Phase = 'hacker' | 'video' | 'cake' | 'card';

export interface AudioAnalyser {
  context: AudioContext;
  analyser: AnalyserNode;
  microphone: MediaStreamAudioSourceNode;
  stream: MediaStream;
}