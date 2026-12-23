import { buttonVariants } from "@/components/ui/button";
import { localizedPath } from "@/content/paths";
import { TOOLS, TOOL_SLUGS, type ToolSlug } from "@/content/tools";
import type { Locale } from "@/i18n/config";
import { COMPANY, SITE_URL } from "@/lib/constants";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator } from "./calculators";
import { JsonLd } from "./json-ld";
import { PublicShell } from "./public-shell";
import { publicMetadata } from "./public-metadata";

type Props = { params: Promise<{ slug: string }> };

const isToolSlug = (slug: string): slug is ToolSlug => (TOOL_SLUGS as string[]).includes(slug);

export const toolStaticParams = () => TOOL_SLUGS.map((slug) => ({ slug }));

export async function toolMetadata({ params }: Props) {
  const { slug } = await params;
  if (!isToolSlug(slug)) return {};
  const locale = (await getLocale()) as Locale;
  const tool = TOOLS[slug][locale];
  return publicMetadata({ locale, enPath: `/tools/${slug}`, title: `${tool.title} | Finance OS`, description: tool.description });
}

/** A free calculator: a direct answer with a worked example, the calculator, then how it works. */
export async function ToolPage({ params }: Props) {
  const { slug } = await params;
  if (!isToolSlug(slug)) notFound();
  const locale = (await getLocale()) as Locale;
  const tool = TOOLS[slug][locale];
  const t = await getTranslations("Landing");
  const enPath = `/tools/${slug}`;

  return (
    <PublicShell enPath={enPath}>
      <JsonLd
        data={{
          "@type": "WebApplication",
          name: tool.title,
          description: tool.description,
          url: SITE_URL + localizedPath(locale, enPath),
          inLanguage: locale,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any (web browser)",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
          publisher: COMPANY,
        }}
      />
      <article className="mx-auto max-w-3xl px-4 pb-20 pt-10">
        <p className="text-sm font-medium text-primary">{t("toolsTitle")}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{tool.title}</h1>
        <p className="mt-6 text-lg">{tool.summary}</p>
        <Calculator slug={slug} labels={tool.labels} locale={locale} />
        {tool.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="text-xl font-semibold">{section.heading}</h2>
            {section.body.map((para) => (
              <p key={para} className="mt-3 text-muted-foreground">
                {para}
              </p>
            ))}
          </section>
        ))}
        <Link href="/onboarding" className={buttonVariants({ size: "lg", className: "mt-10" })}>
          {t("startCta")}
        </Link>
      </article>
    </PublicShell>
  );
}
