"use client";

import Candle from "./Candle";

interface CakeProps {
  elementPositions: Array<{ x: number; y: number }>;
  blowDetected: boolean;
}

export default function Cake({ elementPositions, blowDetected }: CakeProps) {
  return (
    <div className="cake">
      <div className="plate"></div>
      <div className="layer layer-bottom"></div>
      <div className="layer layer-middle"></div>
      <div className="layer layer-top"></div>
      <div className="icing"></div>
      <div className="drip drip1"></div>
      <div className="drip drip2"></div>
      <div className="drip drip3"></div>

      <div className="bd-candles">
        {elementPositions.map((position, i) => (
          <Candle key={i} position={position} blowDetected={blowDetected} />
        ))}
      </div>

      {/* Birthday Date Text */}
      <div className="cake-text">12-02-2026</div>
    </div>
  );
}
