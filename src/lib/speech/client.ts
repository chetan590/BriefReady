// Main-thread side of speech-to-text: decodes audio and talks to the worker.
import type { Language, WorkerReply, WorkerRequest } from "./models";

const RATE = 16000;
export const MAX_AUDIO_MINUTES = 20;

type Job = { resolve: (text: string) => void; reject: (e: Error) => void; onStatus?: (message: string) => void };
let worker: Worker | null = null;
let nextId = 0;
const jobs = new Map<number, Job>();

/** After a crash, the next call starts a fresh worker. */
function reset(message: string) {
  worker?.terminate();
  worker = null;
  jobs.forEach((job) => job.reject(new Error(message)));
  jobs.clear();
}

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
    const job = jobs.get(data.id);
    if (!job) return;
    if (data.type === "status") return job.onStatus?.(data.message);
    if (data.type === "error") return reset(data.message);
    jobs.delete(data.id);
    job.resolve(data.text);
  };
  worker.onerror = () => reset("Speech recognition stopped unexpectedly. Try again.");
  return worker;
}

type Without<T> = T extends unknown ? Omit<T, "id"> : never;
function send(request: Without<WorkerRequest>, onStatus?: Job["onStatus"], transfer: Transferable[] = []) {
  return new Promise<string>((resolve, reject) => {
    const id = ++nextId;
    jobs.set(id, { resolve, reject, onStatus });
    getWorker().postMessage({ ...request, id }, transfer);
  });
}

/** Downloads and loads the model early, e.g. while the user is still talking. */
export function preload(language: Language) {
  send({ type: "load", language }).catch(() => {}); // transcribe() reports the problem if it persists
}

/** Any audio or video the browser can play, converted to what TinyASR expects: 16 kHz mono. */
async function decode(source: Blob) {
  const context = new AudioContext();
  let decoded: AudioBuffer;
  try {
    decoded = await context.decodeAudioData(await source.arrayBuffer());
  } catch {
    throw new Error("This browser could not read that audio. Try an MP3, WAV or M4A file.");
  } finally {
    void context.close();
  }
  if (decoded.duration > MAX_AUDIO_MINUTES * 60) throw new Error(`Use a recording shorter than ${MAX_AUDIO_MINUTES} minutes.`);
  const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * RATE), RATE);
  const node = offline.createBufferSource();
  node.buffer = decoded;
  node.connect(offline.destination);
  node.start();
  return (await offline.startRendering()).getChannelData(0).slice();
}

export async function transcribe(source: Blob, language: Language, onStatus: (message: string) => void) {
  onStatus("Reading the audio...");
  const audio = await decode(source);
  onStatus("Preparing the speech model...");
  return send({ type: "transcribe", language, audio }, onStatus, [audio.buffer]);
}
