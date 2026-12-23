import { buttonVariants } from "@/components/ui/button";
import { COMPANY } from "@/lib/constants";
import type { Locale } from "@/i18n/config";
import { localizedPath } from "@/content/paths";
import { GUIDES, GUIDE_SLUGS } from "@/content/guides";
import { TOOLS, TOOL_SLUGS } from "@/content/tools";
import { Languages } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";

/** Header and footer for the indexable public pages (landing, FAQ, guides). */
export async function PublicShell({ enPath, children }: { enPath: string; children: React.ReactNode }) {
  const t = await getTranslations("Landing");
  const locale = (await getLocale()) as Locale;
  const other: Locale = locale === "bn" ? "en" : "bn";
  const href = (path: string) => localizedPath(locale, path);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2"
      >
        {t("skipToContent")}
      </a>

      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link href={href("/")} className="text-lg font-semibold">
          Finance OS
        </Link>
        <nav className="flex items-center gap-2">
          {/* A full page load is needed to switch language: <html lang> and the
              message bundle come from the root layout, which client navigation keeps. */}
          <a
            href={localizedPath(other, enPath)}
            hrefLang={other}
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

      <main id="content">{children}</main>

      <footer className="border-t border-border/60 px-4 py-8 text-sm text-muted-foreground">
        <nav className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-6 gap-y-2">
          <Link href={href("/faq")} className="hover:text-foreground">
            {t("navFaq")}
          </Link>
          {GUIDE_SLUGS.map((slug) => (
            <Link key={slug} href={href(`/guides/${slug}`)} className="hover:text-foreground">
              {GUIDES[slug][locale].title}
            </Link>
          ))}
          {TOOL_SLUGS.map((slug) => (
            <Link key={slug} href={href(`/tools/${slug}`)} className="hover:text-foreground">
              {TOOLS[slug][locale].title}
            </Link>
          ))}
        </nav>
        <p className="mt-4 text-center">{t("footer")}</p>
        <p className="mt-1 text-center">
          {t.rich("companyBy", {
            company: (chunks) => (
              <a href={COMPANY.url} className="hover:text-foreground hover:underline">
                {chunks}
              </a>
            ),
          })}
        </p>
      </footer>
    </div>
  );
}
