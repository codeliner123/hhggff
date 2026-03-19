import React, { useEffect, useMemo, useRef, useState } from "react";
import TerminalLog from "../../components/TerminalLog";
import ProgressBar from "../../components/ProgressBar";
import { STATUS } from "../../constants";
import { uploadAudio, submitTranscript, pollTranscript } from "../../services/assemblyai";
import { generateNotes, generateLocalNotes } from "../../services/gemini";
import { generateNotesGroq } from "../../services/groq";
import { generateEmailHTML } from "../../utils/generateEmailHTML";

function dataUrlToBlob(dataUrl) {
  const [meta, b64] = String(dataUrl || "").split(",");
  const mimeMatch = /data:([^;]+);base64/.exec(meta || "");
  const mime = mimeMatch ? mimeMatch[1] : "application/octet-stream";
  const bin = atob(b64 || "");
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export default function PipelinePanel({ meeting, onUpdate, addToast }) {
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState(() => (Array.isArray(meeting.logs) ? meeting.logs : []));
  const intervalRef = useRef(null);

  useEffect(() => {
    setLogs(Array.isArray(meeting.logs) ? meeting.logs : []);
  }, [meeting.logs]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, []);

  const canRun = useMemo(() => !isRunning && (meeting.status === STATUS.UPLOADED || meeting.status === STATUS.ERROR), [isRunning, meeting.status]);

  const addLog = (line) => {
    setLogs((prev) => {
      const next = [...(Array.isArray(prev) ? prev : []), line];
      onUpdate(meeting.id, { logs: next });
      return next;
    });
  };

  const runPipeline = async () => {
    try {
      setIsRunning(true);
      onUpdate(meeting.id, { logs: [], uploadProgress: 0 });
      setLogs([]);

      const blob = dataUrlToBlob(meeting.audioDataUrl);
      addLog("📤 Uploading audio to AssemblyAI...");
      onUpdate(meeting.id, { status: STATUS.TRANSCRIBING });

      const uploadUrl = await uploadAudio(blob, (pct) => onUpdate(meeting.id, { uploadProgress: pct }));
      addLog("✅ Upload complete.");

      addLog("🎙 Submitting transcription job...");
      const transcriptId = await submitTranscript(uploadUrl);

      addLog("⟳ Polling for transcript...");
      const p = pollTranscript(transcriptId, (attempt, status) => addLog(`⟳ Polling... attempt ${attempt} (${status})`));
      intervalRef.current = p.intervalId;
      const text = await p;
      onUpdate(meeting.id, { transcript: text, status: STATUS.TRANSCRIBED });
      addLog("✅ Transcript ready.");

      addLog("🧠 Generating notes...");
      onUpdate(meeting.id, { status: STATUS.GENERATING });
      const names = (meeting.participants || []).map((p2) => p2.name).filter(Boolean);
      let notes = null;
      try {
        addLog("⚡ Groq: generating JSON notes...");
        notes = await generateNotesGroq(text, names);
        addLog("✅ Groq notes generated.");
      } catch (e) {
        addLog(`⚠ Groq failed. Trying Gemini...`);
        try {
          notes = await generateNotes(text, names);
          addLog("✅ Gemini notes generated.");
        } catch (e2) {
          if (e2?.code === "GEMINI_QUOTA_LIMIT_0") {
            addLog("⚠ Gemini quota is disabled (limit=0). Using local notes fallback.");
            addToast("Gemini quota blocked. Using local notes fallback.", "info");
            notes = generateLocalNotes(text, names);
          } else {
            throw e2;
          }
        }
      }
      const emailHTML = generateEmailHTML(meeting, notes);
      onUpdate(meeting.id, {
        summary: Array.isArray(notes.summary) ? notes.summary : [],
        tasks: Array.isArray(notes.tasks) ? notes.tasks : [],
        emailHTML,
        status: STATUS.NOTES_READY,
      });
      addLog("✅ Notes generated.");
      addToast("Notes ready! Review and send email.", "success");
    } catch (err) {
      addLog(`❌ Error: ${err?.message || "Unknown error"}`);
      onUpdate(meeting.id, { status: STATUS.ERROR });
      addToast(err?.message || "Pipeline failed", "error");
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontWeight: 950, color: "#111" }}>Pipeline</div>
        <button className="btn btnPrimary" disabled={!canRun} onClick={runPipeline}>
          {isRunning ? "Running..." : "▶ Run Pipeline"}
        </button>
      </div>
      <TerminalLog logs={logs} isRunning={isRunning} />
      <div style={{ height: 10 }} />
      <ProgressBar percent={meeting.uploadProgress || 0} visible={isRunning || (meeting.uploadProgress || 0) > 0} />
    </div>
  );
}

