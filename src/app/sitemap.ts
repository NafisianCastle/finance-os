import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

const languages = { en: SITE_URL, bn: `${SITE_URL}/bn` };

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, alternates: { languages } },
    { url: `${SITE_URL}/bn`, alternates: { languages } },
  ];
}
