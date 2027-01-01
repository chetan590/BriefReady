"use client";
import { useEffect, useRef } from "react";

const SAMPLES = [
  {
    label: "Complete request",
    color: "#16a34a",
    hint: "Clear pages, deadline, budget and materials.",
    text: "Hi! Can you build a modern website for our bakery quickly? We want a menu page and a contact form. We'll send the photos next week. We will pay ₹30,000 and we can negotiate further. We are ready to pay any extra necessary costs that may occur and we need the website in 3 weeks. We will pay you after you deliver the whole project. We will compensate you for any extra features we want to add later. The deadline is flexible and the menu page and the contact form are essential for first launch of the website",
  },
  {
    label: "Incomplete request",
    color: "#dc2626",
    hint: "Missing pages, deadline, budget and materials.",
    text: "Hi! We need a website for our bakery, Sweet Crumb. Please make it look modern and add the usual pages. We haven't decided on a budget yet, but we'd like it soon. We'll send some things later. Can you get started?",
  },
];

// Many thin layers that share one head. Each adds a tiny bit of colour, so the tail fades without visible steps.
const STEPS = 40;
const TAIL_LENGTH = 45; // percentage of the border covered by the line

// How solid the tail should be after i layers (0 = invisible, 1 = solid).
const fade = (i: number) => Math.pow(i / STEPS, 1.6);

const TRAIL = Array.from({ length: STEPS }, (_, i) => ({
  id: i,
  length: (TAIL_LENGTH * (STEPS - i)) / STEPS,
  opacity: 1 - (1 - fade(i + 1)) / (1 - fade(i)),
}));

const KEYFRAMES = TRAIL.map(
  ({ id, length }) => `@keyframes sample-snake-${id} { from { stroke-dashoffset: ${length}; } to { stroke-dashoffset: ${length - 100}; } }`,
).join(" ");

// Same bright rim and soft depth as the liquid glass navbar.
const GLASS_RIM =
  "border border-white/60 shadow-[0_0_0_0.5px_rgba(23,35,45,0.12),0_18px_36px_-12px_rgba(23,35,45,0.28),inset_2px_3px_4px_-2px_rgba(255,255,255,0.95),inset_-2px_-3px_5px_-2px_rgba(255,255,255,0.85),inset_0_-8px_14px_-10px_rgba(23,35,45,0.22),inset_0_0_14px_rgba(255,255,255,0.3)]";

export function SampleDialog({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (text: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      aria-labelledby="sample-dialog-title"
      className={`m-auto w-[calc(100%-2rem)] max-w-2xl max-h-[85vh] overflow-auto rounded-[2rem] bg-transparent bg-gradient-to-br from-white/75 via-white/55 to-[#82c0cc]/35 p-0 text-[#123640] backdrop-blur-xl backdrop-saturate-150 backdrop:bg-[#123640]/30 backdrop:backdrop-blur-[3px] ${GLASS_RIM}`}
    >
      <style>{KEYFRAMES}</style>
      <div className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="sample-dialog-title" className="text-xl font-medium">Choose a sample request</h2>
            <p className="mt-1 text-sm leading-6 text-[#3f5f66]">Pick one to fill the box, then check it to compare the results.</p>
          </div>
          <button type="button" onClick={onClose} className="glass-button-secondary rounded-full px-3 py-1 text-sm font-medium">Close</button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => { onSelect(s.text); onClose(); }}
              className={`group relative flex flex-col items-start justify-start rounded-3xl bg-gradient-to-br from-white/70 via-white/35 to-white/20 p-4 text-left transition duration-300 ease-out hover:-translate-y-0.5 hover:from-white/85 hover:via-white/50 motion-reduce:transform-none ${GLASS_RIM}`}
            >
              {/* Soft shine across the top, like light on glass */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-[2px] h-10 rounded-full bg-gradient-to-b from-white/60 to-transparent" />
              {/* Glowing line that snakes around the card. It always moves and only fades in and out, so it never jumps. */}
              <svg
                aria-hidden="true"
                style={{ filter: `drop-shadow(0 0 5px ${s.color}80)` }}
                className="pointer-events-none absolute -left-px -top-px h-[calc(100%+2px)] w-[calc(100%+2px)] overflow-visible opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {TRAIL.map(({ id, length, opacity }) => (
                  <rect
                    key={id}
                    width="100%"
                    height="100%"
                    rx="24"
                    fill="none"
                    stroke={s.color}
                    strokeOpacity={opacity}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray={`${length} ${100 - length}`}
                    style={{ animation: `sample-snake-${id} 2.8s linear infinite` }}
                    className="motion-reduce:[stroke-dasharray:none]"
                  />
                ))}
              </svg>
              <span className="relative text-base font-medium">{s.label}</span>
              <span className="mt-1 text-sm leading-6 text-[#3f5f66]">{s.hint}</span>
              <span className="mt-3 border-t border-[#16697a]/15 pt-3 text-sm leading-6 text-[#123640]">{s.text}</span>
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
