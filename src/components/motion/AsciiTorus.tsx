"use client";

import { useEffect, useRef } from "react";

const W = 48;
const H = 24;
/** Projection scale. Every point projects to at most 0.75·K from the centre, so 30/15 always fits 48×24. */
const KX = 30;
const KY = 15;
const SHADES = ".,-~:;=!*#$@";

/** donut.c, rendered into a <pre>: a torus lit from behind the viewer, one luminance glyph per cell. */
function frame(A: number, B: number): string {
  const out = new Array<string>(W * H).fill(" ");
  const depth = new Float32Array(W * H);
  const cA = Math.cos(A);
  const sA = Math.sin(A);
  const cB = Math.cos(B);
  const sB = Math.sin(B);
  for (let j = 0; j < 6.28; j += 0.07) {
    const ct = Math.cos(j);
    const st = Math.sin(j);
    for (let i = 0; i < 6.28; i += 0.02) {
      const sp = Math.sin(i);
      const cp = Math.cos(i);
      const h = ct + 2;
      const D = 1 / (sp * h * sA + st * cA + 5);
      const t = sp * h * cA - st * sA;
      const x = Math.floor(W / 2 + KX * D * (cp * h * cB - t * sB));
      const y = Math.floor(H / 2 + KY * D * (cp * h * sB + t * cB));
      if (y < 0 || y >= H || x < 0 || x >= W) continue;
      const o = x + W * y;
      if (D <= depth[o]) continue;
      depth[o] = D;
      const N = Math.floor(8 * ((st * sA - sp * ct * cA) * cB - sp * ct * sA - st * cA - cp * ct * sB));
      out[o] = SHADES[N > 0 ? N : 0];
    }
  }
  let s = "";
  for (let r = 0; r < H; r++) s += out.slice(r * W, r * W + W).join("") + (r < H - 1 ? "\n" : "");
  return s;
}

type Props = { className?: string; label: string };

/** Idles slowly; scrolling feeds extra spin so the object reacts to the page. */
export function AsciiTorus({ className, label }: Props) {
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let A = 1.0;
    let B = 0.6;
    el.textContent = frame(A, B);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let last = 0;
    let lastScroll = window.scrollY;
    let spin = 0;
    let running = false;

    const loop = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 30) return;
      last = now;
      const y = window.scrollY;
      spin = spin * 0.9 + Math.min(Math.abs(y - lastScroll), 120) * 0.0009;
      lastScroll = y;
      A += 0.014 + spin;
      B += 0.008 + spin * 0.6;
      el.textContent = frame(A, B);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        lastScroll = window.scrollY;
        raf = requestAnimationFrame(loop);
      } else if (!entry.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(el);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <pre ref={ref} className={className} role="img" aria-label={label}>
      {frame(1.0, 0.6)}
    </pre>
  );
}
