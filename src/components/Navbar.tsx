"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const BEZEL = 22;
const RIM_BEND = 10;
const MAGNIFY = 0.12;

function createLensMap(width: number, height: number) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return null;
  const pixelWidth = Math.max(1, Math.floor(width));
  const pixelHeight = Math.max(1, Math.floor(height));
  const canvas = document.createElement("canvas");
  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const image = ctx.createImageData(canvas.width, canvas.height);
  const radius = canvas.height / 2;
  const maxShift = MAGNIFY * radius + RIM_BEND;

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const px = x + 0.5;
      const dx = px - Math.min(Math.max(px, radius), canvas.width - radius);
      const dy = y + 0.5 - radius;
      const dist = Math.hypot(dx, dy) || 1;
      const edge = Math.max(0, Math.min(1, 1 - (radius - dist) / BEZEL));
      const inside = Math.max(0, Math.min(1, radius - dist));
      const shift =
        (MAGNIFY * Math.min(dist, radius) + RIM_BEND * edge ** 2.5) * inside;
      const amount = (shift / maxShift) * 127;
      const i = (y * canvas.width + x) * 4;

      image.data[i] = 128 - (dx / dist) * amount;
      image.data[i + 1] = 128 - (dy / dist) * amount;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return { url: canvas.toDataURL(), width: canvas.width, height: canvas.height };
}

type NavbarProps = {
  variant?: "landing" | "workspace";
  hasOpenRequest?: boolean;
  onStartNewRequest?: () => void;
  savedBriefs?: { id: string; title: string; updatedAt: string }[];
  savedBriefsLoading?: boolean;
  onOpenSavedBrief?: (id: string) => void;
};

export function Navbar({
  variant = "landing",
  hasOpenRequest = false,
  onStartNewRequest,
  savedBriefs = [],
  savedBriefsLoading = false,
  onOpenSavedBrief,
}: NavbarProps) {
  const navRef = useRef<HTMLElement>(null);
  const [overDark, setOverDark] = useState(false);
  const [lens, setLens] = useState<ReturnType<typeof createLensMap>>(null);
  const [savedOpen, setSavedOpen] = useState(false);

  useEffect(() => {
    setLens(createLensMap(1600, 80));
  }, []);

  useEffect(() => {
    if (variant !== "landing") return;
    const darkSection = document.getElementById("how-it-works");
    if (!darkSection) return;

    const handleScroll = () => {
      const navRect = navRef.current?.getBoundingClientRect();
      const navCenterY = navRect ? navRect.top + navRect.height / 2 : 48;
      const sectionRect = darkSection.getBoundingClientRect();
      setOverDark(
        sectionRect.top <= navCenterY && sectionRect.bottom >= navCenterY
      );
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [variant]);

  const labelShadow = overDark
    ? "0 1px 10px rgba(23,35,45,0.9), 0 0 4px rgba(23,35,45,0.75)"
    : "0 0 6px rgba(248,246,241,0.95), 0 0 14px rgba(248,246,241,0.85), 0 1px 2px rgba(255,255,255,0.9)";

  return (
    <>
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id="liquid-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            {lens && (
              <feImage href={lens.url} x="0" y="0" width={lens.width} height={lens.height} preserveAspectRatio="none" result="lensMap" />
            )}
            <feDisplacementMap in="SourceGraphic" in2="lensMap" scale="30" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
            <feDisplacementMap in="SourceGraphic" in2="lensMap" scale="28" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green" />
            <feDisplacementMap in="SourceGraphic" in2="lensMap" scale="26" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />
            <feBlend in="red" in2="green" mode="screen" result="rg" />
            <feBlend in="rg" in2="blue" mode="screen" />
          </filter>
        </defs>
      </svg>

      <nav
        ref={navRef}
        style={{
          backdropFilter: "url(#liquid-glass) blur(0.3px) saturate(160%) brightness(1.03)",
          WebkitBackdropFilter: "blur(3px) saturate(185%)",
        }}
        className={`fixed left-1/2 top-5 z-50 flex w-[92%] max-w-[1600px] -translate-x-1/2 items-center justify-between overflow-hidden rounded-full border bg-gradient-to-b from-white/[0.12] via-white/[0.03] to-white/[0.01] px-5 py-2 transition-colors duration-300 ${
          overDark
            ? "border-white/25 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.55),inset_2px_3px_4px_-2px_rgba(255,255,255,0.7),inset_-2px_-3px_5px_-2px_rgba(255,255,255,0.45),inset_0_0_14px_rgba(255,255,255,0.12)]"
            : "border-white/60 shadow-[0_0_0_0.5px_rgba(23,35,45,0.12),0_18px_36px_-12px_rgba(23,35,45,0.28),0_4px_10px_-4px_rgba(23,35,45,0.12),inset_2px_3px_4px_-2px_rgba(255,255,255,0.95),inset_-2px_-3px_5px_-2px_rgba(255,255,255,0.85),inset_0_-8px_14px_-10px_rgba(23,35,45,0.22),inset_0_0_14px_rgba(255,255,255,0.3)]"
        }`}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-[2px] h-[30%] rounded-full bg-gradient-to-b from-white/20 to-transparent" />

        <Link href="/" style={{ textShadow: labelShadow }} className="relative z-10 flex items-center">
          <Image
            src="/brand/briefready-wordmark-trimmed.png"
            alt="BriefReady"
            width={2294}
            height={448}
            className={`block h-5 w-auto md:h-7 ${overDark ? "brightness-0 invert" : ""}`}
            priority
          />
        </Link>

        <div className="relative z-10 hidden items-center gap-1 md:flex">
          {[
            { label: "Features", href: "#features" },
            { label: "How it works", href: "#how-it-works" },
            { label: "About", href: "#about" },
          ].map((link) => (
            <Link
              key={link.href}
              href={variant === "landing" ? link.href : `/${link.href}`}
              style={{ textShadow: labelShadow }}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition duration-200 ${
                overDark
                  ? "text-white hover:bg-white/15 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                  : "text-[#123640] hover:bg-white/25 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {variant === "landing" ? (
          <Link href="/workspace" className="glass-button relative z-10 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium">
            Open Workspace -
          </Link>
        ) : (
          <div className="relative z-10 flex items-center gap-2">
            <button
              type="button"
              aria-expanded={savedOpen}
              aria-controls="saved-briefs-menu"
              onClick={() => setSavedOpen((open) => !open)}
              className="glass-button-secondary whitespace-nowrap rounded-full px-3 py-2.5 text-xs font-semibold sm:px-4 sm:text-sm"
            >
              Saved briefs{savedBriefs.length > 0 ? ` (${savedBriefs.length})` : ""}
            </button>
            {hasOpenRequest && (
              <button type="button" onClick={onStartNewRequest} className="glass-button whitespace-nowrap rounded-full px-3 py-2.5 text-xs font-medium sm:px-5 sm:text-sm">
                <span className="sm:hidden">New request</span>
                <span className="hidden sm:inline">Start a new request</span>
              </button>
            )}
            {savedOpen && (
              <div id="saved-briefs-menu" className="glass-panel absolute right-0 top-full z-20 mt-3 max-h-[min(70vh,28rem)] w-[min(20rem,82vw)] overflow-y-auto rounded-2xl p-3 shadow-xl">
                <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-[#526d73]">Saved briefs</p>
                {savedBriefsLoading ? (
                  <p className="px-2 py-3 text-sm text-[#526d73]">Loading saved briefs...</p>
                ) : savedBriefs.length ? (
                  <ul className="mt-1 space-y-1">
                    {savedBriefs.map((brief) => (
                      <li key={brief.id}>
                        <button
                          type="button"
                          className="w-full rounded-xl px-3 py-2 text-left transition hover:bg-white/55"
                          onClick={() => {
                            onOpenSavedBrief?.(brief.id);
                            setSavedOpen(false);
                          }}
                        >
                          <span className="block truncate text-sm font-semibold text-[#123640]">{brief.title}</span>
                          <time className="mt-1 block text-xs text-[#526d73]" dateTime={brief.updatedAt}>
                            {new Date(brief.updatedAt).toLocaleDateString()}
                          </time>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-2 py-3 text-sm text-[#526d73]">Your completed briefs will appear here.</p>
                )}
              </div>
            )}
          </div>
        )}
      </nav>
    </>
  );
}
