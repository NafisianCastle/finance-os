import type { MetadataRoute } from "next";
import { GUIDES, GUIDE_SLUGS } from "@/content/guides";
import { localizedPath } from "@/content/paths";
import { TOOL_SLUGS } from "@/content/tools";
import { SITE_URL } from "@/lib/constants";

const PUBLIC_PAGES: { enPath: string; lastModified?: string }[] = [
  { enPath: "/" },
  { enPath: "/faq" },
  ...GUIDE_SLUGS.map((slug) => ({ enPath: `/guides/${slug}`, lastModified: GUIDES[slug].updated })),
  ...TOOL_SLUGS.map((slug) => ({ enPath: `/tools/${slug}` })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.flatMap(({ enPath, lastModified }) => {
    const en = SITE_URL + localizedPath("en", enPath);
    const bn = SITE_URL + localizedPath("bn", enPath);
    const languages = { en, bn };
    return [
      { url: en, lastModified, alternates: { languages } },
      { url: bn, lastModified, alternates: { languages } },
    ];
  });
}
