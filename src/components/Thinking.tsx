"use client";

import { ThinkingOrb } from "thinking-orbs";

export function Thinking({ leaving }: { leaving: boolean }) {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center">
      <div className={`transition-all duration-300 ${leaving ? "scale-95 opacity-0" : "opacity-100"}`}>
        <div className="thinking-pill glass-panel flex items-center gap-3 rounded-full py-2 pl-3 pr-6">
          <ThinkingOrb state="listening" size={64} theme="light" />
          <span className="shimmer-text font-semibold">Agent thinking...</span>
        </div>
      </div>
    </div>
  );
}
