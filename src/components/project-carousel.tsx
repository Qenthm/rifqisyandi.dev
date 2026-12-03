"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { btn, cx } from "./ui";

type Slide = { id: string; name: string; card: ReactNode };

/** Shows one card at a time; the buttons and the ← / → keys fade between them. */
export function ProjectCarousel({ slides }: { slides: Slide[] }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const count = slides.length;

  function step(by: number) {
    setActive((i) => (i + by + count) % count);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!by || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      // Only react while the cards are clearly on screen.
      const box = root.current?.getBoundingClientRect();
      const vh = window.innerHeight;
      if (!box || box.top > vh * 0.75 || box.bottom < vh * 0.25) return;
      e.preventDefault();
      setActive((i) => (i + by + count) % count);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count]);

  return (
    <div ref={root} role="group" aria-roledescription="carousel" aria-label="Featured projects">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p aria-live="polite" aria-atomic="true" className="font-mono text-sm text-muted">
          <span className="sr-only">{slides[active].name}, project </span>
          {active + 1} / {count}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => step(-1)} aria-label="Previous project" className={btn.secondary}>
            <ArrowLeft aria-hidden className="size-4" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next project" className={btn.secondary}>
            <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      {/* All cards share one grid cell, so the tallest sets the height and nothing below moves. */}
      <div className="grid">
        {slides.map((s, i) => (
          <div
            key={s.id}
            inert={i !== active}
            className={cx(
              "col-start-1 row-start-1 min-w-0 transition-[opacity,visibility] duration-300 ease-out",
              i === active ? "opacity-100" : "invisible opacity-0",
            )}
          >
            {s.card}
          </div>
        ))}
      </div>
    </div>
  );
}
