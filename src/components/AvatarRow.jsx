import React, { useMemo, useState } from "react";

function initials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "?";
  const a = parts[0][0] || "";
  const b = parts.length > 1 ? parts[parts.length - 1][0] || "" : "";
  return (a + b).toUpperCase();
}

export default function AvatarRow({ participants }) {
  const items = Array.isArray(participants) ? participants : [];
  const [hover, setHover] = useState(null);
  const byIndex = useMemo(() => items.map((p, i) => ({ ...p, _i: i })), [items]);

  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
      {byIndex.map((p) => (
        <div key={p._i} style={{ position: "relative" }}>
          <div
            onMouseEnter={() => setHover(p._i)}
            onMouseLeave={() => setHover(null)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 999,
              background: "#6C63FF",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              cursor: "default",
              boxShadow: "0 10px 20px rgba(108,99,255,0.22)",
            }}
          >
            {initials(p.name)}
          </div>
          {hover === p._i ? (
            <div
              style={{
                position: "absolute",
                top: 44,
                left: 0,
                background: "white",
                border: "1px solid #E0E0E0",
                borderRadius: 12,
                padding: "8px 10px",
                boxShadow: "0 10px 22px rgba(0,0,0,0.12)",
                zIndex: 2,
                minWidth: 220,
              }}
            >
              <div style={{ fontWeight: 900, fontSize: 13, color: "#111" }}>{p.name}</div>
              <div style={{ fontWeight: 700, fontSize: 12, color: "#666", marginTop: 2 }}>{p.email}</div>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

