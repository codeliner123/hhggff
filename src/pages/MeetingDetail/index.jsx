import React from "react";
import StatusBadge from "../../components/StatusBadge";
import { formatDate } from "../../utils/formatDate";
import { exportTxt } from "../../utils/exportTxt";
import PipelinePanel from "./PipelinePanel";
import TranscriptSection from "./TranscriptSection";
import SummarySection from "./SummarySection";
import TasksSection from "./TasksSection";
import ParticipantsSection from "./ParticipantsSection";
import EmailSection from "./EmailSection";
import { STATUS } from "../../constants";

export default function MeetingDetailPage({ meeting, settings, onUpdate, onBack, onNavigate, addToast, onDelete }) {
  if (!meeting) {
    return (
      <div className="card" style={{ padding: 16 }}>
        <div style={{ fontWeight: 950, color: "#111" }}>Meeting not found</div>
        <div style={{ height: 10 }} />
        <button className="btn btnOutline" onClick={onBack}>
          ← Back
        </button>
      </div>
    );
  }

  const showPipeline = !(meeting.status === STATUS.DONE || meeting.status === STATUS.NOTES_READY);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card" style={{ padding: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="btn btnOutline" onClick={onBack}>
            ← Back
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 950, color: "#111" }}>{meeting.title}</div>
            <div style={{ fontWeight: 800, fontSize: 12, color: "#666" }}>{formatDate(meeting.created_at)}</div>
          </div>
          <StatusBadge status={meeting.status} />
          <button className="btn btnOutline" onClick={() => exportTxt(meeting)}>
            Export .txt
          </button>
          <button className="btn btnDangerOutline" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>

      {showPipeline ? <PipelinePanel meeting={meeting} onUpdate={onUpdate} addToast={addToast} /> : null}

      {meeting.transcript ? <TranscriptSection transcript={meeting.transcript} /> : null}
      {meeting.summary ? <SummarySection summary={meeting.summary} /> : null}
      {meeting.tasks ? <TasksSection tasks={meeting.tasks} /> : null}
      <ParticipantsSection participants={meeting.participants || []} />

      {meeting.status === STATUS.NOTES_READY || meeting.status === STATUS.DONE ? (
        <EmailSection
          meeting={meeting}
          settings={settings}
          onNavigateToPreview={() => onNavigate("email-preview")}
          addToast={addToast}
          onUpdate={onUpdate}
        />
      ) : null}
    </div>
  );
}

