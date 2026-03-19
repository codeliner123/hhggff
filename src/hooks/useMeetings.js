import { useCallback, useEffect, useState } from "react";
import { STATUS } from "../constants";
import { loadMeetings, saveMeetings } from "../store/storage";

function nowISO() {
  return new Date().toISOString();
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    try {
      const r = new FileReader();
      r.onerror = () => reject(new Error("Failed to read audio file"));
      r.onload = () => resolve(String(r.result || ""));
      r.readAsDataURL(file);
    } catch (e) {
      reject(e);
    }
  });
}

export default function useMeetings() {
  const [meetings, setMeetings] = useState(() => {
    const m = loadMeetings();
    return Array.isArray(m) ? m : [];
  });

  useEffect(() => {
    saveMeetings(meetings);
  }, [meetings]);

  const addMeeting = useCallback(async ({ file, title, participants }) => {
    if (!file) throw new Error("Audio file is required");
    if (!title || !String(title).trim()) throw new Error("Title is required");
    if (!Array.isArray(participants) || participants.length === 0) throw new Error("Select at least one participant");

    const audioDataUrl = await fileToDataUrl(file);
    const id = String(Date.now());
    const meeting = {
      id,
      title: String(title).trim(),
      fileName: file.name || "audio",
      status: STATUS.UPLOADED,
      participants: participants.map((p) => ({ name: p.name, email: p.email, role: p.role || "" })),
      transcript: null,
      summary: null,
      tasks: null,
      emailHTML: null,
      uploadProgress: 0,
      logs: [],
      created_at: nowISO(),
      audioDataUrl,
      audioMimeType: file.type || "audio/*",
    };
    setMeetings((prev) => [meeting, ...(Array.isArray(prev) ? prev : [])]);
    return meeting;
  }, []);

  const updateMeeting = useCallback((id, patch) => {
    setMeetings((prev) =>
      (Array.isArray(prev) ? prev : []).map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
  }, []);

  const deleteMeeting = useCallback((id) => {
    setMeetings((prev) => (Array.isArray(prev) ? prev.filter((m) => m.id !== id) : []));
  }, []);

  return { meetings, addMeeting, updateMeeting, deleteMeeting };
}

