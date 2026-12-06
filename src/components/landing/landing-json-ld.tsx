import { SITE_URL } from "@/lib/constants";

/** schema.org description of the app, so search and AI engines know what it is, what it costs and which languages it speaks. */
export function LandingJsonLd({ locale, description }: { locale: string; description: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Finance OS",
    url: locale === "bn" ? `${SITE_URL}/bn` : SITE_URL,
    description,
    inLanguage: locale,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any (web browser, installable PWA)",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
    countriesSupported: "BD",
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
