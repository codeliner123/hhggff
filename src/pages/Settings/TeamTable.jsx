import React from "react";

export default function TeamTable({ team, onDelete }) {
  const rows = Array.isArray(team) ? team : [];
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={th}>Name</th>
            <th style={th}>Email</th>
            <th style={th}>Role</th>
            <th style={{ ...th, width: 120 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.id}>
              <td style={td}><span style={{ fontWeight: 950 }}>{m.name}</span></td>
              <td style={td}>{m.email}</td>
              <td style={td}>{m.role || <span style={{ color: "#999", fontWeight: 800 }}>(optional)</span>}</td>
              <td style={td}>
                <button className="btn btnDangerOutline" onClick={() => onDelete(m.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td style={{ ...td, color: "#666", fontWeight: 900 }} colSpan={4}>
                No team members yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

const th = {
  textAlign: "left",
  padding: "12px 10px",
  borderBottom: "1px solid #ECECEC",
  fontWeight: 900,
  fontSize: 12,
  color: "#666",
};

const td = {
  padding: "12px 10px",
  borderBottom: "1px solid #F2F2F2",
  verticalAlign: "top",
  fontWeight: 700,
  color: "#222",
  fontSize: 13,
};

