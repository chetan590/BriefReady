"use client";
import { useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { FeasibilityCheck, ScoreCard } from "@/components/Feasibility";
import { ItemRow } from "@/components/ItemRow";
import { Output } from "@/components/Output";
import { SampleDialog } from "@/components/SampleDialog";
import { Source } from "@/components/Source";
import { VoiceInput } from "@/components/VoiceInput";
import type { Report } from "@/lib/feasibility";
import { toBrief, toChecklist, toQuestions } from "@/lib/export";
import { MAX_CHARS, STATUSES, type Analysis, type Item, type Status } from "@/lib/types";
import { merge } from "@/lib/verify";

const TABS = ["Review", "Brief", "Checklist", "Questions"] as const;
type Tab = (typeof TABS)[number];
type Saved = { sources: string[]; result: Analysis; drafts: Partial<Record<Tab, string>>; report?: Report; sessionId?: string };
type Check = { sources: string[]; report: Report; sessionId?: string };
const addTranscript = (current: string, text: string) => (current.trim() ? `${current.trimEnd()}\n\n${text}` : text);
type SavedBrief = { id: string; title: string; updatedAt: string; sources: string[]; analysis: Analysis; feasibility?: Report };
const KEY = "briefready:v1";
const SAVED_IDS_KEY = "briefready:sessions:v1";

// Typing is capped by maxLength, but a long transcript can go over.
function TooLong({ text }: { text: string }) {
  if (text.length <= MAX_CHARS) return null;
  return <p role="alert" className="mt-2 text-sm font-semibold text-[#68400d]">This is {text.length - MAX_CHARS} characters over the {MAX_CHARS} limit. Shorten it to continue.</p>;
}

export default function Page() {
  const [input, setInput] = useState("");
  const [sampleOpen, setSampleOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [saved, setSaved] = useState<Saved | null>(null);
  const [tab, setTab] = useState<Tab>("Review");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [active, setActive] = useState<string | null>(null);
  const [check, setCheck] = useState<Check | null>(null);
  const [busy, setBusy] = useState(false);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [savedBriefs, setSavedBriefs] = useState<SavedBrief[]>([]);
  const [savedBriefsLoading, setSavedBriefsLoading] = useState(false);
  const requestInputRef = useRef<HTMLTextAreaElement>(null);

  async function refreshSavedBriefs(ids: string[]) {
    if (!ids.length) {
      setSavedBriefs([]);
      return;
    }
    setSavedBriefsLoading(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionIds: ids }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSavedBriefs(data.sessions);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Saved briefs are unavailable right now.");
    } finally {
      setSavedBriefsLoading(false);
    }
  }

  useEffect(() => {
    const textarea = requestInputRef.current;
    if (!textarea) return;
    textarea.style.height = "180px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, window.innerHeight * 0.45)}px`;
  }, [input]);

  useEffect(() => {
    let ids: string[] = [];
    try {
      const raw = localStorage.getItem(KEY);
      const current = raw ? JSON.parse(raw) as Saved : null;
      if (current) setSaved(current);
      const storedIds = JSON.parse(localStorage.getItem(SAVED_IDS_KEY) || "[]");
      ids = Array.isArray(storedIds) ? storedIds.filter((id): id is string => typeof id === "string") : [];
      if (current?.sessionId && !ids.includes(current.sessionId)) ids.unshift(current.sessionId);
      ids = ids.slice(0, 100);
      localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
    } catch {}
    void refreshSavedBriefs(ids);
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { saved ? localStorage.setItem(KEY, JSON.stringify(saved)) : localStorage.removeItem(KEY); } catch {}
  }, [saved, loaded]);

  async function assess(sources: string[], sessionId?: string) {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/feasibility", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sources, sessionId }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCheck({ sources, report: data, sessionId: data.sessionId });
      setError(data.storageWarning ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally { setBusy(false); }
  }

  async function run(sources: string[], report?: Report, sessionId?: string) {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sources, sessionId }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.sessionId) {
        let ids: string[] = [];
        try {
          const stored = JSON.parse(localStorage.getItem(SAVED_IDS_KEY) || "[]");
          ids = Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
          if (!ids.includes(data.sessionId)) ids.unshift(data.sessionId);
          ids = ids.slice(0, 100);
          localStorage.setItem(SAVED_IDS_KEY, JSON.stringify(ids));
        } catch {
          ids = [data.sessionId];
        }
        void refreshSavedBriefs(ids);
      }
      setSaved((prev) => ({
        sources,
        result: { title: data.title, items: prev ? merge(prev.result.items, data.items) : data.items },
        drafts: {},
        report, // a new client reply makes the old score out of date
        sessionId: data.sessionId,
      }));
      setError(data.storageWarning ?? "");
      setReply("");
      setCheck(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally { setBusy(false); }
  }

  const setItems = (fn: (items: Item[]) => Item[]) =>
    setSaved((s) => s && { ...s, result: { ...s.result, items: fn(s.result.items) } });

  function pick(id: string) {
    setActive(id); setTab("Review"); setFilter("all");
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "center", behavior: "smooth" }), 0);
  }

  function addItem() {
    const id = `u${Date.now()}`;
    setItems((items) => [{ id, category: "feature", status: "unclear", topic: "New item", text: "", quote: "", reason: "", question: "", priority: 2, edited: true }, ...items]);
    setFilter("all");
  }

  const items = saved?.result.items ?? [];
  const generated = saved && { Brief: toBrief(saved.result), Checklist: toChecklist(saved.result), Questions: toQuestions(saved.result) };
  const startNewRequest = () => { setSaved(null); setCheck(null); setInput(""); setError(""); };
  const openSavedBrief = (id: string) => {
    const brief = savedBriefs.find((entry) => entry.id === id);
    if (!brief) return;
    setSaved({ sources: brief.sources, result: brief.analysis, drafts: {}, report: brief.feasibility, sessionId: brief.id });
    setCheck(null);
    setInput("");
    setReply("");
    setTab("Review");
    setFilter("all");
    setActive(null);
    setError("");
  };

  return (
    <main className="glass-page min-h-screen text-[#123640] [color-scheme:light]">
      <Navbar variant="workspace" hasOpenRequest={!!(saved || check)} onStartNewRequest={startNewRequest} savedBriefs={savedBriefs} savedBriefsLoading={savedBriefsLoading} onOpenSavedBrief={openSavedBrief} />
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-24">
      {error && <p role="alert" className="glass-highlight mb-4 rounded-xl p-3">{error}</p>}

      {!saved && check ? (
        <FeasibilityCheck key={check.sources.length} report={check.report} busy={busy}
          canReply={check.sources.length < 8}
          onContinue={() => run(check.sources, check.report.score ? check.report : undefined, check.sessionId)}
          onReply={(text) => assess([...check.sources, text], check.sessionId)} />
      ) : !saved ? (
        <section className="grid items-start gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14">
          <div>
            <h2 className="max-w-2xl font-serif text-4xl leading-[1.08] md:text-[56px]">Know what the client asked for, and what they did not.</h2>
            <p className="mb-6 mt-5 max-w-xl text-lg leading-relaxed text-[#3f5f66]">Paste a client message. Get a clear brief with confirmed details, open questions, and next steps.</p>
            <div className="glass-panel rounded-3xl p-4 sm:p-5">
              <textarea
                ref={requestInputRef}
                aria-label="Project request"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={MAX_CHARS}
                rows={5}
                placeholder="Paste the email or chat message here, or add a voice recording"
                className="glass-input min-h-[180px] max-h-[45vh] w-full resize-none rounded-2xl p-4 font-serif text-lg leading-7"
              />
              <VoiceInput disabled={busy} onBusyChange={setVoiceBusy} onText={(t) => setInput((v) => addTranscript(v, t))} />
              <TooLong text={input} />
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button disabled={busy || voiceBusy || !input.trim() || input.length > MAX_CHARS} onClick={() => assess([input.trim()])}
                  className="glass-button rounded-full px-5 py-3 font-semibold">{busy ? "Checking request..." : "Check this request"}</button>
                <button type="button" aria-haspopup="dialog" onClick={() => setSampleOpen(true)} className="glass-button-secondary rounded-full px-4 py-3 text-sm font-semibold">Use a sample request</button>
              </div>
            </div>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#526d73]">Audio is transcribed on your device and is not uploaded. The text of your request is analyzed by Gemini or Groq. Your latest brief is saved in this browser and may also be stored in the configured workspace database.</p>
          </div>

          <aside className="glass-panel rounded-3xl p-6 sm:p-8" aria-label="Sample result">
            <p className="mb-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#526d73]">Sample result</p>
            <p className="font-serif text-lg leading-8 text-[#123640]">
              We need <span className="sample-confirmed">a website for our bakery</span> with <span className="sample-confirmed">a menu</span> and <span className="sample-unclear">online ordering</span>. Could you have it ready by <span className="sample-unclear">late summer</span>? We will send <span className="sample-unclear">photos next week</span>.
            </p>
            <div className="mt-7 border-t border-[#16697a]/15 pt-5">
              <h3 className="font-semibold">Two questions to ask</h3>
              <ol className="mt-3 space-y-3 text-sm leading-relaxed text-[#3f5f66]">
                <li className="flex gap-3"><span className="font-semibold text-[#16697a]">01</span><span>Should customers pay online, or only place orders?</span></li>
                <li className="flex gap-3"><span className="font-semibold text-[#16697a]">02</span><span>What date do you need the website to launch?</span></li>
              </ol>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#16697a]/15 pt-4 text-xs text-[#526d73]">
              <span><span className="sample-confirmed">Confirmed</span></span>
              <span><span className="sample-unclear">Needs clarification</span></span>
            </div>
          </aside>
        </section>
      ) : (
        <>
        {saved.report?.score && <div className="mb-6"><ScoreCard score={saved.report.score} /></div>}
        <div className="grid gap-6 lg:grid-cols-[2fr_3fr] items-start">
          <aside className="glass-panel rounded-2xl p-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] overflow-auto">
            <h2 className="font-bold mb-2">Original request</h2>
            {saved.sources.map((s, n) => (
              <div key={n} className={n ? "mt-4 border-t border-[#cbd9d8] pt-3" : ""}>
                {n > 0 && <p className="text-sm font-semibold">Client follow-up {n}</p>}
                <Source text={s} items={items} active={active} onPick={pick} />
              </div>
            ))}
            <label className="mt-6 block text-sm font-semibold">
              Client replied? Paste it here
              <textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength={MAX_CHARS} rows={3}
                className="glass-input mt-1 w-full rounded-xl p-2 font-serif font-normal" />
            </label>
            <VoiceInput disabled={busy || saved.sources.length >= 8} onBusyChange={setVoiceBusy} onText={(t) => setReply((v) => addTranscript(v, t))} />
            <TooLong text={reply} />
            <button disabled={busy || voiceBusy || !reply.trim() || reply.length > MAX_CHARS || saved.sources.length >= 8} onClick={() => run([...saved.sources, reply.trim()], undefined, saved.sessionId)}
              className="glass-button-secondary mt-2 rounded-full px-4 py-1.5 font-semibold">{busy ? "Updating..." : "Update brief"}</button>
            <p className="mt-2 text-sm text-[#526d73]">Items you edited are kept. Edits to the brief, checklist and question text are rebuilt.</p>
          </aside>

          <section id="saved-brief" className="glass-panel rounded-2xl min-w-0 overflow-hidden">
            <nav className="flex flex-wrap border-b border-[#cbd9d8]">
              {TABS.map((t) => (
                <button key={t} aria-current={tab === t} onClick={() => setTab(t)}
                  className={`${tab === t ? "glass-button" : "glass-button-secondary"} mx-1 my-1 rounded-xl px-4 py-2 font-semibold`}>{t}</button>
              ))}
            </nav>
            {tab === "Review" ? (
              <>
                <div className="flex flex-wrap gap-2 p-3 border-b border-[#cbd9d8] text-sm">
                  {(["all", ...STATUSES] as const).map((s) => (
                    <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}
                      className={`${filter === s ? "glass-button" : "glass-button-secondary"} rounded-full px-3 py-1 capitalize`}>
                      {s} {s === "all" ? items.length : items.filter((i) => i.status === s).length}
                    </button>
                  ))}
                  <button onClick={addItem} className="glass-button-secondary ml-auto rounded-full px-3 py-1 font-semibold">Add item</button>
                </div>
                <ul>
                  {items.filter((i) => filter === "all" || i.status === filter).map((i) => (
                    <ItemRow key={i.id} item={i} active={active === i.id} onFocus={() => setActive(i.id)}
                      onChange={(patch) => setItems((all) => all.map((x) => x.id === i.id ? { ...x, ...patch, edited: true } : x))}
                      onDelete={() => setItems((all) => all.filter((x) => x.id !== i.id))} />
                  ))}
                </ul>
              </>
            ) : (
              <Output key={tab} label={tab} generated={generated![tab]} draft={saved.drafts[tab]}
                onDraft={(v) => setSaved((s) => s && { ...s, drafts: { ...s.drafts, [tab]: v } })} />
            )}
          </section>
        </div>
        </>
      )}
      </div>
      <SampleDialog open={sampleOpen} onClose={() => setSampleOpen(false)} onSelect={setInput} />
    </main>
  );
}