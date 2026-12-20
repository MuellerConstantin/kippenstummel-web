import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { StoreProvider } from "@/store";
import { NotificationProvider } from "@/contexts/NotificationProvider";
import { NotificationView } from "@/components/organisms/NotificationView";
import { RequireIdentInterceptor } from "@/components/organisms/ident/RequireIdentInterceptor";
import { UmamiTracker } from "@/components/organisms/UmamiTracker";
import { RuntimeConfigProvider } from "@/contexts/RuntimeConfigProvider";
import { PWAInstallProvider } from "@/contexts/PWAInstallProvider";
import { OfflineHandler } from "@/components/organisms/OfflineHandler";
import { InstallRequestNotificationHandler } from "@/components/organisms/InstallRequestNotificationHandler";
import { BASE_URL } from "@/lib/server/seo";

import "./globals.css";

/*
 * Loaded from the package instead of `next/font/google`: Google sometimes
 * serves font URLs without an extension, which breaks the Next 15 font loader
 * and fails the build at random (vercel/next.js#99114).
 */
const outfit = localFont({
  variable: "--font-outfit",
  src: [
    {
      path: "../../../node_modules/@fontsource/outfit/files/outfit-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../../node_modules/@fontsource/outfit/files/outfit-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
});

/*
 * Applies the stored theme before the first paint. The store only restores it
 * after hydration, which would otherwise flash the light theme on every load.
 * Mirrors the persisted `usability.darkMode` and its system default; errors
 * are ignored because `ThemeSwitcher` corrects the class once rehydrated.
 * redux-persist serializes each field of a slice on its own. A device that
 * still holds the slices under the legacy key has its theme there until the
 * store writes the slice under its own key; drop that fallback together with
 * the store's, after June 2027.
 */
const themeScript = `(function () {
  try {
    var dark;
    var usability;
    var stored = localStorage.getItem("persist:kippenstummel-usability");
    if (stored) {
      usability = { darkMode: JSON.parse(JSON.parse(stored).darkMode || "null") };
    } else {
      var legacy = localStorage.getItem("persist:kippenstummel");
      usability = legacy && JSON.parse(JSON.parse(legacy).usability || "null");
    }
    if (usability && typeof usability.darkMode === "boolean") {
      dark = usability.darkMode;
    }
    if (dark === undefined) {
      dark = matchMedia("(prefers-color-scheme: dark)").matches;
    }
    if (dark) document.documentElement.classList.add("dark");
  } catch (e) {}
})();`;

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Seo" });

  return {
    title: {
      default: t("title"),
      template: `%s · ${t("title")}`,
    },
    description: t("description"),
    openGraph: {
      type: "website",
      siteName: t("title"),
      title: t("ogTitle"),
      description: t("ogDescription"),
      url: `${BASE_URL}/${locale}`,
      locale: locale === "de" ? "de_DE" : "en_US",
      images: [
        {
          url: `${BASE_URL}/og-image.png`,
          width: 1200,
          height: 630,
          alt: t("ogTitle"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("ogTitle"),
      description: t("ogDescription"),
      images: [`${BASE_URL}/og-image.png`],
    },
    robots: {
      index: true,
      follow: true,
    },
    metadataBase: new URL(BASE_URL),
  };
}

export function generateViewport(): Viewport {
  return {
    width: "device-width",
    initialScale: 1,
    themeColor: "#16a34a",
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  modal,
  params,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    // The theme script sets the `dark` class before React hydrates.
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="icon" href="/favicon.svg" sizes="any" type="image/svg+xml" />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96.png"
          sizes="96x96"
        />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <meta name="apple-mobile-web-app-title" content="Kippenstummel" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <link rel="manifest" href={`/manifest.${locale}.json`} />
        <meta name="color-scheme" content="light dark" />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className={`${outfit.variable} bg-white dark:bg-slate-800`}>
        <NextIntlClientProvider>
          <StoreProvider>
            <NotificationProvider>
              <PWAInstallProvider>
                <RequireIdentInterceptor>
                  <RuntimeConfigProvider>
                    {children}
                    {modal}
                    <NotificationView />
                    <UmamiTracker />
                    <OfflineHandler />
                    <InstallRequestNotificationHandler />
                  </RuntimeConfigProvider>
                </RequireIdentInterceptor>
              </PWAInstallProvider>
            </NotificationProvider>
          </StoreProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
