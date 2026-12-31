// Runs TinyASR (WebAssembly) off the main thread, so the page stays responsive. Audio never leaves the browser.
// The calls follow include/tinyasr.h and the official web demo in github.com/dkaraush/tinyasr.
import { LANGUAGES, TINYASR_BASE, VAD_FILE, WASM_FILES, type Language, type WorkerReply, type WorkerRequest } from "./models";

type Ptr = number;
type Engine = {
  memory: WebAssembly.Memory;
  tinyasr_alloc(n: number): Ptr;
  tinyasr_dealloc(p: Ptr, n: number): void;
  tinyasr_load(asr: Ptr, asrLen: number, vad: Ptr, vadLen: number, err: Ptr, errLen: number): Ptr;
  tinyasr_file_new(model: Ptr, lang: Ptr, beam: number, err: Ptr, errLen: number): Ptr;
  tinyasr_file_push(file: Ptr, pcm: Ptr, n: number): void;
  tinyasr_file_finish(file: Ptr): void;
  tinyasr_file_next(file: Ptr): Ptr;
  tinyasr_file_free(file: Ptr): void;
};

const RATE = 16000;
const CACHE = "tinyasr-c2e03f2";
const reply = (message: WorkerReply) => postMessage(message);

let engine: Promise<Engine> | null = null;
const models = new Map<Language, Ptr>();

/** Downloads a file once; later visits read it from the browser cache. */
async function download(path: string, onProgress?: (megabytes: number) => void): Promise<ArrayBuffer> {
  const url = `${TINYASR_BASE}/${path}`;
  const cache = await caches.open(CACHE).catch(() => null); // unavailable in some private windows
  const hit = await cache?.match(url);
  if (hit) return hit.arrayBuffer();

  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`Could not download the speech model (${response.status}).`);
  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress?.(received / 1e6);
  }
  const blob = new Blob(chunks);
  await cache?.put(url, new Response(blob)).catch(() => {}); // a full disk only means downloading again
  return blob.arrayBuffer();
}

async function gunzip(data: ArrayBuffer) {
  const head = new Uint8Array(data, 0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return new Uint8Array(data); // already unpacked by the server
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function startEngine(): Promise<Engine> {
  let wasm = await download(WASM_FILES[0]);
  if (!WebAssembly.validate(wasm)) wasm = await download(WASM_FILES[1]); // browsers without relaxed SIMD
  const { instance } = await WebAssembly.instantiate(wasm, { env: { now: () => performance.now() / 1000 } });
  return instance.exports as unknown as Engine;
}

/** Copies bytes into the engine's memory. The caller frees them with tinyasr_dealloc. */
function put(x: Engine, bytes: Uint8Array): [Ptr, number] {
  const p = x.tinyasr_alloc(bytes.length);
  new Uint8Array(x.memory.buffer).set(bytes, p);
  return [p, bytes.length];
}

function readString(x: Engine, p: Ptr) {
  const memory = new Uint8Array(x.memory.buffer);
  return new TextDecoder().decode(memory.slice(p, memory.indexOf(0, p)));
}

/** Calls a constructor that reports failure through an error buffer. */
function create(x: Engine, make: (err: Ptr, errLen: number) => Ptr) {
  const err = x.tinyasr_alloc(512);
  new Uint8Array(x.memory.buffer)[err] = 0;
  const p = make(err, 512);
  const message = readString(x, err);
  x.tinyasr_dealloc(err, 512);
  if (!p) throw new Error(message || "Speech recognition could not start.");
  return p;
}

async function load(id: number, language: Language) {
  engine ??= startEngine();
  const x = await engine;
  let model = models.get(language);
  if (model) return { x, model };

  let shown = -1;
  const [asr, vad] = await Promise.all([
    download(LANGUAGES[language].file, (mb) => {
      if (Math.floor(mb) === shown) return;
      shown = Math.floor(mb);
      reply({ type: "status", id, message: `Downloading the speech model (first time only): ${shown} MB` });
    }).then(gunzip),
    download(VAD_FILE).then(gunzip),
  ]);
  const a = put(x, asr);
  const v = put(x, vad);
  model = create(x, (err, n) => x.tinyasr_load(a[0], a[1], v[0], v[1], err, n));
  x.tinyasr_dealloc(...a);
  x.tinyasr_dealloc(...v);
  models.set(language, model);
  return { x, model };
}

async function transcribe(id: number, language: Language, audio: Float32Array) {
  const { x, model } = await load(id, language);
  const lang = put(x, new TextEncoder().encode(`${language}\0`));
  const file = create(x, (err, n) => x.tinyasr_file_new(model, lang[0], 1, err, n)); // 1 = greedy, fastest
  x.tinyasr_dealloc(...lang);

  const words: string[] = [];
  const drain = () => {
    for (let p; (p = x.tinyasr_file_next(file)); ) {
      for (const word of JSON.parse(readString(x, p)) as { text: string }[]) words.push(word.text);
    }
  };
  const step = 5 * RATE;
  for (let from = 0; from < audio.length; from += step) {
    const chunk = audio.subarray(from, from + step);
    const p = x.tinyasr_alloc(chunk.length * 4);
    new Float32Array(x.memory.buffer, p, chunk.length).set(chunk);
    x.tinyasr_file_push(file, p, chunk.length);
    x.tinyasr_dealloc(p, chunk.length * 4);
    drain();
    reply({ type: "status", id, message: `Transcribing: ${Math.round((100 * Math.min(from + step, audio.length)) / audio.length)}%` });
  }
  x.tinyasr_file_finish(file);
  drain();
  x.tinyasr_file_free(file);
  return words.join(" ").trim();
}

// One job at a time: the engine is single threaded and a model must not be loaded twice.
let queue = Promise.resolve();
self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  queue = queue.then(async () => {
    try {
      if (data.type === "load") {
        await load(data.id, data.language);
        reply({ type: "done", id: data.id, text: "" });
      } else {
        reply({ type: "done", id: data.id, text: await transcribe(data.id, data.language, data.audio) });
      }
    } catch (e) {
      reply({ type: "error", id: data.id, message: e instanceof Error ? e.message : "Transcription failed." });
    }
  });
};
