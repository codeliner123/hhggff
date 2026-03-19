import React from "react";
import PriorityBadge from "../../components/PriorityBadge";

export default function TasksSection({ tasks }) {
  const items = Array.isArray(tasks) ? tasks : [];
  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ fontWeight: 950, color: "#111", marginBottom: 10 }}>✅ Action Items</div>
      <div style={{ display: "grid", gap: 10 }}>
        {items.map((t, idx) => (
          <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <PriorityBadge priority={t.priority} />
            <div style={{ flex: 1, fontWeight: 900, color: "#111" }}>{t.task}</div>
            {t.assignee ? (
              <span
                style={{
                  background: "#F0EFFF",
                  color: "#6C63FF",
                  borderRadius: 20,
                  padding: "6px 10px",
                  fontWeight: 900,
                  fontSize: 12,
                }}
              >
                @{t.assignee}
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

