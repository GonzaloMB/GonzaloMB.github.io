import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { excerpt, renderMarkdown, renderProse, type TocEntry } from "./markdown";

/**
 * content/posts/<slug>/en.md is the original and owns date and tags.
 * es.md / ko.md are optional translations; a missing one falls back to English with a notice.
 */
const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export type PostMeta = {
  slug: string;
  number: string;
  title: string;
  date: string;
  tags: string[];
  summary: string;
  readingMinutes: number;
  /** Language the body is actually written in. */
  contentLang: Locale;
  translated: boolean;
};

export type Post = PostMeta & {
  html: string;
  toc: TocEntry[];
  prev: PostMeta | null;
  next: PostMeta | null;
};

type Source = { data: Record<string, unknown>; content: string };

function readSource(slug: string, lang: Locale): Source | null {
  const file = path.join(POSTS_DIR, slug, `${lang}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { data, content };
}

function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function readingMinutes(markdown: string, lang: Locale): number {
  const codeLines = (markdown.match(/```[\s\S]*?```/g) ?? []).join("\n").split("\n").length;
  const prose = markdown.replace(/```[\s\S]*?```/g, " ");
  const minutes =
    lang === "ko" ? prose.replace(/\s+/g, "").length / 500 : prose.split(/\s+/).filter(Boolean).length / 220;
  return Math.max(1, Math.round(minutes + codeLines / 40));
}

export function getSlugs(): string[] {
  return fs
    .readdirSync(POSTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(POSTS_DIR, d.name, `${defaultLocale}.md`)))
    .map((d) => d.name);
}

const metaCache = new Map<Locale, PostMeta[]>();

/** All posts for a language, newest first. Drawing numbers follow publication order: GMB-001 is the oldest. */
export function getAllPosts(lang: Locale): PostMeta[] {
  const cached = metaCache.get(lang);
  if (cached) return cached;

  const base = getSlugs().map((slug) => {
    const original = readSource(slug, defaultLocale)!;
    const translation = lang === defaultLocale ? null : readSource(slug, lang);
    const source = translation ?? original;
    const contentLang: Locale = translation ? lang : defaultLocale;
    return {
      slug,
      title: String(source.data.title ?? original.data.title ?? slug),
      date: toIsoDate(original.data.date),
      tags: (original.data.tags as string[] | undefined) ?? [],
      summary: String(source.data.summary ?? original.data.summary ?? excerpt(source.content)),
      readingMinutes: readingMinutes(source.content, contentLang),
      contentLang,
      translated: translation !== null || lang === defaultLocale,
    };
  });

  const chronological = [...base].sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  const numbered = chronological.map((p, i) => ({ ...p, number: `GMB-${String(i + 1).padStart(3, "0")}` }));
  const posts = numbered.reverse();
  metaCache.set(lang, posts);
  return posts;
}

export async function getPost(slug: string, lang: Locale): Promise<Post | null> {
  const posts = getAllPosts(lang);
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) return null;
  const meta = posts[index];
  const source = readSource(slug, meta.contentLang)!;
  const dict = getDictionary(lang);
  const { html, toc } = await renderMarkdown(source.content, {
    figureLabel: dict.blog.figure.toUpperCase(),
    copyLabel: dict.blog.copy,
  });
  return {
    ...meta,
    html,
    toc,
    // posts are newest first: "previous" is the older drawing
    prev: posts[index + 1] ?? null,
    next: posts[index - 1] ?? null,
  };
}

/** The letter that opens the drawing register: content/blog-intro/<lang>.md, falling back to English. */
export async function getBlogIntro(lang: Locale): Promise<{ title: string; html: string }> {
  const dir = path.join(process.cwd(), "content", "blog-intro");
  const file = [lang, defaultLocale].map((l) => path.join(dir, `${l}.md`)).find((f) => fs.existsSync(f))!;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { title: String(data.title ?? ""), html: await renderProse(content) };
}
