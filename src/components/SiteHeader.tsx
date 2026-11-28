"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath, stripLocale } from "@/lib/site";
import styles from "./SiteHeader.module.css";

type Props = { lang: Locale; nav: Dictionary["nav"] };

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
