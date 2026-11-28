import type { Locale } from "./config";
import enDictionary from "./dictionaries/en.json";
import swDictionary from "./dictionaries/sw.json";

export type Dictionary = typeof enDictionary;

const dictionaries: Record<Locale, Dictionary> = {
  en: enDictionary,
  sw: swDictionary,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.en;
}

