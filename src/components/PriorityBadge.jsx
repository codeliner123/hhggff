import React from "react";
import { PRIORITY } from "../constants";

const MAP = {
  [PRIORITY.HIGH]: { bg: "#FFEBEE", fg: "#C62828", label: "HIGH" },
  [PRIORITY.MEDIUM]: { bg: "#FFF8E1", fg: "#F57F17", label: "MEDIUM" },
  [PRIORITY.LOW]: { bg: "#E8F5E9", fg: "#2E7D32", label: "LOW" },
};

export default function PriorityBadge({ priority }) {
  const p = String(priority || PRIORITY.LOW).toLowerCase();
  const s = MAP[p] || MAP[PRIORITY.LOW];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 72,
        padding: "6px 10px",
        borderRadius: 999,
        background: s.bg,
        color: s.fg,
        fontWeight: 950,
        fontSize: 12,
      }}
    >
      {s.label}
    </span>
  );
}

