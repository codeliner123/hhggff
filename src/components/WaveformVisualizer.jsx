import React from "react";

export default function WaveformVisualizer({ barHeights, isRecording }) {
  const bars = Array.isArray(barHeights) && barHeights.length === 8 ? barHeights : new Array(8).fill(8);
  return (
    <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 4 }}>
        {bars.map((h, i) => (
          <div
            key={i}
            style={{
              width: 4,
              height: Math.max(8, Math.min(64, Number(h) || 8)),
              background: "#6C63FF",
              borderRadius: 6,
              opacity: isRecording ? 1 : 0.4,
              transition: "height 60ms linear, opacity 160ms ease",
            }}
          />
        ))}
      </div>
    </div>
  );
}
