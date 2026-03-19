import React from "react";
import UploadCard from "./UploadCard";
import RecorderCard from "./RecorderCard";
import StatusBadge from "../../components/StatusBadge";
import { formatDate } from "../../utils/formatDate";

export default function HomePage({ team, meetings, onAddMeeting, onView, onDelete }) {
  const list = Array.isArray(meetings) ? [...meetings] : [];
  list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <UploadCard team={team} onAddMeeting={onAddMeeting} />
        <RecorderCard team={team} onAddMeeting={onAddMeeting} />
      </div>

      <div style={{ height: 24 }} />

      <div className="card" style={{ padding: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ fontWeight: 950, color: "#111" }}>Meetings</div>
          <div style={{ fontWeight: 800, color: "#666", fontSize: 12 }}>{list.length} total</div>
        </div>

        {list.length === 0 ? (
          <div style={{ padding: 34, textAlign: "center" }}>
            <div style={{ fontSize: 44, marginBottom: 8 }}>📋</div>
            <div style={{ fontWeight: 950, color: "#111" }}>No meetings yet</div>
            <div style={{ fontWeight: 700, color: "#666", marginTop: 6 }}>Upload audio or record a new meeting to get started.</div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={th}>Title</th>
                  <th style={th}>Participants</th>
                  <th style={th}>Date</th>
                  <th style={th}>Status</th>
                  <th style={{ ...th, width: 180 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((m) => (
                  <tr key={m.id}>
                    <td style={td}>
                      <div style={{ fontWeight: 950, color: "#111" }}>{m.title}</div>
                      <div style={{ fontWeight: 700, color: "#666", fontSize: 12, marginTop: 2 }}>{m.fileName}</div>
                    </td>
                    <td style={td}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {(m.participants || []).slice(0, 6).map((p, i) => (
                          <span
                            key={i}
                            style={{
                              background: "#F0EFFF",
                              color: "#6C63FF",
                              borderRadius: 20,
                              padding: "6px 10px",
                              fontWeight: 900,
                              fontSize: 12,
                            }}
                            title={`${p.name} · ${p.email}`}
                          >
                            {p.name}
                          </span>
                        ))}
                        {(m.participants || []).length > 6 ? (
                          <span style={{ fontWeight: 900, fontSize: 12, color: "#666" }}>+{(m.participants || []).length - 6}</span>
                        ) : null}
                      </div>
                    </td>
                    <td style={td}>{formatDate(m.created_at)}</td>
                    <td style={td}>
                      <StatusBadge status={m.status} />
                    </td>
                    <td style={td}>
                      <div style={{ display: "flex", gap: 10 }}>
                        <button className="btn btnPrimary" onClick={() => onView(m.id)}>
                          View
                        </button>
                        <button className="btn btnDangerOutline" onClick={() => onDelete(m.id)}>
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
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

