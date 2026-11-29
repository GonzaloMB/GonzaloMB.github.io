"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Figure } from "@/content/profile";
import { AsciiFigure, FIGURE_CAPTION } from "../motion/AsciiFigure";
import styles from "./Home.module.css";

export type SideItem = {
  id: string;
  name: string;
  /** Short status column of the listing: running for customers, open source, or an SAP example. */
  tag: "live" | "oss" | "sap";
  /** Right-hand column of the listing. */
  meta: string;
  kind: string;
  text: string;
  stack?: string;
  links: { href: string; label: string; external?: boolean }[];
  figure: Figure;
};

type Props = { items: SideItem[]; figureLabel: string };

const noop = () => () => {};

/** False on the server and during hydration, true once React runs in the browser. */
function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

/** Side projects as an `ls -l`: the row under the pointer fills the details and redraws the figure. */
export function SideList({ items, figureLabel }: Props) {
  const [picked, setPicked] = useState(items[0].id);
  const [hover, setHover] = useState<string | null>(null);
  const shownId = hover ?? picked;
  const shown = items.find((i) => i.id === shownId) ?? items[0];
  const hydrated = useHydrated();

  return (
    <div className={styles.sideLayout}>
      <div>
        <p className={styles.lsTotal} aria-hidden>
          total {items.length}
        </p>
        <ul role="list" className={styles.lsList}>
          {items.map((i) => (
            <li key={i.id}>
              <button
                type="button"
                className={styles.lsRow}
                aria-pressed={i.id === picked}
                aria-controls={`side-${i.id}`}
                onClick={() => setPicked(i.id)}
                onMouseEnter={() => setHover(i.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i.id)}
                onBlur={() => setHover(null)}
              >
                <span className={styles.lsTag} data-live={i.tag === "live" || undefined}>
                  {i.tag}
                </span>
                <span className={styles.lsName}>{i.name}/</span>
                <span className={styles.lsMeta}>{i.meta}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className={styles.sideDetails} data-ready={hydrated || undefined}>
          {items.map((i) => (
            <article key={i.id} id={`side-${i.id}`} className={styles.sideDetail} data-active={i.id === shownId || undefined}>
              <h3 className="sr-only">{i.name}</h3>
              <p className={styles.sideKind}>{i.kind}</p>
              <p className={styles.sideText}>{i.text}</p>
              {i.stack && <p className={styles.sideStack}>{i.stack}</p>}
              <p className={styles.sideLinks}>
                {i.links.map((l) =>
                  l.external ? (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="link">
                      {l.label} ↗
                    </a>
                  ) : (
                    <Link key={l.href} href={l.href} className="link">
                      {l.label} →
                    </Link>
                  ),
                )}
              </p>
            </article>
          ))}
        </div>
      </div>

      <div className={`${styles.torusWrap} ${styles.sideFigure}`}>
        <AsciiFigure kind={shown.figure} className={`${styles.torus} ${styles.art}`} label={`${figureLabel}: ${shown.name}`} />
        <span className={styles.torusCaption} aria-hidden>
          fig. 1 — {FIGURE_CAPTION[shown.figure]}
        </span>
      </div>
    </div>
  );
}
