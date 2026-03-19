import React, { useEffect } from "react";

export default function Toast({ toasts, onDismiss }) {
  useEffect(() => {
    const timers = new Map();
    (toasts || []).forEach((t) => {
      if (timers.has(t.id)) return;
      const timer = window.setTimeout(() => onDismiss(t.id), 4000);
      timers.set(t.id, timer);
    });
    return () => {
      timers.forEach((v) => window.clearTimeout(v));
    };
  }, [toasts, onDismiss]);

  if (!Array.isArray(toasts) || toasts.length === 0) return null;

  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10 }}>
      {toasts.map((t) => {
        const border = t.type === "success" ? "#16A34A" : t.type === "error" ? "#DC2626" : "#6C63FF";
        return (
          <div
            key={t.id}
            style={{
              width: 340,
              background: "white",
              border: "1px solid #E0E0E0",
              borderRadius: 16,
              boxShadow: "0 12px 26px rgba(0,0,0,0.12)",
              display: "flex",
              overflow: "hidden",
            }}
          >
            <div style={{ width: 4, background: border }} />
            <div style={{ padding: 12, flex: 1 }}>
              <div style={{ fontWeight: 900, fontSize: 12, color: "#666", marginBottom: 6 }}>{String(t.type || "info").toUpperCase()}</div>
              <div style={{ fontWeight: 700, fontSize: 13, color: "#111", lineHeight: 1.45 }}>{t.message}</div>
            </div>
            <button className="btn btnOutline" style={{ borderRadius: 0, border: 0 }} onClick={() => onDismiss(t.id)}>
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}

