import React, { useState } from "react";
import { sendMeetingEmail } from "../../services/emailjs";
import { STATUS } from "../../constants";

export default function EmailPreviewPage({ meeting, settings, onBack, addToast, onUpdate }) {
  const [sending, setSending] = useState(false);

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

  const sendNow = async () => {
    try {
      setSending(true);
      await sendMeetingEmail(meeting, { serviceId: settings.emailjsServiceId, templateId: settings.emailjsTemplateId });
      onUpdate(meeting.id, { status: STATUS.DONE });
      addToast("Email sent successfully.", "success");
    } catch (e) {
      addToast(e?.message || "Failed to send email", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card" style={{ padding: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className="btn btnOutline" onClick={onBack}>
            ← Back to Meeting
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 950, color: "#111" }}>Email Preview</div>
            <div style={{ fontWeight: 800, color: "#666", fontSize: 12 }}>{meeting.title}</div>
          </div>
          <button
            className="btn btnOutline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(meeting.emailHTML || "");
                addToast("Email HTML copied.", "success");
              } catch {
                addToast("Failed to copy HTML.", "error");
              }
            }}
          >
            Copy HTML
          </button>
          <button className="btn btnPrimary" disabled={sending} onClick={sendNow}>
            {sending ? "Sending..." : "Send Now"}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <iframe title="email-preview" style={{ width: "100%", height: 500, border: 0 }} srcDoc={meeting.emailHTML || ""} />
      </div>
    </div>
  );
}

