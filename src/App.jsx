import React, { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import Toast from "./components/Toast";
import Modal from "./components/Modal";
import HomePage from "./pages/Home";
import MeetingDetailPage from "./pages/MeetingDetail";
import SettingsPage from "./pages/Settings";
import EmailPreviewPage from "./pages/EmailPreview";
import useMeetings from "./hooks/useMeetings";
import useTeam from "./hooks/useTeam";
import useSettings from "./hooks/useSettings";
import { initEmailJS } from "./services/emailjs";
import { STATUS } from "./constants";

export default function App() {
  const [view, setView] = useState("home");
  const [selectedMeetingId, setSelectedMeetingId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState({ open: false, title: "", message: "", confirmLabel: "Confirm", onConfirm: null });

  const { meetings, addMeeting, updateMeeting, deleteMeeting } = useMeetings();
  const { team, addMember, deleteMember } = useTeam();
  const { settings, updateSettings } = useSettings();

  const meeting = useMemo(() => meetings.find((m) => m.id === selectedMeetingId) || null, [meetings, selectedMeetingId]);

  const addToast = (message, type = "info") => {
    const id = String(Date.now()) + "_" + Math.random().toString(16).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
  };
  const dismissToast = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  useEffect(() => {
    const existing = document.querySelector('script[data-emailjs="1"]');
    if (existing) return;
    const script = document.createElement("script");
    script.dataset.emailjs = "1";
    script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js";
    script.async = true;
    script.onload = () => {
      try {
        if (settings.emailjsPublicKey) initEmailJS(settings.emailjsPublicKey);
      } catch {}
    };
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    try {
      if (settings.emailjsPublicKey && window.emailjs?.init) initEmailJS(settings.emailjsPublicKey);
    } catch {}
  }, [settings.emailjsPublicKey]);

  const meetingCount = meetings.length;

  return (
    <div style={{ minHeight: "100vh", background: "#F7F7F9", fontFamily: "Inter, system-ui, sans-serif" }}>
      <GlobalStyles />

      <div style={{ maxWidth: 1120, margin: "0 auto", padding: 20 }}>
        <Header
          meetingCount={meetingCount}
          onSettingsClick={() => setView("settings")}
        />

        {view === "home" && (
          <HomePage
            team={team}
            meetings={meetings}
            onAddMeeting={async ({ file, title, participants, processNow }) => {
              try {
                const created = await addMeeting({ file, title, participants });
                setSelectedMeetingId(created.id);
                setView("detail");
                addToast("Meeting added.", "success");
                if (processNow) {
                  updateMeeting(created.id, { status: STATUS.UPLOADED });
                }
              } catch (e) {
                addToast(e?.message || "Failed to add meeting.", "error");
              }
            }}
            onView={(id) => {
              setSelectedMeetingId(id);
              setView("detail");
            }}
            onDelete={(id) => {
              setModal({
                open: true,
                title: "Delete meeting?",
                message: "This will permanently remove the meeting from browser storage.",
                confirmLabel: "Delete",
                onConfirm: () => {
                  deleteMeeting(id);
                  addToast("Meeting deleted.", "success");
                },
              });
            }}
          />
        )}

        {view === "detail" && (
          <MeetingDetailPage
            meeting={meeting}
            settings={settings}
            onUpdate={updateMeeting}
            onBack={() => setView("home")}
            onNavigate={(nextView) => setView(nextView)}
            addToast={addToast}
            onDelete={() => {
              if (!meeting) return;
              setModal({
                open: true,
                title: "Delete meeting?",
                message: "This will permanently remove the meeting from browser storage.",
                confirmLabel: "Delete",
                onConfirm: () => {
                  deleteMeeting(meeting.id);
                  setView("home");
                  addToast("Meeting deleted.", "success");
                },
              });
            }}
          />
        )}

        {view === "settings" && (
          <SettingsPage
            team={team}
            settings={settings}
            onBack={() => setView("home")}
            addToast={addToast}
            onAddMember={(m) => addMember(m)}
            onDeleteMember={(id) => deleteMember(id)}
            onSaveEmailJS={(s) => updateSettings(s)}
          />
        )}

        {view === "email-preview" && (
          <EmailPreviewPage
            meeting={meeting}
            settings={settings}
            onBack={() => setView("detail")}
            addToast={addToast}
            onUpdate={updateMeeting}
          />
        )}
      </div>

      <Toast toasts={toasts} onDismiss={dismissToast} />

      <Modal
        isOpen={modal.open}
        title={modal.title}
        message={modal.message}
        confirmLabel={modal.confirmLabel}
        onCancel={() => setModal((m) => ({ ...m, open: false }))}
        onConfirm={() => {
          try {
            modal.onConfirm?.();
          } finally {
            setModal((m) => ({ ...m, open: false }));
          }
        }}
      />
    </div>
  );
}

function GlobalStyles() {
  return (
    <style>{`
      :root {
        --primary: #6C63FF;
        --pageBg: #F7F7F9;
        --cardBg: #FFFFFF;
        --border: #E0E0E0;
        --radiusCard: 16px;
        --radius: 10px;
        --radiusPill: 20px;
        --shadow: 0 2px 12px rgba(0,0,0,0.06);
      }

      * { box-sizing: border-box; }
      button { font-family: inherit; }
      input { font-family: inherit; }

      .card {
        background: var(--cardBg);
        border: 1px solid var(--border);
        border-radius: var(--radiusCard);
        box-shadow: var(--shadow);
      }
      .btn {
        border: 1px solid transparent;
        border-radius: var(--radius);
        padding: 10px 12px;
        font-weight: 800;
        cursor: pointer;
        font-size: 13px;
      }
      .btn:disabled { opacity: 0.55; cursor: not-allowed; }
      .btnPrimary { background: var(--primary); color: white; }
      .btnOutline { background: transparent; border-color: #C7C7C7; color: #222; }
      .btnDangerOutline { background: transparent; border-color: #EF4444; color: #B91C1C; }
      .btnDangerSolid { background: #DC2626; color: white; }
      .input {
        width: 100%;
        border: 1px solid #D5D5D5;
        border-radius: var(--radius);
        padding: 10px 12px;
        font-weight: 700;
        font-size: 13px;
        outline: none;
        background: white;
      }
      .input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(108,99,255,0.15); }
      @keyframes pulseRed { 0%{ transform: scale(1); opacity:1; } 50%{ transform: scale(1.08); opacity:0.85; } 100%{ transform: scale(1); opacity:1; } }
      @keyframes blink { 0%{ opacity: 0.25; } 50%{ opacity: 1; } 100%{ opacity: 0.25; } }
    `}</style>
  );
}

