/**
 * Languages. English launches; the others are switched on by adding them here
 * with `enabled: true` and providing translated content.
 * Layout already uses logical CSS (start/end), so Arabic mirrors correctly.
 */
export const LOCALES = {
  en: { label: "English", dir: "ltr", enabled: true },
  vi: { label: "Tiếng Việt", dir: "ltr", enabled: false },
  tr: { label: "Türkçe", dir: "ltr", enabled: false },
  ar: { label: "العربية", dir: "rtl", enabled: false },
} as const;

export type Locale = keyof typeof LOCALES;
export const DEFAULT_LOCALE: Locale = "en";
export const dirOf = (l: Locale) => LOCALES[l].dir;
