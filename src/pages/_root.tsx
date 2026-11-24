import type { ReactNode } from "react";

import lightWoff2 from "../assets/fonts/calibre-light.woff2";
import regularWoff2 from "../assets/fonts/calibre-regular.woff2";
import ogImageJpeg from "../assets/og/chaisot-og-v1.jpg?url&no-inline";
import ogImageWebp from "../assets/og/chaisot-og-v1.webp?url&no-inline";
import { GlobalErrorBoundary } from "../components/client/GlobalErrorBoundary";
import { I18nProvider } from "../components/I18nProvider";
import ThemeProvider from "../components/ui/ThemeProvider";
import { htmlLang } from "../lib/i18n/locale-options";
import { messages } from "../lib/i18n/messages";
import { getLocale } from "../lib/i18n/request";

const siteOrigin = import.meta.env.VITE_SITE_ORIGIN ?? "http://localhost:3000";
const canonicalUrl = new URL("/", siteOrigin).href;
const ogImageWebpUrl = new URL(ogImageWebp, siteOrigin).href;
const ogImageJpegUrl = new URL(ogImageJpeg, siteOrigin).href;
const description = "Register your email address for Chaisot.";
const imageAlt = "Chaisot icon and wordmark";

export default function RootElement({ children }: { children: ReactNode }) {
  const locale = getLocale();
  return (
    <html lang={htmlLang(locale)}>
      <head>
        <title>Chaisot</title>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Chaisot" />
        <meta property="og:title" content="Chaisot" />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:locale" content="en_US" />
        <meta property="og:locale:alternate" content="th_TH" />
        <meta property="og:image" content={ogImageWebpUrl} />
        <meta property="og:image:type" content="image/webp" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={imageAlt} />
        <meta property="og:image" content={ogImageJpegUrl} />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={imageAlt} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Chaisot" />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImageWebpUrl} />
        <meta name="twitter:image:alt" content={imageAlt} />
        <link
          rel="preload"
          href={lightWoff2}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href={regularWoff2}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <ThemeProvider>
          <I18nProvider
            locale={locale}
            resources={{ en: messages.en, [locale]: messages[locale] }}
          >
            <GlobalErrorBoundary>{children}</GlobalErrorBoundary>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

export const getConfig = () => ({ render: "dynamic" as const });
