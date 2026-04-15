/** Locales soportados por la app (extensible). */
export const SUPPORTED_APP_LOCALES = ["es", "en"] as const;

export type AppLocale = (typeof SUPPORTED_APP_LOCALES)[number];

export const DEFAULT_APP_LOCALE: AppLocale = "es";

export function isAppLocale(value: string): value is AppLocale {
  return (SUPPORTED_APP_LOCALES as readonly string[]).includes(value);
}
