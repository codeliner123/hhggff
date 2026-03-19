import React from "react";
import AvatarRow from "../../components/AvatarRow";

export default function ParticipantsSection({ participants }) {
  const list = Array.isArray(participants) ? participants : [];
  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ fontWeight: 950, color: "#111", marginBottom: 10 }}>Participants</div>
      <AvatarRow participants={list} />
      <div style={{ height: 12 }} />
      <div style={{ display: "grid", gap: 6 }}>
        {list.map((p, idx) => (
          <div key={idx} style={{ fontWeight: 900, color: "#111", fontSize: 13 }}>
            {p.name} <span style={{ fontWeight: 700, color: "#666" }}>· {p.email}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

