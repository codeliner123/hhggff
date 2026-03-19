import React, { useMemo } from "react";

export default function ParticipantPills({ team, selected, onChange }) {
  const selectedSet = useMemo(() => new Set(selected || []), [selected]);

  if (!Array.isArray(team) || team.length === 0) {
    return <div style={{ color: "#B45309", fontWeight: 900 }}>⚠ No team members. Add in Settings.</div>;
  }

  const toggle = (id) => {
    const next = new Set(selectedSet);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(Array.from(next));
  };

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {team.map((m) => {
        const active = selectedSet.has(m.id);
        return (
          <button
            key={m.id}
            onClick={() => toggle(m.id)}
            style={{
              border: "1px solid transparent",
              borderRadius: 20,
              padding: "8px 12px",
              cursor: "pointer",
              fontWeight: 800,
              fontSize: 12,
              background: active ? "#6C63FF" : "#F0F0F0",
              color: active ? "white" : "#555",
            }}
            title={`${m.name} · ${m.email}`}
          >
            {m.name} {active ? "✓" : ""}
          </button>
        );
      })}
    </div>
  );
}

