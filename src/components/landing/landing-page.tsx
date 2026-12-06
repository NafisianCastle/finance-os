import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { HandCoins, Languages, PiggyBank, ShoppingCart, Wallet, WifiOff, Zap } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { LandingJsonLd } from "./landing-json-ld";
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
  const locale = await getLocale();
  // A full page load is needed to switch language: <html lang> and the
  // message bundle come from the root layout, which client navigation keeps.
  const otherLocaleHref = locale === "bn" ? "/" : "/bn";

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <LandingJsonLd locale={locale} description={t("metaDescription")} />
      <SignedInRedirect />
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2"
      >
        {t("skipToContent")}
      </a>

      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <span className="text-lg font-semibold">Finance OS</span>
        <nav className="flex items-center gap-2">
          <a
            href={otherLocaleHref}
            hrefLang={locale === "bn" ? "en" : "bn"}
            aria-label={t("switchLanguageLabel")}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <Languages className="h-4 w-4" aria-hidden="true" />
            {t("switchLanguage")}
          </a>
          <Link href="/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
            {t("signIn")}
          </Link>
        </nav>
      </header>

      <main id="content">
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
      </main>

      <footer className="border-t border-border/60 px-4 py-6 text-center text-sm text-muted-foreground">
        {t("footer")}
      </footer>
    </div>
  );
}
