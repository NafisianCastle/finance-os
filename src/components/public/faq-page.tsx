import { buttonVariants } from "@/components/ui/button";
import { FAQ } from "@/content/faq";
import type { Locale } from "@/i18n/config";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { JsonLd } from "./json-ld";
import { PublicShell } from "./public-shell";
import { publicMetadata } from "./public-metadata";

export async function faqMetadata() {
  const t = await getTranslations("Landing");
  const locale = (await getLocale()) as Locale;
  return publicMetadata({ locale, enPath: "/faq", title: t("faqMetaTitle"), description: t("faqMetaDescription") });
}

/** Questions people ask about the app, each with a direct answer, marked up as an FAQPage. */
export async function FaqPage() {
  const t = await getTranslations("Landing");
  const locale = (await getLocale()) as Locale;
  const items = FAQ[locale];

  return (
    <PublicShell enPath="/faq">
      <JsonLd
        data={{
          "@type": "FAQPage",
          inLanguage: locale,
          mainEntity: items.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
      <article className="mx-auto max-w-3xl px-4 pb-20 pt-10">
        <h1 className="text-3xl font-bold tracking-tight">{t("faqTitle")}</h1>
        <div className="mt-8 space-y-8">
          {items.map(({ q, a }) => (
            <section key={q}>
              <h2 className="text-xl font-semibold">{q}</h2>
              <p className="mt-2 text-muted-foreground">{a}</p>
            </section>
          ))}
        </div>
        <Link href="/onboarding" className={buttonVariants({ size: "lg", className: "mt-10" })}>
          {t("startCta")}
        </Link>
      </article>
    </PublicShell>
  );
}
