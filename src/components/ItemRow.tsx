import { CATEGORIES, CATEGORY_LABELS, STATUSES, type Category, type Item, type Status } from "@/lib/types";

const TONE: Record<Status, string> = { confirmed: "bg-[#82c0cc]/40 text-[#123640]", unclear: "bg-[#ffa62b]/35 text-[#68400d]", missing: "bg-[#16697a]/10 text-[#123640]" };

export function ItemRow({ item, active, onFocus, onChange, onDelete }: {
  item: Item; active: boolean; onFocus: () => void;
  onChange: (patch: Partial<Item>) => void; onDelete: () => void;
}) {
  return (
    <li id={item.id} onFocus={onFocus} className={`border-b border-[#cbd9d8] py-4 px-3 ${active ? "bg-[#fff1d9]" : ""}`}>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <select aria-label="Status" value={item.status} onChange={(e) => onChange({ status: e.target.value as Status })}
          className={`glass-select rounded-lg px-2 py-0.5 font-semibold capitalize ${TONE[item.status]}`}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select aria-label="Category" value={item.category} onChange={(e) => onChange({ category: e.target.value as Category })}
          className="glass-select rounded-lg bg-white/20 px-2 py-1 text-[#526d73]">
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
        </select>
        <input aria-label="Topic" value={item.topic} onChange={(e) => onChange({ topic: e.target.value })}
          className="glass-input min-w-0 flex-1 rounded-lg px-2 py-1 font-semibold" />
        {item.edited && <span className="text-[#123640]">Edited by you</span>}
        <button onClick={onDelete} className="glass-button-secondary rounded-full px-3 py-1 text-xs font-semibold">Delete</button>
      </div>
      <textarea aria-label="Detail" value={item.text} rows={2} onChange={(e) => onChange({ text: e.target.value })}
        className="glass-input mt-2 w-full resize-y rounded-xl p-2" />
      {item.quote && <p className="font-serif italic text-[#526d73]">&ldquo;{item.quote}&rdquo;</p>}
      {item.status !== "confirmed" && (
        <>
          {item.reason && <p className="text-sm text-[#526d73] mt-1">{item.reason}</p>}
          <label className="mt-2 block text-sm">
            Question for the client
            <input value={item.question} onChange={(e) => onChange({ question: e.target.value })}
              className="glass-input mt-1 w-full rounded-xl px-2 py-1" />
          </label>
        </>
      )}
    </li>
  );
}
