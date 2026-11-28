"use client";

import { useEffect, useRef } from "react";

// Half-width katakana for the classic look, Hangul jamo as a nod to Seoul, and a few code symbols.
const GLYPHS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ<>/{}[]=+*:;";
const CELL = 16;
const FPS = 24;
const BG = "5, 8, 6";

type Props = { active: boolean; className?: string };

/**
 * Canvas rain behind the hero. Writes straight to the canvas (no React state per frame),
 * pauses off-screen and in background tabs, and draws one still frame for reduced motion.
 */
export function MatrixRain({ active, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const controls = useRef({ start: () => {}, stop: () => {} });

  useEffect(() => {
    activeRef.current = active;
    if (active) controls.current.start();
    else controls.current.stop();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;
    let running = false;

    const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(width / CELL);
      // Only ~55% of columns carry a stream, so the field reads as texture rather than a wall.
      drops = Array.from({ length: cols }, () => (Math.random() < 0.55 ? Math.random() * -(height / CELL) : -Infinity));
      speeds = Array.from({ length: cols }, () => 0.35 + Math.random() * 0.75);
      ctx.fillStyle = `rgb(${BG})`;
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${CELL - 2}px ui-monospace, "SFMono-Regular", Menlo, monospace`;
      ctx.textBaseline = "top";
    };

    const step = () => {
      ctx.fillStyle = `rgba(${BG}, 0.1)`;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < drops.length; i++) {
        if (drops[i] === -Infinity) continue;
        const x = i * CELL;
        const y = Math.floor(drops[i]) * CELL;
        // The previous head turns green; the new head is drawn near-white.
        ctx.fillStyle = "rgba(76, 214, 124, 0.75)";
        ctx.fillText(glyph(), x, y - CELL);
        ctx.fillStyle = "rgba(220, 255, 232, 0.95)";
        ctx.fillText(glyph(), x, y);
        drops[i] += speeds[i];
        if (y > height && Math.random() > 0.97) drops[i] = Math.random() * -8;
      }
    };

    const loop = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / FPS) return;
      last = now;
      step();
    };

    const start = () => {
      if (running || reduce || !visible || !activeRef.current) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    controls.current = { start, stop };

    resize();
    if (reduce) {
      for (let i = 0; i < 90; i++) step();
    } else {
      // Pre-roll so the first painted frame already has trails instead of an empty field.
      for (let i = 0; i < 40; i++) step();
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      for (let i = 0; i < 40; i++) step();
    });
    ro.observe(canvas);

    start();
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} data-active={active} aria-hidden />;
}
