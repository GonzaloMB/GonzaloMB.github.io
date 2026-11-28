"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { fmt, formatDate, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { PostMeta } from "@/lib/posts";
import { localePath } from "@/lib/site";
import styles from "./Blueprint.module.css";

type Props = { lang: Locale; posts: PostMeta[]; t: Dictionary["blog"] };

/** The drawing register: every note as a row, filterable by title, tag, number or date in any language. */
export function BlogIndex({ lang, posts, t }: Props) {
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());

  const rows = useMemo(
    () =>
      posts.map((p) => ({
        post: p,
        haystack: [p.title, p.summary, p.number, p.date, formatDate(p.date, lang), ...p.tags].join(" ").toLowerCase(),
      })),
    [posts, lang],
  );
  const visible = q ? rows.filter((r) => r.haystack.includes(q)) : rows;

  return (
    <div className={styles.register}>
      <div className={styles.filterRow}>
        <label className={styles.filter}>
          <span className={styles.filterPrompt} aria-hidden>
            filter:
          </span>
          <span className="sr-only">{t.search}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
            className={styles.filterInput}
            spellCheck={false}
            autoComplete="off"
          />
        </label>
        <span className={`${styles.count} tabular`} aria-live="polite">
          {fmt(t.count, { n: visible.length })}
        </span>
      </div>

      <div className={styles.table} role="table" aria-label={t.kicker}>
        <div className={`${styles.row} ${styles.rowHead}`} role="row">
          <span role="columnheader">{t.colNo}</span>
          <span role="columnheader">{t.colTitle}</span>
          <span role="columnheader">{t.colDate}</span>
          <span role="columnheader" className={styles.colTags}>
            {t.colTags}
          </span>
        </div>
        {visible.map(({ post: p }) => (
          <Link key={p.slug} href={localePath(lang, `/blog/${p.slug}/`)} className={styles.row} role="row">
            <span role="cell" className={`${styles.no} tabular`}>
              {p.number}
            </span>
            <span role="cell" className={styles.cellTitle}>
              <span className={styles.rowTitle}>{p.title}</span>
              <span className={styles.rowSummary}>{p.summary}</span>
            </span>
            <span role="cell" className={`${styles.date} tabular`}>
              {p.date}
            </span>
            <span role="cell" className={styles.colTags}>
              {p.tags.slice(0, 3).join(" · ")}
            </span>
          </Link>
        ))}
        {visible.length === 0 && <p className={styles.empty}>{fmt(t.noResults, { q: query })}</p>}
      </div>
    </div>
  );
}
