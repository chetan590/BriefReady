"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import SphereField from "@/components/SphereField";
import HeroBriefDemo from "@/components/HeroBriefDemo";
import AmberPeriods from "@/components/AmberPeriods";

const features = [
  {
    number: "01",
    title: "Understand requests",
    description:
      "Turn vague client messages into clearly defined project requirements. Identify what the client actually wants, not just what they happened to mention.",
  },
  {
    number: "02",
    title: "Find what's missing",
    description:
      "Spot unanswered questions, unclear expectations and potential contradictions before development begins.",
  },
  {
    number: "03",
    title: "Evaluate feasibility",
    description:
      "Assess the project's scope, technical complexity, budget and timeline to understand whether the project is realistic.",
  },
  {
    number: "04",
    title: "Build a proper brief",
    description:
      "Bring everything together into an organised, actionable project brief that you can review, edit and share.",
  },
  {
    number: "05",
    title: "Ask right questions",
    description:
      "Turn every gap into a clear follow-up question you can send straight back to the client.",
  },
  {
    number: "06",
    title: "Flag project risks",
    description:
      "Surface tight deadlines, unclear scope and budget mismatches before they become problems.",
  },
  {
    number: "07",
    title: "Plan the next steps",
    description:
      "Break the finished brief into simple phases so you know where to begin.",
  },
];

// Icon for each feature card, in the same order as `features`
const cardStyles = [
  { icon: "M4 5h16v11H9l-5 4z" },
  { icon: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12 4 4" },
  { icon: "M4 18a8 8 0 1 1 16 0M12 18l4-5" },
  { icon: "M6 3h9l3 3v15H6zM9 11h6M9 15h6" },
  { icon: "M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18h.01" },
  { icon: "M12 4 3 20h18zM12 10v4M12 17h.01" },
  { icon: "M5 21V4h11l-2 4 2 4H5" },
];

// The small animated preview at the bottom of each card
function CardDemo({ index, step }: { index: number; step: number }) {
  if (index === 0) {
    return (
      <div className="space-y-2">
        <p className="rounded-2xl rounded-bl-sm border border-white/70 bg-white/90 px-3 py-2 text-xs text-[#123640]">
          <AmberPeriods text={'"Need a site for my bakery, with online orders, before Diwali."'} />
        </p>
        <div className="flex flex-wrap gap-1.5">
          {["Bakery website", "Online orders", "Before Diwali"].map((tag, i) => (
            <span
              key={tag}
              className={`rounded-full border border-white/30 bg-white/15 px-2 py-0.5 text-[11px] font-medium transition duration-500 ${
                step % 5 > i ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <ul className="space-y-1.5">
        {[
          ["Pages", "Confirmed"],
          ["Deadline", "Unclear"],
          ["Budget", "Missing"],
          ["Content", "Missing"],
        ].map(([label, status], i) => (
          <li
            key={label}
            className={`flex justify-between rounded-lg border border-white/70 bg-white/90 px-3 py-1.5 text-xs font-medium text-[#123640] transition duration-500 ${
              step % 4 === i ? "scale-105 shadow-lg" : "opacity-80"
            }`}
          >
            {label}
            <span className={status === "Confirmed" ? "text-[#16697a]" : "text-[#16697a]"}>
              {status}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  if (index === 2) {
    const [score, colour, verdict] = (
      [
        [34, "#ffa62b", "Needs more detail"],
        [62, "#489fb5", "Getting there"],
        [88, "#82c0cc", "Looks realistic"],
      ] as const
    )[Math.floor(step / 2) % 3];

    return (
      <div className="flex flex-col items-center gap-2">
        <div className="relative h-24 w-24">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" fill="none" strokeWidth="7">
            <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.18)" />
            <circle
              cx="50"
              cy="50"
              r="42"
              pathLength="100"
              stroke={colour}
              strokeLinecap="round"
              strokeDasharray={`${score} 100`}
              className="transition-all duration-700"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-3xl font-semibold">
            {score}
          </span>
        </div>
        <p className="text-sm font-semibold">{verdict}</p>
      </div>
    );
  }

  if (index === 4) {
    return (
      <div className="space-y-2 text-xs">
        {["When do you need it live?", "Who writes the content?", "What is your budget?"].map((question, i) => (
          <p
            key={question}
            className={`ml-auto w-fit rounded-2xl rounded-br-sm border border-white/70 bg-white/90 px-3 py-2 text-[#123640] transition duration-500 ${
              step % 5 > i ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
            }`}
          >
            {question}
          </p>
        ))}
      </div>
    );
  }

  if (index === 5) {
    return (
      <ul className="space-y-2">
        {[
          ["Tight deadline", "High"],
          ["Unclear scope", "Medium"],
          ["Content delays", "Low"],
        ].map(([risk, level], i) => (
          <li
            key={risk}
            className={`flex justify-between rounded-lg border border-white/70 bg-white/90 px-3 py-2 text-xs font-medium text-[#123640] transition duration-500 ${
              step % 3 === i ? "scale-105 shadow-lg" : "opacity-80"
            }`}
          >
            {risk}
            <span className={level === "High" ? "text-[#16697a]" : level === "Medium" ? "text-[#9b5a00]" : "text-[#16697a]"}>
              {level}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  if (index === 6) {
    return (
      <ol className="space-y-2">
        {["Discovery", "Design", "Build", "Launch"].map((phase, i) => (
          <li key={phase} className="flex items-center gap-3 text-xs font-semibold">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border border-white/40 transition duration-500 ${
                step % 5 > i ? "bg-white text-[#0e6680]" : "bg-white/10"
              }`}
            >
              {i + 1}
            </span>
            {phase}
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="space-y-2 rounded-2xl border border-white/70 bg-white/90 p-3 shadow-sm">
      {["Goals", "Scope", "Timeline", "Budget"].map((label, i) => (
        <div key={label} className="flex items-center gap-3">
          <span className="w-16 text-xs font-semibold text-[#123640]">{label}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#ede7e3]">
            <span
              className={`block h-full rounded-full bg-[#489fb5] transition-all duration-700 ${
                step % 6 > i ? "w-full" : "w-0"
              }`}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

const CRUISE_SPEED = 70;
const EDGE_TILT = 75;
const EDGE_SHRINK = 0.55;

function FeatureCards() {
  const [step, setStep] = useState(4);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const container = track?.parentElement;
    if (!track || !container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let resizeRaf = 0;
    let last = performance.now();
    let offset = 0;

    // Cache layout metrics outside the 60fps animation loop to avoid layout thrashing
    let setWidth = 0;
    let half = 0;
    let cardWidth = 0;
    let flat = 0;
    let gone = 1;
    let slotOffsets: number[] = [];
    let cardEls: HTMLElement[] = [];

    const measure = () => {
      const cards = Array.from(track.children) as HTMLElement[];
      if (cards.length <= features.length) return;
      const baseLeft = cards[0].offsetLeft;
      setWidth = cards[features.length].offsetLeft - baseLeft;
      half = container.clientWidth / 2;
      cardWidth = cards[0].offsetWidth;
      const cardStep = cards[1].offsetLeft - baseLeft;
      flat = Math.max(cardStep * 0.3, half - cardStep);
      gone = Math.max(flat + 1, half + cardWidth / 2);
      slotOffsets = cards.map((slot) => slot.offsetLeft - baseLeft + cardWidth / 2);
      cardEls = cards.map((slot) => slot.firstElementChild as HTMLElement);
    };

    measure();
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(measure);
    });
    ro.observe(container);

    const tick = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (setWidth > 0) {
        offset = (offset + CRUISE_SPEED * elapsed) % setWidth;
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;

        for (let i = 0; i < cardEls.length; i++) {
          const fromCentre = slotOffsets[i] - offset - half;
          const t = Math.min(1, Math.max(0, (Math.abs(fromCentre) - flat) / (gone - flat)));
          const side = Math.sign(fromCentre);
          const card = cardEls[i];
          card.style.transformOrigin = side < 0 ? "right center" : "left center";
          card.style.transform = `perspective(900px) rotateY(${side * t * EDGE_TILT}deg) scale(${1 - t * EDGE_SHRINK})`;
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    // Hold still for people who have asked for reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setStep((s) => s + 1), 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="mt-4 overflow-hidden pb-14 pt-6">
      <div ref={trackRef} className="flex w-max gap-5 will-change-transform">
        {[0, 1].flatMap((copy) =>
          features.map((feature, index) => {
            const style = cardStyles[index];
            return (
              <div
                key={`${copy}-${feature.number}`}
                aria-hidden={copy !== 0}
                className="flex w-64 shrink-0"
              >
                <div className="flex min-h-[24rem] w-full flex-col rounded-3xl border border-white/35 bg-[#0f2a33] bg-[linear-gradient(160deg,rgba(255,255,255,0.18),rgba(255,255,255,0.02)_42%,rgba(255,255,255,0)_72%,rgba(255,255,255,0.07))] p-4 text-white shadow-[0_24px_40px_-22px_rgba(18,54,64,0.75),inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-1px_1px_rgba(255,255,255,0.2)]">
                  {/* Icon and title on one line */}
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                        <path d={style.icon} />
                      </svg>
                    </span>
                    <h3 className="text-base font-semibold leading-snug">{feature.title}</h3>
                  </div>

          <p className="mt-3 text-[13px] leading-normal text-white/90"><AmberPeriods text={feature.description} /></p>

                  <div className="mt-auto flex h-36 flex-col justify-end pt-2">
                    <CardDemo index={index} step={step} />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="glass-page min-h-screen overflow-x-clip text-[#123640]">
      <Navbar />

      {/* HERO */}
      <section className="relative mx-auto grid min-h-[calc(100svh-4rem)] w-full max-w-[1600px] items-center gap-10 px-6 pb-8 pt-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:px-[4vw]">
        {/* Soft background light blobs so the glass navbar has color to refract */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/4 -z-10 h-64 w-64 rounded-full bg-[#82c0cc]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-1/4 top-4 -z-10 h-64 w-64 rounded-full bg-[#ffa62b]/25 blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-2xl text-center lg:mx-0 lg:text-left">
          <h1 className="text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl md:text-7xl">
            Turn vague ideas into
            <span className="block text-[#16697a]">clear plans<span className="text-[#ffa62b]">.</span></span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-[#526d73] md:text-xl lg:mx-0">
            <AmberPeriods text="Every great website starts with a great brief. BriefReady helps freelancers transform unclear client requests into structured, actionable project plans." />
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <a
              href="/workspace"
              className="beam-btn rounded-full px-8 py-4 font-medium"
            >
              <span className="beam-btn-label">Create a project brief -</span>
            </a>

            <a
              href="#how-it-works"
              className="glass-button-secondary rounded-full px-8 py-4 font-medium"
            >
              See how it works
            </a>
          </div>

          <p className="mt-10 text-xs font-medium uppercase tracking-widest text-[#688087]">
            Less ambiguity. Better planning. Stronger projects.
          </p>
        </div>

        <div className="relative mx-auto mt-6 w-full lg:mx-0 lg:h-[600px]">
          <HeroBriefDemo />
          <div className="relative mt-4 h-[280px] w-full lg:w-auto overflow-hidden rounded-2xl border border-white/70 bg-[#0f2a33] shadow-[0_28px_70px_-32px_rgba(18,54,64,0.48)] lg:absolute lg:left-[14%] lg:right-0 lg:top-[100px] lg:mt-0 lg:h-[440px]">
            <SphereField />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/15" />
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="flex min-h-[100svh] items-center border-y border-[#cbd9d8] bg-[#e2eceb] px-6 py-24">
        <div className="mx-auto grid w-full max-w-[1600px] gap-12 lg:gap-24 md:grid-cols-2 md:items-center">

          <div>
            <h2 className="text-4xl font-semibold leading-tight md:text-5xl">
              <AmberPeriods text={'"I just need a simple website."'} />
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-[#526d73]">
              <AmberPeriods text="Sounds simple enough. Until you start asking questions. How many pages? What functionality? Who provides the content? What's the deadline? What does the client actually expect?" />
            </p>

            <p className="mt-5 text-lg leading-relaxed text-[#526d73]">
              <AmberPeriods text="A vague request can quickly turn into an unclear project, unexpected work and misaligned expectations." />
            </p>
          </div>

          <div className="glass-panel rounded-3xl p-8 md:p-10">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-3xl font-semibold"><AmberPeriods text="Clarity before code." /></h3>
              <Image
                src="/brand/briefready-symbol-depth.png"
                alt="BriefReady pen nib mark"
                width={640}
                height={1134}
                className="h-14 w-auto shrink-0 object-contain md:h-20"
              />
            </div>

            <p className="mt-5 leading-relaxed text-[#526d73]">
              <AmberPeriods text="BriefReady analyses the request, identifies missing information, evaluates potential challenges and helps you create a project brief before development even begins." />
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Understand the client's expectations",
                "Identify missing requirements",
                "Expose potential project risks",
                "Create an actionable project plan",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ffb857] text-sm text-[#16697a]">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                      <path d="m5 12 4 4L19 6" />
                    </svg>
                  </span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto flex min-h-[100svh] w-full max-w-[1600px] flex-col justify-center px-6 pb-6 pt-24">

        <div className="max-w-2xl">
          <h2 className="text-4xl font-semibold leading-tight md:text-5xl">
            <AmberPeriods text="Everything you need to get a project off to the right start." />
          </h2>

          <p className="mt-6 text-lg leading-relaxed text-[#526d73]">
            <AmberPeriods text="From the first client message to a structured project brief, every step is designed to reduce uncertainty." />
          </p>
        </div>

        <FeatureCards />
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="flex min-h-[100svh] items-center bg-[#0f2a33] px-6 py-24 text-white">

        <div className="mx-auto w-full max-w-[1600px]">
          <h2 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl">
            <AmberPeriods text="From a client message to a project-ready brief." />
          </h2>

          <div className="mt-16 grid gap-12 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Paste the request",
                description:
                  "Start with the client's original message. No complicated setup required.",
              },
              {
                number: "02",
                title: "Analyse and refine",
                description:
                  "Review extracted requirements, identify gaps and clarify unanswered questions.",
              },
              {
                number: "03",
                title: "Get your brief",
                description:
                  "Generate an organised project brief ready for review and planning.",
              },
            ].map((step) => (
              <div key={step.number} className="border border-white/30 p-6">
                <span className="text-sm font-semibold text-white">
                  STEP <span className="text-[#ffa62b]">{step.number}</span>
                </span>

                <h3 className="mt-6 text-2xl font-semibold">
                  {step.title}
                </h3>

                <p className="mt-4 leading-relaxed text-white/85">
                  <AmberPeriods text={step.description} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="flex min-h-[100svh] flex-col justify-center px-6 py-24 text-center">
        <h2 className="mx-auto max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
          <AmberPeriods text="Start your next project with a little more clarity." />
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-lg text-[#526d73]">
          <AmberPeriods text="Give your ideas some structure. Let BriefReady help you figure out what comes next." />
        </p>

        <a
          href="/workspace"
          className="glass-button mt-10 w-fit self-center rounded-full px-9 py-4 font-medium"
        >
          Get started with BriefReady -
        </a>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#cbd9d8] px-8 py-8">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4">
          <Image
            src="/brand/briefready-wordmark-trimmed.png"
            alt="BriefReady"
            width={2294}
            height={448}
            className="h-7 w-auto"
          />

          <p className="text-sm text-[#526d73]">
            <AmberPeriods text="Clarity before code." />
          </p>

          <p className="text-xs text-[#688087]">
            Copyright 2026 BriefReady
          </p>
        </div>
      </footer>

    </main>
  );
}
