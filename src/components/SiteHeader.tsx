"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath, stripLocale } from "@/lib/site";
import styles from "./SiteHeader.module.css";

type Props = { lang: Locale; nav: Dictionary["nav"] };

const ANCHOR_KEY = "gmb:lang-anchor";

/** Bottom edge of the sticky header: content above it is hidden, so that is the reading line. */
const readingLine = () => document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;

type Anchor = { id?: string; ratio: number };

/**
 * Where the reader is, in terms both languages share: the home section under the reading line and how far
 * into it (as a fraction, since translations differ in length), or else how far down the page.
 */
function readingAnchor(): Anchor {
  const line = readingLine();
  for (const el of [...document.querySelectorAll<HTMLElement>("main section[id]")].reverse()) {
    const top = el.getBoundingClientRect().top;
    if (top <= line) return { id: el.id, ratio: (line - top) / el.offsetHeight };
  }
  const room = document.documentElement.scrollHeight - window.innerHeight;
  return { ratio: room > 0 ? window.scrollY / room : 0 };
}

export function SiteHeader({ lang, nav }: Props) {
  const pathname = usePathname() ?? `/${lang}/`;
  const rest = stripLocale(pathname);
  const onBlog = rest.startsWith("/blog");
  const onCv = rest.startsWith("/cv");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // After a language switch, land on the same section in the other language instead of jumping to the top.
  useEffect(() => {
    let saved: Anchor | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(ANCHOR_KEY) ?? "null");
      sessionStorage.removeItem(ANCHOR_KEY);
    } catch {
      return;
    }
    if (!saved) return;
    const el = saved.id ? document.getElementById(saved.id) : null;
    const top = el
      ? el.getBoundingClientRect().top + window.scrollY - readingLine() + saved.ratio * el.offsetHeight
      : saved.ratio * (document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top, behavior: "instant" });
  }, [lang]);

  const rememberPlace = () => {
    try {
      sessionStorage.setItem(ANCHOR_KEY, JSON.stringify(readingAnchor()));
    } catch {
      // storage blocked: the switch still works, it just starts at the top
    }
  };

  const items = [
    { href: localePath(lang, "/#experience"), label: nav.work, key: "work", active: false, hideSm: true },
    { href: localePath(lang, "/#systems"), label: nav.systems, key: "systems", active: false, hideSm: true },
    { href: localePath(lang, "/blog/"), label: nav.blog, key: "blog", active: onBlog, hideSm: false },
    { href: localePath(lang, "/cv/"), label: nav.cv, key: "cv", active: onCv, hideSm: false },
  ];

  return (
    <header
      className={styles.header}
      data-scrolled={scrolled}
      data-theme={onBlog ? "blueprint" : onCv ? "paper" : "terminal"}
    >
      <div className={styles.inner}>
        <Link href={localePath(lang, "/")} className={`${styles.logo} pressable`} aria-label={nav.home}>
          <span className={styles.prompt}>gmb</span>
          <span className={styles.path}>:{onBlog ? "~/blog" : onCv ? "~/cv" : "~"}</span>
          <span className={styles.caret} aria-hidden>
            $
          </span>
        </Link>

        <nav className={styles.nav} aria-label={nav.menu}>
          <ol role="list" className={styles.list}>
            {items.map((item, i) => (
              <li key={item.key} className={item.hideSm ? styles.hideSm : undefined}>
                <Link
                  href={item.href}
                  className={styles.item}
                  aria-current={item.active ? "page" : undefined}
                >
                  <span className={styles.index} aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <div className={styles.langs} role="group" aria-label={nav.language}>
          {locales.map((l) => (
            <Link
              key={l}
              href={localePath(l, rest)}
              scroll={false}
              onClick={rememberPlace}
              hrefLang={l}
              lang={l}
              className={styles.lang}
              aria-current={l === lang ? "true" : undefined}
              title={localeLabels[l].name}
            >
              {localeLabels[l].short}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
