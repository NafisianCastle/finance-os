import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SerwistProvider } from "@serwist/next/react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider } from "@/components/ui/toast";
import { ConfirmDialogProvider } from "@/components/ui/confirm-dialog";
import { UpdateBanner } from "@/components/update-banner";
import "./globals.css";
import { Geist, Hind_Siliguri } from "next/font/google";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/constants";
import { ogImage } from "@/components/public/public-metadata";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});
const bengali = Hind_Siliguri({subsets:['bengali','latin'],weight:['400','500','600','700'],variable:'--font-bengali',display:'swap'});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Finance OS",
  description: "Personal financial intelligence assistant",
  // App screens hold private, per-device data and have nothing to rank.
  // Public pages (the landing pages) override this to index.
  robots: { index: false, follow: true },
  manifest: "/manifest.json",
  // Google Search Console ownership check for the URL-prefix property.
  verification: { google: "gJVfmTK41ypSgzDrlICbW-oXsQvtCwzgR1BP3uVqiF4" },
  // Without these, browsers and Google fall back to /favicon.ico, which
  // doesn't exist; search results show the site's favicon next to its link.
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/icon-192.png",
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Finance OS" },
  // Preview for links to app screens; public pages set their own language's.
  openGraph: { siteName: "Finance OS", images: ogImage("en") },
  twitter: { card: "summary_large_image", images: ogImage("en") },
};

export const viewport: Viewport = {
  themeColor: "#0a6b57",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning className={cn("font-sans", geist.variable, bengali.variable)}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <SerwistProvider swUrl="/sw.js" disable={process.env.NODE_ENV === "development"}>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
              <ToastProvider>
                <ConfirmDialogProvider>
                  <UpdateBanner />
                  {children}
                </ConfirmDialogProvider>
              </ToastProvider>
            </ThemeProvider>
          </SerwistProvider>
        </NextIntlClientProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
