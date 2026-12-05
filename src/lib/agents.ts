import { links, person } from "@/content/profile";
import { openSource } from "@/content/projects";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllPosts, getPostSource } from "./posts";
import { SITE_URL, localePath } from "./site";

const markdownUrl = (lang: Locale, slug: string) => `${SITE_URL}${localePath(lang, `/blog/${slug}/index.md`)}`;

export function postMarkdown(slug: string, lang: Locale): string | null {
  const post = getPostSource(slug, lang);
  if (!post) return null;
  const { meta, markdown } = post;
  return [
    `# ${meta.title}`,
    `> ${meta.summary}`,
    [`Author: ${person.name}`, `Published: ${meta.date}`, `Canonical: ${SITE_URL}${localePath(lang, `/blog/${slug}/`)}`, `Tags: ${meta.tags.join(", ")}`].join("\n"),
    markdown.trim().replace(/\]\(\//g, `](${SITE_URL}/`),
    "",
  ].join("\n\n");
}

export function llmsTxt(): string {
  const projects = openSource.map((p) => `- [${p.name}](${p.url}): ${p.summary} Install: \`${p.install}\``);
  const posts = getAllPosts(defaultLocale).map((p) => `- [${p.title}](${markdownUrl(defaultLocale, p.slug)}): ${p.summary}`);
  const translations = locales
    .filter((l) => l !== defaultLocale)
    .map((l) => `- [Engineering notes (${l})](${SITE_URL}${localePath(l, "/blog/")}): ${getDictionary(l).meta.blogDescription}`);
  return [
    `# ${person.name}`,
    `> ${getDictionary(defaultLocale).meta.siteDescription}`,
    "## Open source: Claude Code mods and tools",
    projects.join("\n"),
    "## Engineering notes",
    posts.join("\n"),
    "## Optional",
    [
      `- [CV](${SITE_URL}${localePath(defaultLocale, "/cv/")}): experience, systems and skills`,
      `- [RSS](${SITE_URL}${localePath(defaultLocale, "/feed.xml")}): new posts`,
      `- [GitHub](${links.github}): all repositories`,
      ...translations,
    ].join("\n"),
    "",
  ].join("\n\n");
}
