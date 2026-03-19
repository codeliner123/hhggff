import React, { useMemo, useState } from "react";
import ParticipantPills from "../../components/ParticipantPills";
import WaveformVisualizer from "../../components/WaveformVisualizer";
import useRecorder from "../../hooks/useRecorder";

export default function RecorderCard({ team, onAddMeeting }) {
  const { recorderState, elapsedLabel, audioBlob, audioURL, barHeights, startRecording, stopRecording, resetRecorder, micError } = useRecorder();
  const [title, setTitle] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const participants = useMemo(() => (Array.isArray(team) ? team.filter((m) => selectedIds.includes(m.id)) : []), [team, selectedIds]);

  const start = async () => {
    if (!title.trim()) return;
    if (!participants.length) return;
    await startRecording();
  };

  const addFromRecording = async ({ processNow }) => {
    try {
      if (!audioBlob) return;
      setLoading(true);
      const file = new File([audioBlob], "recording.webm", { type: "audio/webm" });
      await onAddMeeting({ file, title, participants, processNow });
      await resetRecorder();
      setTitle("");
      setSelectedIds([]);
    } finally {
      setLoading(false);
    }
  };

  if (micError) {
    return (
      <div className="card" style={{ padding: 16 }}>
        <div style={{ fontWeight: 950, color: "#111", marginBottom: 10 }}>Record Meeting</div>
        <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 16, padding: 12, color: "#991B1B", fontWeight: 900 }}>
          {micError}
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontWeight: 950, color: "#111" }}>Record Meeting</div>
        <div style={{ fontWeight: 800, fontSize: 12, color: "#666" }}>Browser microphone</div>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        <div>
          <div style={{ fontWeight: 900, color: "#666", fontSize: 12, marginBottom: 6 }}>Meeting title</div>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Client Standup" />
        </div>
        <div>
          <div style={{ fontWeight: 900, color: "#666", fontSize: 12, marginBottom: 6 }}>Participants</div>
          <ParticipantPills team={team} selected={selectedIds} onChange={setSelectedIds} />
        </div>

        {recorderState === "idle" && (
          <div style={{ display: "grid", placeItems: "center", padding: "10px 0 0" }}>
            <div style={{ fontSize: 48, animation: "pulseRed 1.2s ease-in-out infinite", color: "#DC2626" }}>🎙</div>
            <div style={{ height: 10 }} />
            <button className="btn btnDangerSolid" disabled={!title.trim() || participants.length === 0} onClick={start}>
              Start Recording
            </button>
          </div>
        )}

        {recorderState === "recording" && (
          <div style={{ paddingTop: 6 }}>
            <WaveformVisualizer barHeights={barHeights} isRecording={true} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontWeight: 950, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" }}>{elapsedLabel}</div>
              <button className="btn btnDangerSolid" onClick={stopRecording}>
                Stop Recording
              </button>
            </div>
          </div>
        )}

        {recorderState === "stopped" && (
          <div style={{ paddingTop: 6 }}>
            <audio controls src={audioURL || undefined} style={{ width: "100%" }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
              <button className="btn btnPrimary" disabled={loading} onClick={() => addFromRecording({ processNow: true })}>
                {loading ? "Working..." : "▶ Process Now"}
              </button>
              <button className="btn btnOutline" disabled={loading} onClick={() => addFromRecording({ processNow: false })}>
                {loading ? "Working..." : "💾 Save & Later"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

