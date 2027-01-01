"use client";

import { useEffect, useState } from "react";
import { band, EMAIL_SUBJECT, QUESTIONS, toEmail, type Report, type Score } from "@/lib/feasibility";
import { MAX_CHARS } from "@/lib/types";

const RATING_COLOURS = ["#ffa62b", "#e99622", "#489fb5", "#237f91", "#16697a"];

function Rating({ label, value, reason }: { label: string; value: number; reason: string }) {
  return (
    <div>
      <p className="font-semibold">{label}: {value}/5</p>
      <div className="my-2 flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="h-2 flex-1 rounded-full" style={{ background: n <= value ? RATING_COLOURS[value - 1] : "#cbd9d8" }} />
        ))}
      </div>
      <p className="text-sm text-[#526d73]">{reason}</p>
    </div>
  );
}

function ScoreDetails({ score }: { score: Score }) {
  const { label, colour } = band(score.overall);
  return (
    <div className="p-6">
      <div className="flex flex-wrap items-center gap-6">
        <div className="relative h-32 w-32 shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" fill="none" strokeWidth="9" aria-hidden="true">
            <circle cx="50" cy="50" r="42" stroke="#cbd9d8" />
            <circle cx="50" cy="50" r="42" pathLength="100" stroke={colour} strokeDasharray={`${score.overall} 100`} />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-4xl font-bold">{score.overall}</span>
        </div>
        <div className="min-w-60 flex-1">
          <p className="text-2xl font-bold" style={{ color: colour }}>{label}</p>
          <p className="mt-1">{score.summary}</p>
          <p className="mt-1 text-sm text-[#526d73]">An AI estimate to support your judgement, not a guarantee.</p>
        </div>
      </div>
      <div className="mt-6 grid gap-6 border-t border-[#cbd9d8] pt-5 sm:grid-cols-2">
        <Rating label="Time" value={score.time} reason={score.timeReason} />
        <Rating label="Cost" value={score.cost} reason={score.costReason} />
      </div>
    </div>
  );
}

export function ScoreCard({ score }: { score: Score }) {
  return (
    <div className="glass-panel rounded-2xl">
      <ScoreDetails score={score} />
    </div>
  );
}

// Animates its content between full height and zero height.
function Collapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div aria-hidden={!open}
      className={`grid transition-all duration-500 ease-in-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

// A score card that shrinks to a single bar. Click it to expand or shrink it.
export function CollapsibleScore({ score, startOpen }: { score: Score; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const { label, colour } = band(score.overall);

  // Right after "Continue to brief": show the full card, then shrink it.
  useEffect(() => {
    if (!startOpen) return;
    window.scrollTo({ top: 0 });
    const timer = setTimeout(() => setOpen(false), 600);
    return () => clearTimeout(timer);
  }, [startOpen]);

  return (
    <div role="button" tabIndex={0} aria-expanded={open}
      title={open ? "Click to shrink" : "Click for full details"}
      onClick={() => setOpen(!open)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setOpen(!open);
        }
      }}
      className="glass-panel cursor-pointer rounded-2xl">
      <Collapse open={!open}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 px-6 py-3">
          <span className="text-2xl font-bold">{score.overall}</span>
          <span className="flex-1 text-lg font-bold" style={{ color: colour }}>{label}</span>
          <span className="font-semibold">Time: {score.time}/5</span>
          <span className="font-semibold">Cost: {score.cost}/5</span>
          <span aria-hidden="true">&#9660;</span>
        </div>
      </Collapse>
      <Collapse open={open}>
        <ScoreDetails score={score} />
        <p aria-hidden="true" className="pb-3 text-center text-[#526d73]">&#9650;</p>
      </Collapse>
    </div>
  );
}

function Email({ initial }: { initial: string }) {
  const [text, setText] = useState(initial);
  const [note, setNote] = useState("");
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(EMAIL_SUBJECT)}&body=${encodeURIComponent(text)}`;
  async function copy() {
    try { await navigator.clipboard.writeText(text); setNote("Copied"); }
    catch { setNote("Copy failed. Select the text and copy it."); }
  }
  return (
    <div className="glass-panel rounded-2xl p-4">
      <p className="mb-2 text-sm"><strong>Subject:</strong> {EMAIL_SUBJECT}</p>
      <textarea aria-label="Email to client" value={text} rows={16} onChange={(e) => { setText(e.target.value); setNote(""); }}
        className="glass-input w-full rounded-xl p-3 leading-7" />
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <button onClick={copy} className="glass-button rounded-full px-4 py-2 font-semibold">Copy email</button>
        <a href={gmail} target="_blank" rel="noreferrer" className="glass-button-secondary rounded-full px-4 py-2 text-sm font-semibold">Open in Gmail</a>
        <span role="status" className="text-sm">{note}</span>
      </div>
    </div>
  );
}

export function FeasibilityCheck({ report, busy, canReply, onContinue, onReply }: {
  report: Report; busy: boolean; canReply: boolean; onContinue: () => void; onReply: (text: string) => void;
}) {
  const [showEmail, setShowEmail] = useState(false);
  const [reply, setReply] = useState("");
  const rows = QUESTIONS.map((q, i) => ({ ...q, ...report.answers[i] }));
  const open = rows.filter((r) => !r.answered);
  const answered = rows.filter((r) => r.answered);

  return (
    <section className="max-w-3xl space-y-6">
      {report.score ? (
        <ScoreCard score={report.score} />
      ) : (
        <div>
          <h2 className="text-3xl font-bold">No feasibility score yet</h2>
          <p className="mt-2 text-[#526d73]">{open.length} of {QUESTIONS.length} questions could not be answered from the request.</p>
          {(["cost", "time"] as const).map((group) => open.some((r) => r.group === group) && (
            <div key={group} className="mt-4">
              <h3 className="font-bold capitalize">{group} feasibility</h3>
              <ul className="mt-2 space-y-2">
                {open.filter((r) => r.group === group).map((r) => (
                  <li key={r.ask} className="glass-highlight rounded-xl p-3">
                    {r.ask}
                    {r.answer && <span className="mt-1 block text-sm text-[#526d73]">{r.answer}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {answered.length > 0 && (
        <details className="glass-panel rounded-2xl p-4">
          <summary className="cursor-pointer font-semibold">Answered by the client ({answered.length})</summary>
          <ul className="mt-3 space-y-3">
            {answered.map((r) => (
              <li key={r.ask}>
                <p className="font-semibold">{r.ask}</p>
                <p>{r.answer}</p>
                <p className="font-serif italic text-[#526d73]">&ldquo;{r.quote}&rdquo;</p>
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="flex flex-wrap gap-3">
        <button disabled={busy} onClick={onContinue}
          className={`${report.score ? "glass-button" : "glass-button-secondary"} rounded-full px-5 py-2.5 font-semibold`}>
          {report.score ? "Continue to brief" : "Proceed without a score"}
        </button>
        {!report.score && (
          <button onClick={() => setShowEmail(true)} className="glass-button rounded-full px-5 py-2.5 font-semibold">
            Generate email to client
          </button>
        )}
      </div>

      {showEmail && <Email initial={toEmail(report.answers)} />}

      {!report.score && canReply && (
        <div>
          <label className="block font-semibold">
            Client replied? Paste it here to check again
            <textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength={MAX_CHARS} rows={5}
              className="glass-input mt-2 w-full rounded-xl p-3 font-serif font-normal" />
          </label>
          <button disabled={busy || !reply.trim()} onClick={() => onReply(reply.trim())}
            className="glass-button-secondary mt-2 rounded-full px-4 py-2 font-semibold">
            {busy ? "Working..." : "Check again"}
          </button>
        </div>
      )}
    </section>
  );
}
