import type { MetadataRoute } from "next";
import { GUIDE_SLUGS } from "@/content/guides";
import { localizedPath } from "@/content/paths";
import { SITE_URL } from "@/lib/constants";

const PUBLIC_PATHS = ["/", "/faq", ...GUIDE_SLUGS.map((slug) => `/guides/${slug}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.flatMap((enPath) => {
    const en = SITE_URL + localizedPath("en", enPath);
    const bn = SITE_URL + localizedPath("bn", enPath);
    const languages = { en, bn };
    return [
      { url: en, alternates: { languages } },
      { url: bn, alternates: { languages } },
    ];
  });
}
