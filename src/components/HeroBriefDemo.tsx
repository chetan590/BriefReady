"use client";

import { useEffect, useState } from "react";
import AmberPeriods from "@/components/AmberPeriods";

const stages = ["Prompt", "Review", "Brief"] as const;

export default function HeroBriefDemo() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage(2);
      return;
    }

    const timer = window.setInterval(() => {
      setStage((current) => (current + 1) % stages.length);
    }, 3600);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="pointer-events-none relative z-10 mx-auto w-full max-w-[34rem] lg:absolute lg:left-0 lg:top-[44px] lg:mx-0 lg:w-[78%] lg:max-w-none">
      <div className="rounded-[1.4rem] border border-white/80 bg-[#fbfaf8]/95 p-4 text-[#123640] shadow-[0_24px_60px_-22px_rgba(9,35,42,0.55)] backdrop-blur-xl sm:rounded-[1.7rem] sm:p-6 md:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-[#cbd9d8] pb-3 sm:pb-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#526d73] sm:text-[11px]">
            {stage === 0 ? "Client prompt" : stage === 1 ? "Review request" : "Sample result"}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-[#688087] sm:gap-2 sm:text-xs">
            {stages.map((label, index) => (
              <span key={label} className="flex items-center gap-1.5 sm:gap-2">
                <span className={index === stage ? "font-semibold text-[#123640]" : ""}>{label}</span>
                {index < stages.length - 1 && <span aria-hidden="true">→</span>}
              </span>
            ))}
          </div>
        </div>

        <div key={stage} className="hero-demo-slide min-h-[176px] pt-4 sm:min-h-[222px] sm:pt-5">
          {stage === 0 && (
            <>
              <p className="text-xs font-medium text-[#688087] sm:text-sm">Client, on WhatsApp</p>
              <p className="mt-2 rounded-2xl bg-[#f2f0eb] px-4 py-4 font-serif text-base leading-relaxed sm:px-5 sm:py-5 sm:text-xl">
                <AmberPeriods text={'"We need a website for our bakery with online ordering, ready by late summer."'} />
              </p>
              <p className="mt-3 text-xs leading-relaxed text-[#526d73] sm:text-sm"><AmberPeriods text="Paste the message to turn it into a clear project brief." /></p>
            </>
          )}

          {stage === 1 && (
            <>
              <p className="font-serif text-lg leading-snug sm:text-2xl"><AmberPeriods text="A good start. A couple of details still need a clear answer." /></p>
              <div className="mt-4 space-y-2">
                {[
                  ["Ordering", "Should customers pay online, or only place orders?"],
                  ["Launch date", "What date do you need the website to launch?"],
                ].map(([label, question], index) => (
                  <div key={label} className="flex gap-3 rounded-xl bg-[#f2f0eb] px-3 py-2.5 sm:px-4 sm:py-3">
                    <span className="pt-0.5 text-[10px] font-bold text-[#16697a] sm:text-xs">0{index + 1}</span>
                    <p className="text-[11px] leading-relaxed text-[#526d73] sm:text-sm"><span className="font-semibold text-[#123640]">{label}:</span> {question}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {stage === 2 && (
            <>
              <p className="font-serif text-base leading-[1.65] sm:text-xl">
                <AmberPeriods text="We need a " /><span className="sample-confirmed">website for our bakery</span><AmberPeriods text=" with a menu and " /><span className="sample-unclear">online ordering</span><AmberPeriods text=". Could you have it ready by " /><span className="sample-unclear">late summer</span><AmberPeriods text="? We will send photos next week." />
              </p>
              <div className="mt-4 border-t border-[#cbd9d8] pt-3 sm:mt-5 sm:pt-4">
                <h3 className="text-xs font-semibold sm:text-sm">Two questions to ask</h3>
                <ol className="mt-2 space-y-1.5">
                  <li className="flex gap-2.5 text-[10px] leading-relaxed text-[#526d73] sm:text-xs"><span className="font-bold text-[#16697a]">01</span>Should customers pay online, or only place orders?</li>
                  <li className="flex gap-2.5 text-[10px] leading-relaxed text-[#526d73] sm:text-xs"><span className="font-bold text-[#16697a]">02</span>What date do you need the website to launch?</li>
                </ol>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-4 border-t border-[#cbd9d8] pt-3 text-[10px] text-[#526d73] sm:gap-5 sm:pt-4 sm:text-xs">
          <span className="sample-confirmed">Confirmed</span>
          <span className="sample-unclear">Needs clarification</span>
          <span className="ml-auto flex gap-1" aria-label={`Step ${stage + 1} of 3`}>
            {stages.map((label, index) => (
              <span key={label} className={`h-1 w-3 rounded-full transition-colors duration-300 sm:w-4 ${index <= stage ? "bg-[#16697a]" : "bg-[#cbd9d8]"}`} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
