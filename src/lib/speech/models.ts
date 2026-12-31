// Where TinyASR is downloaded from, and which languages the app offers.
// Pinned to one commit, so an upstream change can never alter what your users run.
// To self-host, copy the files listed below into a folder with the same layout and set NEXT_PUBLIC_TINYASR_BASE.
export const TINYASR_BASE =
  process.env.NEXT_PUBLIC_TINYASR_BASE ??
  "https://raw.githubusercontent.com/dkaraush/tinyasr/c2e03f26442ab2e4b9e14c3919a85eede2f86d84";

export const WASM_FILES = ["web/tinyasr-relaxed.wasm", "web/tinyasr.wasm"] as const; // fast build, then fallback
export const VAD_FILE = "models/silero_vad.onnx.gz";

// Each model is a one-time download of about 33 MB. More languages: see the TinyASR README.
export const LANGUAGES = {
  en: { label: "English", file: "models/en-ru-uk.tzf.gz" },
  hi: { label: "Hindi", file: "models/hi-mr-ur.tzf.gz" },
} as const;
export type Language = keyof typeof LANGUAGES;

export type WorkerRequest =
  | { type: "load"; id: number; language: Language }
  | { type: "transcribe"; id: number; language: Language; audio: Float32Array };
export type WorkerReply =
  | { type: "status"; id: number; message: string }
  | { type: "done"; id: number; text: string }
  | { type: "error"; id: number; message: string };
