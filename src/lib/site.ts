import type { Metadata } from "next";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import { links } from "@/content/profile";

export const SITE_URL = links.site;

/** `/es/blog/` → `/blog/`, so a path can be re-prefixed with another language. */
export function stripLocale(pathname: string): string {
  const rest = pathname.replace(/^\/(en|es|ko)(?=\/|$)/, "");
  return rest === "" ? "/" : rest;
}

export function localePath(lang: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `/${lang}${clean}`;
}

/** Canonical + hreflang alternates for a path that exists in every language. */
export function alternates(lang: Locale, path = "/"): Metadata["alternates"] {
  return {
    canonical: localePath(lang, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [localeLabels[l].intl, localePath(l, path)])),
      "x-default": localePath("en", path),
    },
  };
}
