/**
 * Marca FlowOps: locale por defecto y API estable para el resto del código.
 * Bundles multi-idioma: `lib/i18n/`. En cliente: `useBranding()` desde `@/components/i18n/branding-provider`.
 */
import { DEFAULT_APP_LOCALE } from "@/lib/i18n/config";
import { getBranding } from "@/lib/i18n/get-branding";
import type { BrandingCopy } from "@/lib/i18n/branding-messages";

export const branding: BrandingCopy = getBranding(DEFAULT_APP_LOCALE);

export type Branding = BrandingCopy;

export { getBranding } from "@/lib/i18n/get-branding";
export type { BrandingCopy, BrandingLocale } from "@/lib/i18n/branding-messages";
export {
  DEFAULT_APP_LOCALE,
  SUPPORTED_APP_LOCALES,
  isAppLocale,
  type AppLocale,
} from "@/lib/i18n/config";
