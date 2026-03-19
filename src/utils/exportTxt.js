import { formatDate } from "./formatDate";

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function exportTxt(meeting) {
  const title = meeting?.title || "Untitled";
  const date = formatDate(meeting?.created_at);
  const participants = Array.isArray(meeting?.participants) ? meeting.participants : [];
  const participantsLine = participants.map((p) => `${p?.name || "Unknown"} (${p?.email || "no-email"})`).join(", ");

  const summary = Array.isArray(meeting?.summary) ? meeting.summary : [];
  const tasks = Array.isArray(meeting?.tasks) ? meeting.tasks : [];
  const transcript = meeting?.transcript || "";

  const content =
    `MEETING NOTES — ${title}\n` +
    `Date: ${date}\n` +
    `Participants: ${participantsLine}\n` +
    `══════════════════════════════════════\n\n` +
    `SUMMARY\n` +
    (summary.length ? summary.map((b) => `• ${b}`).join("\n") : "• (none)") +
    `\n\nACTION ITEMS\n` +
    (tasks.length
      ? tasks
          .map((t) => {
            const pr = String(t?.priority || "low").toUpperCase();
            const task = t?.task || "";
            const assignee = t?.assignee ? ` → @${t.assignee}` : "";
            return `[${pr}]   ${task}${assignee}`;
          })
          .join("\n")
      : "(none)") +
    `\n\nTRANSCRIPT\n` +
    transcript;

  const safe = title.replaceAll(/[^\w\-]+/g, "_").slice(0, 48);
  downloadTextFile(`meeting-notes-${safe}.txt`, content);
}

