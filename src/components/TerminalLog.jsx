import React from "react";

export default function TerminalLog({ logs, isRunning }) {
  return (
    <div style={{ background: "#1E1E2E", borderRadius: 12, padding: "16px 20px", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ color: "#E5E7EB", fontWeight: 900, fontSize: 12 }}>Terminal</div>
        {isRunning ? <div style={{ color: "#FFD080", fontWeight: 900, fontSize: 12, animation: "blink 1.1s ease-in-out infinite" }}>⟳ Working...</div> : null}
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        {(Array.isArray(logs) ? logs : []).length ? (
          (logs || []).map((line, idx) => (
            <div
              key={idx}
              style={{
                color: "#A0E7A0",
                fontSize: 13,
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                lineHeight: 1.45,
              }}
            >
              {line}
            </div>
          ))
        ) : (
          <div style={{ color: "#9CA3AF", fontSize: 13, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" }}>No logs yet.</div>
        )}
      </div>
    </div>
  );
}

