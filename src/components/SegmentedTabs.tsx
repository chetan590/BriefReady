import { useLayoutEffect, useRef, useState } from "react";

/** One track with a highlight that glides to the selected tab. */
export function SegmentedTabs<T extends string>({ tabs, value, onChange }: {
  tabs: readonly T[]; value: T; onChange: (tab: T) => void;
}) {
  const track = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const current = el.querySelector<HTMLButtonElement>('[aria-current="true"]');
      if (current) setPill({ left: current.offsetLeft, width: current.offsetWidth });
    };
    measure();
    // Re-measure when fonts load or the layout changes size.
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.querySelectorAll("button").forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [value]);

  return (
    <nav ref={track} className="segmented">
      {pill && <span aria-hidden="true" className="segmented-pill" style={{ width: pill.width, transform: `translateX(${pill.left}px)` }} />}
      {tabs.map((t) => (
        <button key={t} type="button" aria-current={value === t} onClick={() => onChange(t)} className="segmented-tab">{t}</button>
      ))}
    </nav>
  );
}
