export const ASSEMBLYAI_KEY = import.meta.env.VITE_ASSEMBLYAI_API_KEY;
export const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
export const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY;

export const STORAGE_KEYS = {
  meetings: "meeting_assistant_v1",
  team: "meeting_assistant_team",
  settings: "meeting_assistant_settings",
};

export const STATUS = {
  UPLOADED: "uploaded",
  TRANSCRIBING: "transcribing",
  TRANSCRIBED: "transcribed",
  GENERATING: "generating",
  NOTES_READY: "notes_ready",
  DONE: "done",
  ERROR: "error",
};

export const PRIORITY = { HIGH: "high", MEDIUM: "medium", LOW: "low" };

