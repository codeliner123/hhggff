import React, { useState } from "react";

export default function TranscriptSection({ transcript }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button className="btn btnOutline" onClick={() => setOpen((v) => !v)}>
          {open ? "▾" : "▸"} Transcript
        </button>
        <div style={{ fontWeight: 800, fontSize: 12, color: "#666" }}>{String(transcript || "").length.toLocaleString()} chars</div>
      </div>
      {open ? (
        <pre
          style={{
            marginTop: 12,
            maxHeight: 280,
            overflow: "auto",
            background: "#F8F8F8",
            border: "1px solid #EEE",
            borderRadius: 12,
            padding: 12,
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
            fontSize: 12,
            lineHeight: 1.55,
            whiteSpace: "pre-wrap",
          }}
        >
          {transcript}
        </pre>
      ) : null}
    </div>
  );
}

