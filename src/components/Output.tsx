import { useState } from "react";
import { exportPdf } from "@/lib/pdf";

/** Generated text that the user can overwrite, copy, or rebuild from the items. */
export function Output({ label, generated, draft, onDraft, subject, pdf }: {
  label: string; generated: string; draft: string | undefined; onDraft: (v: string | undefined) => void;
  subject?: string; // set for emails: shows the subject line and a Gmail button
  pdf?: boolean; // shows the "Export as PDF" button
}) {
  const [note, setNote] = useState("");
  const value = draft ?? generated;
  async function copy() {
    try { await navigator.clipboard.writeText(value); setNote("Copied"); }
    catch { setNote("Copy failed. Select the text and copy it."); }
    setTimeout(() => setNote(""), 2500);
  }
  return (
    <div className="p-4">
      {subject && <p className="mb-2 text-sm"><strong>Subject:</strong> {subject}</p>}
      <textarea aria-label={label} value={value} onChange={(e) => onDraft(e.target.value)} rows={22}
        className="glass-input w-full rounded-2xl p-3 font-serif leading-7" />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button onClick={copy} className="glass-button rounded-full px-4 py-2 font-semibold">Copy {label.toLowerCase()}</button>
        {pdf && (
          <button onClick={() => exportPdf(value)} className="glass-button-secondary rounded-full px-4 py-2 text-sm font-semibold">Export as PDF</button>
        )}
        {subject && (
          <a href={`https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(value)}`}
            target="_blank" rel="noreferrer" className="glass-button-secondary rounded-full px-4 py-2 text-sm font-semibold">Open in Gmail</a>
        )}
        {draft !== undefined && (
          <button onClick={() => onDraft(undefined)} className="glass-button-secondary rounded-full px-4 py-2 text-sm font-semibold">Discard my edits and rebuild</button>
        )}
        <span role="status" className="text-sm">{note}</span>
      </div>
      {draft !== undefined && <p className="mt-2 text-sm text-[#526d73]">You edited this text, so changes to items no longer update it.</p>}
    </div>
  );
}
