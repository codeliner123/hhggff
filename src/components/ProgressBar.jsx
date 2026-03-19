import React from "react";

export default function ProgressBar({ percent, visible }) {
  if (!visible) return null;
  const pct = Math.max(0, Math.min(100, Number(percent) || 0));
  return (
    <div style={{ height: 3, background: "rgba(108,99,255,0.15)", borderRadius: 999, overflow: "hidden" }}>
      <div style={{ height: 3, width: `${pct}%`, background: "#6C63FF", transition: "width 120ms linear" }} />
    </div>
  );
}

