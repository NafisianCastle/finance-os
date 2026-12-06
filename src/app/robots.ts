import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

// Crawling stays open so crawlers can see each app screen's noindex tag
// (set in the root layout); only the landing pages opt in to indexing.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
