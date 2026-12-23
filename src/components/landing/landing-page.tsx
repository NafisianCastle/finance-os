import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { HandCoins, PiggyBank, ShoppingCart, Wallet, WifiOff, Zap } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { JsonLd } from "@/components/public/json-ld";
import { PublicShell } from "@/components/public/public-shell";
import { localizedPath } from "@/content/paths";
import type { Locale } from "@/i18n/config";
import { COMPANY, SITE_URL } from "@/lib/constants";
import { SignedInRedirect } from "./signed-in-redirect";

const FEATURES = [
  { id: "quickAdd", icon: Zap },
  { id: "accounts", icon: Wallet },
  { id: "budgets", icon: PiggyBank },
  { id: "smartBuy", icon: ShoppingCart },
  { id: "debts", icon: HandCoins },
  { id: "offline", icon: WifiOff },
] as const;

const STEPS = ["step1", "step2", "step3"] as const;

/** Public, server-rendered home page: the page search engines and AI crawlers index. */
export async function LandingPage() {
  const t = await getTranslations("Landing");
  const locale = (await getLocale()) as Locale;

  return (
    <PublicShell enPath="/">
      <JsonLd
        data={{
          "@type": "WebApplication",
          name: "Finance OS",
          url: SITE_URL + localizedPath(locale, "/"),
          description: t("metaDescription"),
          inLanguage: locale,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any (web browser, installable PWA)",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
          countriesSupported: "BD",
          publisher: COMPANY,
        }}
      />
      <SignedInRedirect />
      <section className="mx-auto max-w-3xl px-4 pb-16 pt-10 text-center sm:pt-16">
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-5xl">{t("heroTitle")}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">{t("heroBody")}</p>
        <div className="mt-8 flex flex-col items-center gap-3">
          <Link href="/onboarding" className={buttonVariants({ size: "lg" })}>
            {t("getStarted")}
          </Link>
          <p className="text-sm text-muted-foreground">{t("noAccountNeeded")}</p>
        </div>
      </section>

      <section aria-labelledby="features-title" className="mx-auto max-w-5xl px-4 pb-16">
        <h2 id="features-title" className="mb-6 text-center text-2xl font-semibold">
          {t("featuresTitle")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ id, icon: Icon }) => (
            <Card key={id}>
              <CardHeader>
                <Icon className="mb-2 h-6 w-6 text-primary" aria-hidden="true" />
                <CardTitle className="text-base">{t(`feature_${id}_title`)}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{t(`feature_${id}_body`)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-title" className="mx-auto max-w-3xl px-4 pb-16">
        <h2 id="how-title" className="mb-6 text-center text-2xl font-semibold">
          {t("howTitle")}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step} className="rounded-2xl border border-border/60 p-4">
              <span className="text-sm font-semibold text-primary">{i + 1}</span>
              <h3 className="mt-1 font-semibold">{t(`${step}_title`)}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t(`${step}_body`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20 text-center">
        <h2 className="text-2xl font-semibold">{t("ctaTitle")}</h2>
        <p className="mt-2 text-muted-foreground">{t("ctaBody")}</p>
        <Link href="/onboarding" className={cn(buttonVariants({ size: "lg" }), "mt-6")}>
          {t("getStarted")}
        </Link>
      </section>
    </PublicShell>
  );
}
