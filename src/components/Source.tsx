import type { Item } from "@/lib/types";
import { findQuote } from "@/lib/verify";

/** The client's own words, highlighted wherever an item quotes them. */
export function Source({ text, items, active, onPick }: {
  text: string; items: Item[]; active: string | null; onPick: (id: string) => void;
}) {
  const spans = items
    .filter((i) => i.status !== "missing")
    .flatMap((i) => { const s = findQuote(text, i.quote); return s ? [{ start: s[0], end: s[1], item: i }] : []; });
  // Split at every boundary so overlapping quotes still render correctly.
  const cuts = [...new Set([0, text.length, ...spans.flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b);

  return (
    <p className="font-serif text-lg leading-8 whitespace-pre-wrap">
      {cuts.slice(0, -1).map((from, n) => {
        const part = text.slice(from, cuts[n + 1]);
        const here = spans.filter((s) => s.start <= from && s.end >= cuts[n + 1]);
        if (!here.length) return part;
        const pick = here.find((s) => s.item.id === active)?.item ?? here.find((s) => s.item.status === "unclear")?.item ?? here[0].item;
        return (
          <button key={from} onClick={() => onPick(pick.id)} title={pick.topic}
            className={`glass-highlight inline text-left box-decoration-clone ${pick.status === "confirmed" ? "text-[#123640]" : "text-[#68400d]"} ${pick.id === active ? "ring-2 ring-[#123640]" : ""}`}>
            {part}
          </button>
        );
      })}
    </p>
  );
}
