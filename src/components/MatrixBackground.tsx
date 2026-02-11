"use client";

import { useRef, useEffect } from "react";

interface MatrixBackgroundProps {
  opacity?: number;
  text?: string;
}

export default function MatrixBackground({
  opacity = 0.08,
  text = "HAPPY BIRTHDAY",
}: MatrixBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseChars = text;
    const columnSequence = baseChars.split("");
    const cellSize = 16;
    const fontSize = 14;
    let columns = 0;
    let offsets: number[] = [];
    let scanPositions: number[] = [];
    const scanSpeed = 2.8;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / cellSize);
      offsets = Array(columns)
        .fill(0)
        .map(() => Math.floor(Math.random() * columnSequence.length));
      scanPositions = Array(columns)
        .fill(0)
        .map(() => Math.random() * canvas.height);
      ctx.font = `${fontSize}px monospace`;
      ctx.textBaseline = "top";
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.fillStyle = `rgba(26, 26, 26, ${opacity})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const rows = Math.ceil(canvas.height / cellSize) + 2;
      for (let i = 0; i < columns; i++) {
        const x = i * cellSize;
        const colOffset = offsets[i];
        const colScanPos = scanPositions[i];

        for (let r = 0; r < rows; r++) {
          const charIndex = (r + colOffset) % columnSequence.length;
          const displayText = columnSequence[charIndex];
          if (displayText === " ") continue;

          const y = r * cellSize;
          const distance = Math.abs(y - colScanPos);
          const glow = Math.max(0, 1 - distance / 100);
          const alpha = Math.min(1, 0.003 + glow * 0.95);
          const isBright = glow > 0.5;

          ctx.fillStyle = isBright
            ? `rgba(255, 240, 255, ${alpha})`
            : `rgba(201, 179, 255, ${alpha})`;
          ctx.fillText(displayText, x, y);
        }

        scanPositions[i] += scanSpeed;
        if (scanPositions[i] > canvas.height + 120) {
          scanPositions[i] = -120;
        }
      }
    };

    const animate = () => {
      draw();
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      if (animationRef.current !== undefined) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [opacity, text]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
