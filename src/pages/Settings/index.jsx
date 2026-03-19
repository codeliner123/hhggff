import React from "react";
import TeamTable from "./TeamTable";
import AddMemberForm from "./AddMemberForm";
import EmailJSConfig from "./EmailJSConfig";

export default function SettingsPage({ team, settings, onBack, addToast, onAddMember, onDeleteMember, onSaveEmailJS }) {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card" style={{ padding: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button className="btn btnOutline" onClick={onBack}>
            ← Back
          </button>
          <div style={{ fontWeight: 950, color: "#111" }}>Settings</div>
          <div style={{ width: 90 }} />
        </div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <div style={{ fontWeight: 950, color: "#111", marginBottom: 10 }}>Team</div>
        <TeamTable team={team} onDelete={onDeleteMember} />
        <div style={{ height: 12 }} />
        <AddMemberForm
          onAdd={(m) => {
            try {
              onAddMember(m);
              addToast("Team member added.", "success");
            } catch (e) {
              addToast(e?.message || "Failed to add member", "error");
            }
          }}
        />
      </div>

      <div className="card" style={{ padding: 16 }}>
        <EmailJSConfig
          settings={settings}
          onSave={(s) => {
            onSaveEmailJS(s);
            addToast("EmailJS settings saved.", "success");
          }}
        />
      </div>
    </div>
  );
}

