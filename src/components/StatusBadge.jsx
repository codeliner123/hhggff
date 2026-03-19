import React from "react";
import { STATUS } from "../constants";

const MAP = {
  [STATUS.UPLOADED]: { bg: "#EEF2FF", fg: "#3730A3", label: "UPLOADED" },
  [STATUS.TRANSCRIBING]: { bg: "#FFF7ED", fg: "#9A3412", label: "TRANSCRIBING" },
  [STATUS.TRANSCRIBED]: { bg: "#ECFDF5", fg: "#065F46", label: "TRANSCRIBED" },
  [STATUS.GENERATING]: { bg: "#F5F3FF", fg: "#5B21B6", label: "GENERATING" },
  [STATUS.NOTES_READY]: { bg: "#E0F2FE", fg: "#075985", label: "NOTES READY" },
  [STATUS.DONE]: { bg: "#ECFDF5", fg: "#166534", label: "DONE" },
  [STATUS.ERROR]: { bg: "#FEF2F2", fg: "#991B1B", label: "ERROR" },
};

export default function StatusBadge({ status }) {
  const s = MAP[status] || MAP[STATUS.UPLOADED];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "6px 10px",
        borderRadius: 999,
        background: s.bg,
        color: s.fg,
        fontWeight: 950,
        fontSize: 12,
        letterSpacing: 0.4,
      }}
    >
      {s.label}
    </span>
  );
}

