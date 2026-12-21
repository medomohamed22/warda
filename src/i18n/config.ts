export const LOCALES = ["ar", "en"] as const;
export type Lang = (typeof LOCALES)[number];
export const DEFAULT_LANG: Lang = "ar";

export const isLang = (v: string): v is Lang => (LOCALES as readonly string[]).includes(v);
export const dirOf = (l: Lang) => (l === "ar" ? "rtl" : "ltr");

const fmt = { ar: new Intl.NumberFormat("ar-EG"), en: new Intl.NumberFormat("en-EG") };
export const num = (l: Lang, n: number) => fmt[l].format(n);
export const money = (l: Lang, n: number) => (l === "ar" ? `${fmt.ar.format(n)} ج.م` : `EGP ${fmt.en.format(n)}`);

/** Pick the field in the current language, falling back to Arabic. */
export function tr<T extends Record<string, unknown>>(l: Lang, row: T, field: string): string {
  const v = row[`${field}_${l}`] ?? row[`${field}_ar`];
  return typeof v === "string" ? v : "";
}
