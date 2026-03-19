import axios from "axios";
import { ASSEMBLYAI_KEY } from "../constants";

export async function uploadAudio(blob, onProgress) {
  return await new Promise((resolve, reject) => {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.assemblyai.com/v2/upload");
      xhr.setRequestHeader("authorization", ASSEMBLYAI_KEY);
      xhr.responseType = "json";
      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable) return;
        const pct = (e.loaded / e.total) * 100;
        if (typeof onProgress === "function") onProgress(pct);
      };
      xhr.onload = () => {
        const status = xhr.status;
        const data = xhr.response;
        if (status >= 200 && status < 300 && data?.upload_url) resolve(data.upload_url);
        else reject(new Error(data?.error || `Upload failed (${status})`));
      };
      xhr.onerror = () => reject(new Error("Upload failed (network error)"));
      xhr.send(blob);
    } catch (e) {
      reject(e);
    }
  });
}

export async function submitTranscript(uploadUrl) {
  try {
    const res = await axios.post(
      "https://api.assemblyai.com/v2/transcript",
      { audio_url: uploadUrl, speaker_labels: true },
      { headers: { authorization: ASSEMBLYAI_KEY, "content-type": "application/json" } }
    );
    const id = res?.data?.id;
    if (!id) throw new Error("Transcript job did not return an id.");
    return id;
  } catch (e) {
    const msg = e?.response?.data?.error || e?.message || "Failed to submit transcript";
    throw new Error(msg);
  }
}

export async function pollTranscript(transcriptId, onStatusUpdate) {
  let attempt = 0;
  let intervalId = null;

  const promise = new Promise((resolve, reject) => {
    intervalId = window.setInterval(async () => {
      attempt += 1;
      try {
        const res = await axios.get(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
          headers: { authorization: ASSEMBLYAI_KEY },
        });
        const status = res?.data?.status;
        if (typeof onStatusUpdate === "function") onStatusUpdate(attempt, status);
        if (status === "completed") {
          window.clearInterval(intervalId);
          resolve(res?.data?.text || "");
        } else if (status === "error") {
          window.clearInterval(intervalId);
          reject(new Error(res?.data?.error || "AssemblyAI returned status=error"));
        }
      } catch (e) {
        window.clearInterval(intervalId);
        reject(new Error(e?.response?.data?.error || e?.message || "Polling failed"));
      }
    }, 3000);
  });

  promise.intervalId = intervalId;
  return promise;
}

