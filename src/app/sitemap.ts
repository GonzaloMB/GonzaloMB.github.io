import type { MetadataRoute } from "next";
import { localeLabels, locales } from "@/i18n/config";
import { getAllPosts } from "@/lib/posts";
import { SITE_URL, localePath } from "@/lib/site";

export const dynamic = "force-static";

/** Every language version of a path, so each sitemap entry carries its hreflang siblings. */
const languages = (path: string) =>
  Object.fromEntries(locales.map((l) => [localeLabels[l].intl, `${SITE_URL}${localePath(l, path)}`]));

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/blog/", "/cv/"];
  const entries: MetadataRoute.Sitemap = locales.flatMap((lang) =>
    pages.map((p) => ({
      url: `${SITE_URL}${localePath(lang, p)}`,
      changeFrequency: "monthly" as const,
      alternates: { languages: languages(p) },
    })),
  );
  for (const lang of locales) {
    for (const post of getAllPosts(lang)) {
      const path = `/blog/${post.slug}/`;
      entries.push({
        url: `${SITE_URL}${localePath(lang, path)}`,
        lastModified: post.date,
        alternates: { languages: languages(path) },
      });
    }
  }
  return entries;
}
