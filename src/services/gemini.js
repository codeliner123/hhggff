import axios from "axios";
import { GEMINI_KEY } from "../constants";

const PROMPT_TEMPLATE =
  "You are a meeting notes assistant. Return ONLY a valid JSON object.\n" +
  "   No markdown. No backticks. No explanation. Exact structure:\n" +
  "   {\n" +
  '     "summary": ["bullet 1", "bullet 2", "bullet 3"],\n' +
  '     "tasks": [\n' +
  "       {\n" +
  '         "task": "clear action item",\n' +
  '         "assignee": "name from participants or null",\n' +
  '         "priority": "low" | "medium" | "high"\n' +
  "       }\n" +
  "     ]\n" +
  "   }\n" +
  "   Participants: <participantNames joined by comma>\n" +
  "   Transcript: <transcript>";

const MODEL_FALLBACKS = ["gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-2.0-flash", "gemini-flash-latest"];

function buildPrompt(transcript, participantNames) {
  const names = Array.isArray(participantNames) ? participantNames.filter(Boolean).join(", ") : String(participantNames || "");
  return PROMPT_TEMPLATE.replace("<participantNames joined by comma>", names || "(none)").replace("<transcript>", String(transcript || ""));
}

export function generateLocalNotes(transcript, participantNames) {
  const text = String(transcript || "").replace(/\s+/g, " ").trim();
  const names = Array.isArray(participantNames) ? participantNames.filter(Boolean) : [];
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const summary = [];
  for (const s of sentences) {
    if (summary.length >= 3) break;
    if (s.length < 20) continue;
    summary.push(s.slice(0, 220));
  }
  while (summary.length < 3) summary.push("No additional summary points detected.");

  const taskPatterns = [
    /\b(action item|todo|to do)\b[:\-]?\s*(.+)$/i,
    /\b(we should|we need to|please|let's|lets)\b\s+(.+)$/i,
    /\b(follow up|send|share|schedule|review|fix|update|create|draft|prepare|investigate|confirm|finalize)\b\s+(.+)$/i,
  ];

  const tasks = [];
  for (const s of sentences) {
    if (tasks.length >= 10) break;
    let taskText = null;
    for (const re of taskPatterns) {
      const m = re.exec(s);
      if (m) {
        taskText = (m[2] || m[1] || "").trim();
        break;
      }
    }
    if (!taskText) continue;
    taskText = taskText.replace(/^(to\s+)?/i, "").trim();
    if (!taskText || taskText.length < 8) continue;

    let assignee = null;
    for (const n of names) {
      const r = new RegExp(`\\b${String(n).replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}\\b`, "i");
      if (r.test(s)) {
        assignee = n;
        break;
      }
    }

    const pr = /\burgent|asap|high priority|today\b/i.test(s) ? "high" : /\bsoon|this week|important\b/i.test(s) ? "medium" : "low";
    tasks.push({ task: taskText.slice(0, 260), assignee: assignee || null, priority: pr });
  }

  return { summary, tasks };
}

function tryParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(raw.slice(start, end + 1));
    }
    throw new Error("Failed to parse notes");
  }
}

export async function generateNotes(transcript, participantNames) {
  const prompt = buildPrompt(transcript, participantNames);
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
  };

  let lastErr = null;
  for (const model of MODEL_FALLBACKS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_KEY)}`;
    try {
      const res = await axios.post(url, body, { headers: { "Content-Type": "application/json" } });
      const raw = res?.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return tryParse(raw);
    } catch (e) {
      const status = e?.response?.status;
      const data = e?.response?.data;
      lastErr = e;

      if (status === 404) continue;

      if (status === 429) {
        const msg = data?.error?.message || "Quota exceeded";
        const limit0 = /\blimit:\s*0\b/i.test(msg);
        if (limit0) {
          const err = new Error(
            `Gemini quota/billing blocked (429, limit=0) for ${model}. ` +
              `Your API key/project currently has no free-tier quota enabled. ` +
              `Enable billing/quota for the Gemini API key, or swap to a key with quota.`
          );
          err.code = "GEMINI_QUOTA_LIMIT_0";
          err.details = data;
          throw err;
        }
        const retryDelay = data?.error?.details?.find?.((d) => d?.["@type"]?.includes("RetryInfo"))?.retryDelay || null;
        const err = new Error(`Gemini rate-limited (429) for ${model}${retryDelay ? ` — retry after ${retryDelay}` : ""}`);
        err.code = "GEMINI_RATE_LIMIT";
        err.details = data;
        throw err;
      }

      const details = data ? ` — ${typeof data === "string" ? data : JSON.stringify(data)}` : "";
      throw new Error(`Gemini request failed (${status || "network"}) for ${model}${details}`);
    }
  }

  const status = lastErr?.response?.status;
  const data = lastErr?.response?.data;
  const details = data ? ` — ${typeof data === "string" ? data : JSON.stringify(data)}` : "";
  if (status === 429) {
    return generateLocalNotes(transcript, participantNames);
  }
  throw new Error(`Gemini model not found (404). Tried: ${MODEL_FALLBACKS.join(", ")}${status ? ` (last status ${status})` : ""}${details}`);
}

