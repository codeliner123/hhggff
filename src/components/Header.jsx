import React from "react";

export default function Header({ onSettingsClick, meetingCount }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ fontWeight: 950, fontSize: 18, color: "#111" }}>🎙 Meeting Assistant</div>
        <span
          style={{
            background: "#F0EFFF",
            color: "#6C63FF",
            padding: "6px 10px",
            borderRadius: 20,
            fontWeight: 900,
            fontSize: 12,
          }}
        >
          INTERNAL
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          style={{
            background: "#fff",
            border: "1px solid #E0E0E0",
            padding: "6px 10px",
            borderRadius: 20,
            fontWeight: 900,
            fontSize: 12,
            color: "#333",
          }}
        >
          {meetingCount} meeting{meetingCount === 1 ? "" : "s"}
        </span>
        <button className="btn btnOutline" onClick={onSettingsClick}>
          ⚙ Settings
        </button>
      </div>
    </div>
  );
}

