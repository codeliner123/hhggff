import React, { useMemo, useState } from "react";
import ParticipantPills from "../../components/ParticipantPills";

function stripExt(name) {
  const n = String(name || "");
  const idx = n.lastIndexOf(".");
  const base = idx > 0 ? n.slice(0, idx) : n;
  return base.replaceAll("-", " ").replaceAll("_", " ").trim();
}

export default function UploadCard({ team, onAddMeeting }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  const participants = useMemo(() => (Array.isArray(team) ? team.filter((m) => selectedIds.includes(m.id)) : []), [team, selectedIds]);

  const handleFile = (f) => {
    if (!f) return;
    const ok = /^audio\//.test(f.type) || /\.(mp3|wav|m4a|ogg|webm)$/i.test(f.name || "");
    if (!ok) return;
    setFile(f);
    if (!title.trim()) setTitle(stripExt(f.name));
  };

  const submit = async () => {
    try {
      if (!file) return;
      setLoading(true);
      await onAddMeeting({ file, title, participants, processNow: false });
      setFile(null);
      setTitle("");
      setSelectedIds([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontWeight: 950, color: "#111" }}>Upload Audio</div>
        <div style={{ fontWeight: 800, fontSize: 12, color: "#666" }}>mp3 · wav · m4a · ogg · webm</div>
      </div>

      <div
        style={{
          border: `2px ${isDragging ? "solid" : "dashed"} ${isDragging ? "#6C63FF" : "#D8D8D8"}`,
          borderRadius: 16,
          padding: 16,
          background: isDragging ? "#F5F4FF" : "#FAFAFA",
          transition: "all 120ms ease",
          marginBottom: 12,
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFile(e.dataTransfer?.files?.[0]);
        }}
      >
        <div style={{ fontWeight: 900, color: "#111" }}>{file ? file.name : "Drag & drop audio here"}</div>
        <div style={{ marginTop: 10 }}>
          <input type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm" onChange={(e) => handleFile(e.target.files?.[0])} />
        </div>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <div>
          <div style={{ fontWeight: 900, color: "#666", fontSize: 12, marginBottom: 6 }}>Meeting title</div>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Weekly Ops Sync" />
        </div>

        <div>
          <div style={{ fontWeight: 900, color: "#666", fontSize: 12, marginBottom: 6 }}>Participants</div>
          <ParticipantPills team={team} selected={selectedIds} onChange={setSelectedIds} />
        </div>

        <button className="btn btnPrimary" disabled={loading || !file || !title.trim() || participants.length === 0} onClick={submit}>
          {loading ? "Adding..." : "Add Meeting"}
        </button>
      </div>
    </div>
  );
}

