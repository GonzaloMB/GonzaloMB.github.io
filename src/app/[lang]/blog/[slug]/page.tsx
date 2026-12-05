import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProseEnhancer, ReadingRuler, SheetIndex } from "@/components/blog/ArticleChrome";
import { RevealRoot } from "@/components/motion/RevealRoot";
import styles from "@/components/blog/Blueprint.module.css";
import { Sheet } from "@/components/blog/Sheet";
import { TitleBlock } from "@/components/blog/TitleBlock";
import { fmt, formatDate, isLocale, localeLabels, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllPosts, getPost, getSlugs } from "@/lib/posts";
import { links, person } from "@/content/profile";
import { SITE_URL, alternates, localePath } from "@/lib/site";
import "@/styles/prose.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => getSlugs().map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const post = getAllPosts(lang).find((p) => p.slug === slug);
  if (!post) return {};
  const path = `/blog/${slug}/`;
  const images = post.cover ? [{ url: post.cover, width: 1200, height: 630, alt: post.title }] : undefined;
  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    authors: [{ name: person.name, url: SITE_URL }],
    alternates: {
      ...alternates(lang, path),
      types: { "text/markdown": `${localePath(lang, path)}index.md`, "application/rss+xml": `/${lang}/feed.xml` },
    },
    openGraph: {
      type: "article",
      url: localePath(lang, path),
      siteName: person.name,
      images,
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      authors: [person.name],
      tags: post.tags,
      locale: localeLabels[lang].og,
      alternateLocale: locales.filter((l) => l !== lang).map((l) => localeLabels[l].og),
    },
    twitter: { card: images ? "summary_large_image" : "summary", title: post.title, description: post.summary, images },
  };
}

export default async function PostPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const post = await getPost(slug, lang);
  if (!post) notFound();
  const dict = getDictionary(lang);
  const t = dict.blog;
  const url = `${SITE_URL}${localePath(lang, `/blog/${slug}/`)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.date,
    image: post.cover ? `${SITE_URL}${post.cover}` : undefined,
    mentions: post.mentions.map((repo) => ({ "@type": "SoftwareSourceCode", name: repo.split("/").at(-1), codeRepository: repo, url: repo })),
    inLanguage: localeLabels[post.contentLang].intl,
    keywords: post.tags.join(", "),
    url,
    mainEntityOfPage: url,
    author: { "@type": "Person", name: person.name, url: SITE_URL, sameAs: [links.github, links.linkedin] },
    isPartOf: { "@type": "Blog", url: `${SITE_URL}${localePath(lang, "/blog/")}` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ReadingRuler />
      <Sheet>
        <article className={styles.article} lang={post.contentLang}>
          <nav className={styles.crumbs} lang={lang}>
            <Link href={localePath(lang, "/blog/")} className={`${styles.back} pressable`}>
              ← {t.back}
            </Link>
            <span className="tabular">
              {post.number} · {formatDate(post.date, lang)}
            </span>
          </nav>

          <header className={styles.articleHead}>
            <h1 className={styles.articleTitle}>{post.title}</h1>
            <p className={styles.articleSummary}>{post.summary}</p>
            <p className={styles.articleMeta} lang={lang}>
              <span>{fmt(t.minRead, { n: post.readingMinutes })}</span>
              <span aria-hidden>·</span>
              <span>{post.tags.join(" · ")}</span>
            </p>
          </header>

          {!post.translated && (
            <p className={styles.notice} lang={lang} role="note">
              <span className={styles.noticeTag}>note</span>
              {t.untranslated}
            </p>
          )}

          <div className={styles.articleGrid}>
            <div className="bp-prose" dangerouslySetInnerHTML={{ __html: post.html }} />
            <aside className={styles.aside} lang={lang}>
              <div className={styles.asideSticky}>
                <TitleBlock post={post} t={t.titleBlock} />
                <SheetIndex toc={post.toc} label={t.toc} />
              </div>
            </aside>
          </div>

          <footer className={styles.articleEnd} lang={lang}>
            <p className={styles.endMark}>
              <span className={styles.endLine} aria-hidden />
              {t.end} — {post.number}
              <span className={styles.endLine} aria-hidden />
            </p>
            <nav className={styles.pager}>
              {post.prev ? (
                <Link href={localePath(lang, `/blog/${post.prev.slug}/`)} className={styles.pagerLink}>
                  <span className={styles.pagerLabel}>
                    ← {t.prev} · {post.prev.number}
                  </span>
                  <span className={styles.pagerTitle}>{post.prev.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {post.next && (
                <Link href={localePath(lang, `/blog/${post.next.slug}/`)} className={`${styles.pagerLink} ${styles.pagerNext}`}>
                  <span className={styles.pagerLabel}>
                    {post.next.number} · {t.next} →
                  </span>
                  <span className={styles.pagerTitle}>{post.next.title}</span>
                </Link>
              )}
            </nav>
          </footer>
        </article>
      </Sheet>
      <ProseEnhancer copied={t.copied} />
      <RevealRoot />
    </>
  );
}
