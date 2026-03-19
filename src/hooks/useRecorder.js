import { useCallback, useEffect, useMemo, useRef, useState } from "react";

function mmss(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(Math.floor(s % 60)).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function useRecorder() {
  const [recorderState, setRecorderState] = useState("idle");
  const [elapsed, setElapsed] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioURL, setAudioURL] = useState(null);
  const [barHeights, setBarHeights] = useState(() => new Array(8).fill(8));
  const [micError, setMicError] = useState(null);

  const streamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const intervalRef = useRef(null);
  const animFrameRef = useRef(null);

  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);

  const stopTimers = () => {
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    intervalRef.current = null;
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = null;
  };

  const cleanupStream = async () => {
    const stream = streamRef.current;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    mediaRecorderRef.current = null;
    try {
      if (audioCtxRef.current) await audioCtxRef.current.close();
    } catch {}
    audioCtxRef.current = null;
    analyserRef.current = null;
  };

  const startRecording = useCallback(async () => {
    try {
      setMicError(null);
      setAudioBlob(null);
      if (audioURL) URL.revokeObjectURL(audioURL);
      setAudioURL(null);
      setElapsed(0);
      setBarHeights(new Array(8).fill(8));

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContextCtor();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyserRef.current = analyser;
      src.connect(analyser);

      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size) chunksRef.current.push(e.data);
      };
      mr.start();

      intervalRef.current = window.setInterval(() => setElapsed((s) => s + 1), 1000);

      const tick = () => {
        const a = analyserRef.current;
        if (a) {
          const data = new Uint8Array(a.frequencyBinCount);
          a.getByteFrequencyData(data);
          const n = 8;
          const step = Math.floor(data.length / n) || 1;
          const out = [];
          for (let i = 0; i < n; i++) {
            const idx = Math.min(data.length - 1, i * step);
            const v = data[idx] / 255;
            const h = 8 + v * 56;
            out.push(Math.round(h));
          }
          setBarHeights(out);
        }
        animFrameRef.current = requestAnimationFrame(tick);
      };
      animFrameRef.current = requestAnimationFrame(tick);

      setRecorderState("recording");
    } catch {
      setMicError("Microphone access denied. Please allow microphone access in your browser settings.");
      setRecorderState("idle");
    }
  }, [audioURL]);

  const stopRecording = useCallback(async () => {
    try {
      stopTimers();
      const mr = mediaRecorderRef.current;
      if (mr && mr.state !== "inactive") mr.stop();
      await cleanupStream();
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      chunksRef.current = [];
      const url = URL.createObjectURL(blob);
      setAudioBlob(blob);
      setAudioURL(url);
      setRecorderState("stopped");
    } catch (e) {
      setMicError(e?.message || "Failed to stop recording");
      setRecorderState("idle");
    }
  }, []);

  const resetRecorder = useCallback(async () => {
    stopTimers();
    await cleanupStream();
    chunksRef.current = [];
    setElapsed(0);
    setAudioBlob(null);
    if (audioURL) URL.revokeObjectURL(audioURL);
    setAudioURL(null);
    setBarHeights(new Array(8).fill(8));
    setMicError(null);
    setRecorderState("idle");
  }, [audioURL]);

  useEffect(() => {
    return () => {
      stopTimers();
      cleanupStream();
      if (audioURL) URL.revokeObjectURL(audioURL);
    };
  }, [audioURL]);

  const elapsedLabel = useMemo(() => mmss(elapsed), [elapsed]);

  return {
    recorderState,
    elapsed,
    elapsedLabel,
    audioBlob,
    audioURL,
    barHeights,
    startRecording,
    stopRecording,
    resetRecorder,
    micError,
  };
}

