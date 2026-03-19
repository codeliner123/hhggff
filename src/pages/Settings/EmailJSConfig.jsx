import React, { useState } from "react";

export default function EmailJSConfig({ settings, onSave }) {
  const [open, setOpen] = useState(false);
  const [publicKey, setPublicKey] = useState(settings.emailjsPublicKey || "");
  const [serviceId, setServiceId] = useState(settings.emailjsServiceId || "");
  const [templateId, setTemplateId] = useState(settings.emailjsTemplateId || "");

  return (
    <div>
      <div style={{ fontWeight: 950, color: "#111", marginBottom: 10 }}>EmailJS Configuration</div>
      <div style={{ display: "grid", gap: 10 }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 12, color: "#666", marginBottom: 6 }}>Public Key</div>
          <input className="input" value={publicKey} onChange={(e) => setPublicKey(e.target.value)} placeholder="EmailJS Public Key" />
        </div>
        <div>
          <div style={{ fontWeight: 900, fontSize: 12, color: "#666", marginBottom: 6 }}>Service ID</div>
          <input className="input" value={serviceId} onChange={(e) => setServiceId(e.target.value)} placeholder="EmailJS Service ID" />
        </div>
        <div>
          <div style={{ fontWeight: 900, fontSize: 12, color: "#666", marginBottom: 6 }}>Template ID</div>
          <input className="input" value={templateId} onChange={(e) => setTemplateId(e.target.value)} placeholder="EmailJS Template ID" />
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button className="btn btnPrimary" onClick={() => onSave({ emailjsPublicKey: publicKey.trim(), emailjsServiceId: serviceId.trim(), emailjsTemplateId: templateId.trim() })}>
            Save
          </button>
          <button className="btn btnOutline" onClick={() => setOpen((v) => !v)}>
            {open ? "▾" : "▸"} Setup guide
          </button>
        </div>
        {open ? (
          <div style={{ background: "#F0F0F0", borderRadius: 16, padding: 12, fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace", fontSize: 13, color: "#222", lineHeight: 1.7 }}>
            <ol style={{ margin: 0, paddingLeft: 18 }}>
              <li>Go to emailjs.com → sign up free</li>
              <li>Add Gmail service → copy Service ID</li>
              <li>
                Create email template with these variables: {"{{to_emails}}"}, {"{{meeting_title}}"}, {"{{meeting_date}}"}, {"{{summary_html}}"}, {"{{tasks_html}}"}, {"{{from_name}}"}
              </li>
              <li>Copy Public Key from Account → API Keys tab</li>
              <li>Paste all three values above and click Save</li>
            </ol>
          </div>
        ) : null}
      </div>
    </div>
  );
}

