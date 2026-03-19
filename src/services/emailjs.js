import { formatDate } from "../utils/formatDate";

export function initEmailJS(publicKey) {
  if (!publicKey) return;
  if (!window.emailjs?.init) throw new Error("EmailJS not loaded");
  window.emailjs.init(publicKey);
}

function escapeHtml(s) {
  return String(s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function priorityStyles(priority) {
  const p = String(priority || "").toLowerCase();
  if (p === "high") return { bg: "#FFEBEE", fg: "#C62828" };
  if (p === "medium") return { bg: "#FFF8E1", fg: "#F57F17" };
  return { bg: "#E8F5E9", fg: "#2E7D32" };
}

function buildSummaryHtml(summary) {
  const items = Array.isArray(summary) ? summary : [];
  return `<ul style="margin:0; padding-left:18px;">${
    items.length ? items.map((b) => `<li>${escapeHtml(b)}</li>`).join("") : `<li>(none)</li>`
  }</ul>`;
}

function buildTasksHtml(tasks) {
  const rows = Array.isArray(tasks) ? tasks : [];
  const header =
    `<table style="width:100%; border-collapse:collapse; font-family:Inter, system-ui, sans-serif;">` +
    `<thead><tr>` +
    `<th style="text-align:left; padding:10px 8px; border-bottom:1px solid #eee; font-size:12px; color:#666;">Priority</th>` +
    `<th style="text-align:left; padding:10px 8px; border-bottom:1px solid #eee; font-size:12px; color:#666;">Task</th>` +
    `<th style="text-align:left; padding:10px 8px; border-bottom:1px solid #eee; font-size:12px; color:#666;">Assignee</th>` +
    `</tr></thead><tbody>`;
  const body = rows.length
    ? rows
        .map((t) => {
          const pr = String(t?.priority || "low").toLowerCase();
          const s = priorityStyles(pr);
          const badge = `<span style="display:inline-block; padding:4px 10px; border-radius:999px; background:${s.bg}; color:${s.fg}; font-weight:700; font-size:12px;">${escapeHtml(
            pr.toUpperCase()
          )}</span>`;
          const task = escapeHtml(t?.task || "");
          const assignee = t?.assignee ? `@${escapeHtml(t.assignee)}` : "";
          return (
            `<tr>` +
            `<td style="padding:10px 8px; border-bottom:1px solid #f1f1f1;">${badge}</td>` +
            `<td style="padding:10px 8px; border-bottom:1px solid #f1f1f1; font-size:14px; color:#222;">${task}</td>` +
            `<td style="padding:10px 8px; border-bottom:1px solid #f1f1f1; font-size:14px; color:#666;">${escapeHtml(assignee)}</td>` +
            `</tr>`
          );
        })
        .join("")
    : `<tr><td colspan="3" style="padding:10px 8px; color:#666;">(none)</td></tr>`;
  return header + body + `</tbody></table>`;
}

export async function sendMeetingEmail(meeting, settings) {
  if (!window.emailjs?.send) throw new Error("EmailJS not loaded");
  if (!settings?.serviceId || !settings?.templateId) throw new Error("EmailJS Service ID / Template ID missing");
  if (!meeting) throw new Error("Meeting missing");

  const to_emails = (meeting.participants || []).map((p) => p.email).filter(Boolean).join(",");
  if (!to_emails) throw new Error("No recipient emails found");

  const summary_html = buildSummaryHtml(meeting.summary);
  const tasks_html = buildTasksHtml(meeting.tasks);

  await window.emailjs.send(settings.serviceId, settings.templateId, {
    to_emails,
    meeting_title: meeting.title,
    meeting_date: formatDate(meeting.created_at),
    summary_html,
    tasks_html,
    from_name: "Meeting Assistant – Sion Technology",
  });
}

