import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndex } from "@/components/blog/BlogIndex";
import styles from "@/components/blog/Blueprint.module.css";
import { Sheet } from "@/components/blog/Sheet";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllPosts, getBlogIntro } from "@/lib/posts";
import { alternates } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.meta.blogTitle,
    description: dict.meta.blogDescription,
    alternates: {
      ...alternates(lang, "/blog/"),
      types: { "application/rss+xml": `/${lang}/feed.xml` },
    },
  };
}

export default async function BlogPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const posts = getAllPosts(lang);
  const intro = await getBlogIntro(lang);

  return (
    <Sheet>
      <header className={styles.indexHead}>
        <p className={styles.kicker}>
          <span>{dict.blog.kicker}</span>
          <span className="tabular">gmb-001 → {posts[0]?.number.toLowerCase()}</span>
        </p>
        <h1 className={styles.indexTitle}>{dict.meta.blogTitle}</h1>
        <div className={styles.introGrid}>
          <div className={styles.letter}>
            <p className={styles.hello}>{intro.title}</p>
            <div className={styles.letterBody} dangerouslySetInnerHTML={{ __html: intro.html }} />
            <p className={styles.signoff}>— Gon</p>
          </div>
          <aside className={styles.notes} aria-label={dict.blog.notesTitle}>
            <h2 className={styles.notesTitle}>{dict.blog.notesTitle}</h2>
            <ol className={styles.notesList}>
              {dict.blog.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
              <li>
                <a href={`/${lang}/feed.xml`}>{dict.blog.rss} ↗</a>
              </li>
            </ol>
          </aside>
        </div>
      </header>
      <BlogIndex lang={lang} posts={posts} t={dict.blog} />
    </Sheet>
  );
}
