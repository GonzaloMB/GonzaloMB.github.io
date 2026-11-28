import type { Locale } from "../config";
import en, { type Dictionary } from "./en";
import es from "./es";
import ko from "./ko";

const dictionaries: Record<Locale, Dictionary> = { en, es, ko };

export function getDictionary(lang: Locale): Dictionary {
  return dictionaries[lang];
}

export type { Dictionary };
