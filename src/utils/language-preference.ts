import type { Locale } from "./i18n";

export const languageCookie = "krak_language";
export const languageSwitchParam = "set-language";

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "fr";
}

export function preferredLanguage(header: string | null): Locale {
  let preferred: Locale = "en";
  let bestQuality = 0;

  for (const range of header?.split(",") ?? []) {
    const match =
      /^([a-z]{1,8})(?:-[a-z0-9]{1,8})*(?:\s*;\s*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i.exec(
        range.trim(),
      );
    const locale = match?.[1]?.toLowerCase();
    if (!match || !isLocale(locale)) continue;

    const quality = Number(match[2] ?? 1);
    if (quality > bestQuality) {
      preferred = locale;
      bestQuality = quality;
    }
  }

  return preferred;
}
