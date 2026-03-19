import React, { useMemo, useState } from "react";
import Modal from "../../components/Modal";
import { sendMeetingEmail } from "../../services/emailjs";
import { STATUS } from "../../constants";

export default function EmailSection({ meeting, settings, onNavigateToPreview, addToast, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);

  const emails = useMemo(() => (meeting.participants || []).map((p) => p.email).filter(Boolean), [meeting.participants]);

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
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontWeight: 950, color: "#111" }}>Email</div>
        <button style={{ background: "none", border: 0, padding: 0, color: "#6C63FF", fontWeight: 900, cursor: "pointer" }} onClick={onNavigateToPreview}>
          Preview Email →
        </button>
      </div>

      <button className="btn btnPrimary" style={{ width: "100%" }} disabled={sending} onClick={() => setOpen(true)}>
        {sending ? "Sending..." : "📧 Send Email"}
      </button>

      <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
        {emails.map((e) => (
          <span key={e} style={{ background: "#F0EFFF", color: "#6C63FF", borderRadius: 20, padding: "6px 10px", fontWeight: 900, fontSize: 12 }}>
            {e}
          </span>
        ))}
      </div>

      <Modal
        isOpen={open}
        title="Send email to recipients?"
        message={emails.length ? emails.join(", ") : "No recipients found."}
        confirmLabel={sending ? "Sending..." : "Send"}
        onCancel={() => (sending ? null : setOpen(false))}
        onConfirm={async () => {
          if (!emails.length) return;
          await sendNow();
          setOpen(false);
        }}
      />
    </div>
  );
}

