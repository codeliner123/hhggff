import React from "react";

export default function SummarySection({ summary }) {
  const items = Array.isArray(summary) ? summary : [];
  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ fontWeight: 950, color: "#111", marginBottom: 10 }}>📝 Meeting Summary</div>
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        {items.map((b, idx) => (
          <li key={idx} style={{ fontSize: 14, lineHeight: 1.8, color: "#111", marginBottom: 6, fontWeight: 700 }}>
            {b}
          </li>
        ))}
      </ul>
    </div>
  );
}

