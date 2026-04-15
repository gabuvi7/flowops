import { DEFAULT_APP_LOCALE, isAppLocale, type AppLocale } from "./config";
import { brandingByLocale, type BrandingCopy } from "./branding-messages";

/**
 * Resuelve el copy de marca para un locale.
 * En componentes cliente preferí `useBranding()` para reaccionar a cambios de idioma.
 */
export function getBranding(locale: string = DEFAULT_APP_LOCALE): BrandingCopy {
  const key: AppLocale = isAppLocale(locale) ? locale : DEFAULT_APP_LOCALE;
  return { ...brandingByLocale[key] } satisfies BrandingCopy;
}
