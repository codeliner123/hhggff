import React from "react";

export default function Modal({ isOpen, title, message, onConfirm, onCancel, confirmLabel }) {
  if (!isOpen) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: 18,
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel?.();
      }}
    >
      <div style={{ width: "min(400px, 100%)", background: "white", borderRadius: 16, border: "1px solid #E0E0E0", boxShadow: "0 18px 50px rgba(0,0,0,0.18)", overflow: "hidden" }}>
        <div style={{ padding: 14, borderBottom: "1px solid #E8E8E8", fontWeight: 950, color: "#111" }}>{title}</div>
        <div style={{ padding: 14, fontWeight: 700, color: "#333", lineHeight: 1.55 }}>{message}</div>
        <div style={{ padding: 14, display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="btn btnOutline" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btnPrimary" onClick={onConfirm}>
            {confirmLabel || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}

