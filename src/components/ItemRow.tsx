import { useState } from "react";
import { CATEGORY_LABELS, type Item, type Status } from "@/lib/types";

export const STATUS_LABELS: Record<Status, string> = { confirmed: "Confirmed", unclear: "Unsure", missing: "Missing" };

// Green, yellow and red.
const TONE: Record<Status, string> = {
  confirmed: "bg-[#dcfce7] text-[#166534]",
  unclear: "bg-[#fef3c7] text-[#854d0e]",
  missing: "bg-[#fee2e2] text-[#991b1b]",
};

export function ItemRow({ item, onFocus, onBlur, onChange }: {
  item: Item; onFocus: () => void; onBlur: () => void; onChange: (patch: Partial<Item>) => void;
}) {
  const saved = item.status === "confirmed" ? item.text : "";
  const [response, setResponse] = useState(saved);

  // Saves a new response and marks the question as confirmed.
  function confirm() {
    if (!response.trim() || response.trim() === saved) return;
    onChange({ text: response.trim(), status: "confirmed", reason: "" });
  }

  // The blue outline shows only while the cursor is in this card.
  // All text starts at the same distance from the edge (px-3).
  return (
    <li id={item.id} onFocus={onFocus} onBlur={onBlur}
      className="rounded-3xl border border-[#cbd9d8] bg-white/70 p-5 shadow-sm focus-within:border-[#16697a] focus-within:ring-2 focus-within:ring-[#16697a]">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
        <span className={`rounded-full px-3 py-1 ${TONE[item.status]}`}>{STATUS_LABELS[item.status]}</span>
        <span className="px-3 text-[#526d73]">{CATEGORY_LABELS[item.category]}</span>
      </div>

      <div className="px-3">
        <p className="mt-5 text-sm text-[#526d73]">Question</p>
        <p className="mt-1 text-lg leading-7">{item.question || item.topic}</p>
        {item.status === "unclear" && item.quote && (
          <p className="mt-1 text-sm text-[#526d73]">Client said: &ldquo;{item.quote}&rdquo;</p>
        )}
        <label htmlFor={`${item.id}-response`} className="mt-4 block text-sm text-[#526d73]">Response</label>
      </div>

      <textarea id={`${item.id}-response`} value={response} rows={2} placeholder="Type the client's answer, then press Enter"
        onChange={(e) => setResponse(e.target.value)}
        onBlur={confirm}
        onKeyDown={(e) => {
          // Enter saves by leaving the box, Shift + Enter adds a new line.
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
        className="glass-input mt-1 block w-full resize-none rounded-2xl px-[11px] py-3" />
    </li>
  );
}
