"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "!<>-_\\/[]{}=+*^?#░▒";

type Props = { text: string; className?: string; duration?: number };

/**
 * Decodes the text left to right the first time it scrolls into view, like output resolving in a terminal.
 * The real text is rendered on the server and announced to assistive tech; only the visual copy scrambles.
 */
export function ScrambleText({ text, className, duration = 650 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const chars = Array.from(text);
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        // ease-out: most of the text resolves early, the tail settles
        const resolved = Math.floor((1 - Math.pow(1 - t, 3)) * chars.length);
        el.textContent = chars
          .map((c, i) => (i < resolved || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join("");
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        run();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = text;
    };
  }, [text, duration]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} className={className} aria-hidden>
        {text}
      </span>
    </>
  );
}
