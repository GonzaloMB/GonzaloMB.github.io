export const locales = ["en", "es", "ko"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeLabels: Record<Locale, { short: string; name: string; intl: string; og: string }> = {
  en: { short: "EN", name: "English", intl: "en-US", og: "en_US" },
  es: { short: "ES", name: "Español", intl: "es-ES", og: "es_ES" },
  ko: { short: "KO", name: "한국어", intl: "ko-KR", og: "ko_KR" },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Text that changes per language. Every locale is required so nothing ships untranslated. */
export type L10n = Record<Locale, string>;

export function pick(text: L10n, lang: Locale): string {
  return text[lang];
}

/** Replaces `{name}` placeholders. Dictionaries stay plain data so they can cross the server/client boundary. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}

export function formatDate(iso: string, lang: Locale, style: "long" | "short" = "long"): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat(localeLabels[lang].intl, {
    year: "numeric",
    month: style === "long" ? "long" : "2-digit",
    day: style === "long" ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(date);
}

/** `2024-06` → `2024.06`, the format used across timelines and the CV. */
export function formatMonth(ym: string | null, presentLabel: string): string {
  return ym ? ym.replace("-", ".") : presentLabel;
}
