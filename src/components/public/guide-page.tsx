import { buttonVariants } from "@/components/ui/button";
import { GUIDES } from "@/content/guides";
import { localizedPath } from "@/content/paths";
import type { Locale } from "@/i18n/config";
import { SITE_URL } from "@/lib/constants";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "./json-ld";
import { PublicShell } from "./public-shell";
import { publicMetadata } from "./public-metadata";

type Props = { params: Promise<{ slug: string }> };

export const guideStaticParams = () => Object.keys(GUIDES).map((slug) => ({ slug }));

export async function guideMetadata({ params }: Props) {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const entry = GUIDES[slug];
  const guide = entry?.[locale];
  if (!guide) return {};
  const metadata = publicMetadata({
    locale,
    enPath: `/guides/${slug}`,
    title: `${guide.title} | Finance OS`,
    description: guide.description,
    type: "article",
  });
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, type: "article", publishedTime: entry.published, modifiedTime: entry.updated },
  };
}

/** A short how-to that opens with a direct answer, marked up as an Article. */
export async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const entry = GUIDES[slug];
  const guide = entry?.[locale];
  if (!guide) notFound();
  const t = await getTranslations("Landing");
  const enPath = `/guides/${slug}`;

  return (
    <PublicShell enPath={enPath}>
      <JsonLd
        data={{
          "@type": "Article",
          headline: guide.title,
          description: guide.description,
          inLanguage: locale,
          url: SITE_URL + localizedPath(locale, enPath),
          datePublished: entry.published,
          dateModified: entry.updated,
          publisher: { "@type": "Organization", name: "Finance OS", url: SITE_URL },
        }}
      />
      <article className="mx-auto max-w-3xl px-4 pb-20 pt-10">
        <p className="text-sm font-medium text-primary">{t("guidesTitle")}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{guide.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          <time dateTime={entry.updated}>
            {t("updatedOn", {
              date: new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { dateStyle: "long" }).format(
                new Date(entry.updated)
              ),
            })}
          </time>
        </p>
        <p className="mt-6 text-lg">{guide.summary}</p>
        {guide.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="text-xl font-semibold">{section.heading}</h2>
            {section.body.map((para) => (
              <p key={para} className="mt-3 text-muted-foreground">
                {para}
              </p>
            ))}
            {section.steps && (
              <ol className="mt-3 list-decimal space-y-2 pl-6 text-muted-foreground">
                {section.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </section>
        ))}
        <Link href="/onboarding" className={buttonVariants({ size: "lg", className: "mt-10" })}>
          {t("startCta")}
        </Link>
      </article>
    </PublicShell>
  );
}
