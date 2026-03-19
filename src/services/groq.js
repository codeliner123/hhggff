import axios from "axios";
import { GROQ_KEY } from "../constants";

const PROMPT =
  "You are a meeting notes assistant. Return ONLY a valid JSON object.\n" +
  "No markdown. No backticks. No explanation. Exact structure:\n" +
  "{\n" +
  '  "summary": ["bullet 1", "bullet 2", "bullet 3"],\n' +
  '  "tasks": [\n' +
  "    {\n" +
  '      "task": "clear action item",\n' +
  '      "assignee": "name from participants or null",\n' +
  '      "priority": "low" | "medium" | "high"\n' +
  "    }\n" +
  "  ]\n" +
  "}\n" +
  "Participants: <participantNames>\n" +
  "Transcript: <transcript>";

function buildPrompt(transcript, participantNames) {
  const names = Array.isArray(participantNames) ? participantNames.filter(Boolean).join(", ") : String(participantNames || "");
  return PROMPT.replace("<participantNames>", names || "(none)").replace("<transcript>", String(transcript || ""));
}

function parseJsonStrict(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) return JSON.parse(raw.slice(start, end + 1));
    throw new Error("Failed to parse notes");
  }
}

export async function generateNotesGroq(transcript, participantNames) {
  if (!GROQ_KEY) throw new Error("Missing GROQ API key (VITE_GROQ_API_KEY)");
  const prompt = buildPrompt(transcript, participantNames);

  try {
    const res = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",
        temperature: 0.3,
        max_tokens: 1024,
        messages: [
          { role: "system", content: "You output only valid JSON." },
          { role: "user", content: prompt },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const text = res?.data?.choices?.[0]?.message?.content || "";
    return parseJsonStrict(text);
  } catch (e) {
    const status = e?.response?.status;
    const data = e?.response?.data;
    const details = data ? ` — ${typeof data === "string" ? data : JSON.stringify(data)}` : "";
    throw new Error(`Groq request failed (${status || "network"})${details}`);
  }
}

