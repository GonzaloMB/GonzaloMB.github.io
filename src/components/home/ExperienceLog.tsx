"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import styles from "./ExperienceLog.module.css";

export type LogEntry = {
  id: string;
  hash: string;
  range: string;
  title: string;
  company: string;
  city: string;
  head: boolean;
  projects: { name: string; text: string }[];
};

/**
 * `git log --graph` for a career. The rail draws itself as the section scrolls past,
 * and each commit node lights up once the rail reaches it.
 */
export function ExperienceLog({ entries }: { entries: LogEntry[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 32, restDelta: 0.001 });

  return (
    <ol ref={ref} role="list" className={styles.log}>
      <span className={styles.railTrack} aria-hidden />
      <motion.span className={styles.rail} style={{ scaleY: reduce ? 1 : progress }} aria-hidden />
      {entries.map((e) => (
        <Commit key={e.id} entry={e} />
      ))}
    </ol>
  );
}

function Commit({ entry }: { entry: LogEntry }) {
  const ref = useRef<HTMLLIElement>(null);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setReached(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -40% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <li ref={ref} className={styles.commit} data-reached={reached}>
      <span className={styles.node} aria-hidden />
      <div className={styles.headline}>
        <span className={styles.hash} aria-hidden>
          {entry.hash}
        </span>
        {entry.head && (
          <span className={styles.ref} aria-hidden>
            (HEAD → main)
          </span>
        )}
        <span className={`${styles.range} tabular`}>{entry.range}</span>
      </div>
      <h3 className={styles.title}>{entry.title}</h3>
      <p className={styles.company}>
        {entry.company} <span className={styles.sep}>·</span> {entry.city}
      </p>
      <ul role="list" className={styles.projects}>
        {entry.projects.map((p) => (
          <li key={p.name} className={styles.project}>
            <span className={styles.projectName}>{p.name}</span>
            <span className={styles.projectText}>{p.text}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}
