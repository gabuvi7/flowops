"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppLocale } from "@/lib/i18n/config";
import { DEFAULT_APP_LOCALE, isAppLocale } from "@/lib/i18n/config";
import { getBranding } from "@/lib/i18n/get-branding";
import type { BrandingCopy } from "@/lib/i18n/branding-messages";

type BrandingContextValue = {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  branding: BrandingCopy;
};

const BrandingContext = createContext<BrandingContextValue | null>(null);

export function BrandingProvider({
  children,
  initialLocale = DEFAULT_APP_LOCALE,
}: {
  children: ReactNode;
  initialLocale?: AppLocale;
}) {
  const [locale, setLocaleState] = useState<AppLocale>(() =>
    isAppLocale(initialLocale) ? initialLocale : DEFAULT_APP_LOCALE
  );

  const setLocale = useCallback((next: AppLocale) => {
    setLocaleState(isAppLocale(next) ? next : DEFAULT_APP_LOCALE);
  }, []);

  const branding = useMemo(() => getBranding(locale), [locale]);

  const value = useMemo(
    () => ({ locale, setLocale, branding }),
    [locale, setLocale, branding]
  );

  return (
    <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>
  );
}

/**
 * Copy de marca según el locale activo (por defecto `es`).
 * Si no hay provider, devuelve el locale por defecto sin fallar (tests / storybook).
 */
export function useBranding(): BrandingContextValue {
  const ctx = useContext(BrandingContext);
  if (ctx) return ctx;
  return {
    locale: DEFAULT_APP_LOCALE,
    setLocale: () => {},
    branding: getBranding(DEFAULT_APP_LOCALE),
  };
}
