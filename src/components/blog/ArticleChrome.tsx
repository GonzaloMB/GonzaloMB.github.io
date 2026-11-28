"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import type { TocEntry } from "@/lib/markdown";
import styles from "./Blueprint.module.css";

/** A ruler pinned under the header; the fill tracks how far through the drawing you are. */
export function ReadingRuler() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return (
    <div className={styles.ruler} aria-hidden>
      <motion.span className={styles.rulerFill} style={{ scaleX: reduce ? scrollYProgress : scaleX }} />
    </div>
  );
}

/** Sheet index with the section currently under the reading line highlighted. */
export function SheetIndex({ toc, label }: { toc: TocEntry[]; label: string }) {
  const [active, setActive] = useState<string | null>(toc[0]?.id ?? null);

  useEffect(() => {
    const headings = toc.map((t) => document.getElementById(t.id)).filter((el): el is HTMLElement => Boolean(el));
    if (!headings.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    headings.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [toc]);

  if (!toc.length) return null;
  return (
    <nav className={styles.index} aria-label={label}>
      <p className={styles.indexLabel}>{label}</p>
      <ol role="list">
        {toc.map((t) => (
          <li key={t.id} data-depth={t.depth}>
            <a href={`#${t.id}`} aria-current={active === t.id ? "location" : undefined}>
              <span className={`${styles.indexNo} tabular`}>{t.number}</span>
              <span>{t.text}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Wires the copy buttons that the markdown pipeline renders into every spec panel. */
export function ProseEnhancer({ copied }: { copied: string }) {
  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      const button = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-copy]");
      if (!button) return;
      const code = button.closest(".bp-code")?.querySelector("pre")?.innerText ?? "";
      try {
        await navigator.clipboard.writeText(code);
        const label = button.textContent;
        button.textContent = copied;
        button.dataset.copied = "true";
        window.setTimeout(() => {
          button.textContent = label;
          delete button.dataset.copied;
        }, 1600);
      } catch {
        // Clipboard unavailable: the code is still selectable.
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [copied]);
  return null;
}
