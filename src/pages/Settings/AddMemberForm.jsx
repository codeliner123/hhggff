import React, { useState } from "react";

export default function AddMemberForm({ onAdd }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 10, alignItems: "end" }}>
      <div>
        <div style={{ fontWeight: 900, fontSize: 12, color: "#666", marginBottom: 6 }}>Name</div>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
      </div>
      <div>
        <div style={{ fontWeight: 900, fontSize: 12, color: "#666", marginBottom: 6 }}>Email</div>
        <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@company.com" />
      </div>
      <div>
        <div style={{ fontWeight: 900, fontSize: 12, color: "#666", marginBottom: 6 }}>Role (optional)</div>
        <input className="input" value={role} onChange={(e) => setRole(e.target.value)} placeholder="PM / Eng / Ops" />
      </div>
      <button
        className="btn btnPrimary"
        onClick={() => {
          onAdd({ name, email, role });
          setName("");
          setEmail("");
          setRole("");
        }}
      >
        Add
      </button>
    </div>
  );
}

