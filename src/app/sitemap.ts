import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { getAllPosts } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/blog/", "/cv/"];
  const entries: MetadataRoute.Sitemap = locales.flatMap((lang) =>
    pages.map((p) => ({ url: `${SITE_URL}/${lang}${p}`, changeFrequency: "monthly" as const })),
  );
  for (const lang of locales) {
    for (const post of getAllPosts(lang)) {
      entries.push({ url: `${SITE_URL}/${lang}/blog/${post.slug}/`, lastModified: post.date });
    }
  }
  return entries;
}
