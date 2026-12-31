"use client";
import { useEffect, useRef, useState } from "react";
import { preload, transcribe } from "@/lib/speech/client";
import { LANGUAGES, type Language } from "@/lib/speech/models";

const MAX_RECORD_SECONDS = 10 * 60;
const time = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Record from the microphone or pick a recording; the transcript is handed to onText. */
export function VoiceInput({ onText, onBusyChange, disabled }: {
  onText: (text: string) => void; onBusyChange: (busy: boolean) => void; disabled?: boolean;
}) {
  const [language, setLanguage] = useState<Language>("en");
  const [phase, setPhase] = useState<"idle" | "starting" | "recording" | "transcribing">("idle");
  const [seconds, setSeconds] = useState(0);
  const [message, setMessage] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const alive = useRef(true);

  useEffect(() => {
    onBusyChange(phase !== "idle");
  }, [phase, onBusyChange]);

  // Leaving the view must release the microphone and discard the result.
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (recorder.current?.state === "recording") recorder.current.stop();
      onBusyChange(false);
    };
  }, [onBusyChange]);

  useEffect(() => {
    if (phase !== "recording") return;
    const started = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - started) / 1000);
      setSeconds(elapsed);
      if (elapsed >= MAX_RECORD_SECONDS && recorder.current?.state === "recording") recorder.current.stop();
    }, 500);
    return () => clearInterval(timer);
  }, [phase]);

  async function convert(audio: Blob) {
    setPhase("transcribing");
    try {
      const text = await transcribe(audio, language, (m) => alive.current && setMessage(m));
      if (!alive.current) return;
      if (text) onText(text);
      setMessage(text ? "Added to the box. Check names, numbers and dates before you continue." : "No speech was found in that audio.");
    } catch (e) {
      if (alive.current) setMessage(e instanceof Error ? e.message : "Transcription failed. Try again.");
    } finally {
      if (alive.current) setPhase("idle");
    }
  }

  async function record() {
    setPhase("starting");
    setMessage("");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mic = stream;
      if (!alive.current) return mic.getTracks().forEach((t) => t.stop());
      const chunks: Blob[] = [];
      const next = new MediaRecorder(mic);
      next.ondataavailable = (e) => chunks.push(e.data);
      next.onstop = () => {
        mic.getTracks().forEach((t) => t.stop());
        if (alive.current) void convert(new Blob(chunks, { type: next.mimeType }));
      };
      next.start();
      recorder.current = next;
      setSeconds(0);
      setPhase("recording");
      preload(language);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      if (!alive.current) return;
      setMessage("Could not use the microphone. Allow access in your browser, or upload a recording instead.");
      setPhase("idle");
    }
  }

  const idle = phase === "idle";
  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {phase === "recording" ? (
          <button type="button" onClick={() => recorder.current?.stop()} className="glass-button rounded-full px-4 py-2 font-semibold">
            <span aria-hidden="true" className="mr-2 inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
            Stop and transcribe ({time(seconds)})
          </button>
        ) : (
          <button type="button" disabled={disabled || !idle} onClick={record} className="glass-button-secondary rounded-full px-4 py-2 font-semibold">Record audio</button>
        )}
        <button type="button" disabled={disabled || !idle} onClick={() => picker.current?.click()} className="glass-button-secondary rounded-full px-4 py-2 font-semibold">Upload a recording</button>
        <input ref={picker} type="file" accept="audio/*,video/*,.opus,.ogg,.m4a,.amr" hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = ""; // so the same file can be picked again
            if (file) void convert(file);
          }} />
        <select aria-label="Spoken language" value={language} disabled={!idle} onChange={(e) => setLanguage(e.target.value as Language)}
          className="glass-input rounded-full px-3 py-2">
          {Object.entries(LANGUAGES).map(([code, l]) => <option key={code} value={code}>{l.label}</option>)}
        </select>
      </div>
      <p role="status" className="mt-2 text-sm text-[#526d73]">{message}</p>
    </div>
  );
}
