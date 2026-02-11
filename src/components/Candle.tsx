"use client";

interface CandleProps {
  position: { x: number; y: number };
  blowDetected: boolean;
}

export default function Candle({ position, blowDetected }: CandleProps) {
  return (
    <div
      className="candle"
      style={{
        position: "absolute",
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
    >
      <div className={`flame ${blowDetected ? "fadeOut" : "flicker"}`}></div>
      <div className="wick"></div>
      <div className={blowDetected ? "" : "drop"}></div>
    </div>
  );
}
