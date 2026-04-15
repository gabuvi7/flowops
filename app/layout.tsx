import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Suspense } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { QueryProvider } from "@/components/query-provider";
import { AuthProvider } from "@/components/auth-provider";
import { Toaster } from "sonner";
import "./globals.css";
import { BrandingProvider } from "@/components/i18n/branding-provider";
import { DEFAULT_APP_LOCALE } from "@/lib/i18n/config";
import { getBranding } from "@/lib/i18n/get-branding";

const defaultBranding = getBranding(DEFAULT_APP_LOCALE);

export const metadata: Metadata = {
  title: `${defaultBranding.productName} — ${defaultBranding.tagline}`,
  description: defaultBranding.positioningLong,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}
      >
        <BrandingProvider>
          <QueryProvider>
            <AuthProvider>
              <ThemeProvider>
                <Suspense fallback={null}>
                  {children}
                  <Analytics />
                  <SpeedInsights />
                </Suspense>
                <Toaster
                  position="top-right"
                  expand={false}
                  richColors
                  closeButton
                />
              </ThemeProvider>
            </AuthProvider>
          </QueryProvider>
        </BrandingProvider>
      </body>
    </html>
  );
}
