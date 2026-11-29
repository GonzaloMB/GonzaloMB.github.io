import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SocialIcons } from "@/components/cv/SocialIcons";
import styles from "@/components/cv/Cv.module.css";
import {
  certifications,
  education,
  experience,
  highlights,
  links,
  person,
  press,
  pressLink,
  skills,
  spokenLanguages,
  summary,
} from "@/content/profile";
import { formatDate, isLocale, localeLabels, locales, pick } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllPosts } from "@/lib/posts";
import { SITE_URL, alternates, cvPdfPath, localePath } from "@/lib/site";

/** Posts the CV links to, newest first: one each of product, AI tooling, cloud and SAP. */
const CV_POSTS = ["hostforgames-game-server-hosting", "claude-multi-pro-max", "k8s-aks-debugging", "clean-code-cap"];

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.meta.cvTitle,
    description: dict.meta.cvDescription,
    alternates: alternates(lang, "/cv/"),
  };
}

export default async function CvPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.cv;
  // "Jan 2026" / "ene 2026" / "2026년 1월": what recruiters and ATS parsers expect
  const month = (ym: string | null) =>
    ym
      ? new Intl.DateTimeFormat(lang, { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${ym}-01`))
      : t.present;
  const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const posts = getAllPosts(lang);
  const selected = CV_POSTS.map((slug) => posts.find((p) => p.slug === slug)).filter((p) => p !== undefined);
  const blogUrl = `${SITE_URL}${localePath(lang, "/blog/")}`;

  return (
    <div className={styles.desk}>
      <div className={styles.toolbar}>
        <div className={styles.langs} role="group" aria-label={dict.nav.language}>
          {locales.map((l) => (
            <Link
              key={l}
              href={localePath(l, "/cv/")}
              hrefLang={l}
              className={styles.lang}
              aria-current={l === lang ? "true" : undefined}
            >
              {localeLabels[l].name}
            </Link>
          ))}
        </div>
        <a href={cvPdfPath(lang)} download className={`${styles.download} pressable`}>
          <span aria-hidden>↓</span> {t.download}
        </a>
      </div>

      <article className={styles.sheet} aria-label={t.title}>
        <header className={styles.head}>
          <div>
            <div className={styles.nameRow}>
              <h1 className={styles.name}>{person.name}</h1>
              <SocialIcons github={links.github} linkedin={links.linkedin} site={links.site} className={styles.social} />
            </div>
            {lang === "ko" && <p className={styles.nameKo}>{person.nameKo}</p>}
            <p className={styles.role}>{pick(person.role, lang)}</p>
            <p className={styles.current}>{t.current}</p>
          </div>
          <ul role="list" className={styles.contact}>
            <li>
              <a href={`mailto:${links.email}`}>{links.email}</a>
            </li>
            <li>{pick(person.location, lang)}</li>
          </ul>
        </header>

        <section className={styles.block}>
          <h2 className={styles.label}>{t.profile}</h2>
          <p className={styles.summary}>{pick(summary, lang)}</p>
        </section>

        <section className={styles.block}>
          <h2 className={styles.label}>{t.highlights}</h2>
          <ul role="list" className={styles.projects}>
            {highlights.map((h) => (
              <li key={h.en}>{pick(h, lang)}</li>
            ))}
          </ul>
        </section>

        <section className={`${styles.block} ${styles.breakable}`}>
          <h2 className={styles.label}>{t.experience}</h2>
          <div>
            {experience.map((r) => {
              const [first, ...rest] = r.projects.map((p) => (
                <li key={p.name}>
                  <strong>{p.name}.</strong> {pick(p.text, lang)}
                </li>
              ));
              return (
                <div key={r.id} className={styles.roleItem}>
                  {/* heading + first bullet never split: Firefox ignores break-after: avoid */}
                  <div className={styles.roleLead}>
                    <div className={styles.roleHead}>
                      <h3 className={styles.roleTitle}>
                        {pick(r.title, lang)} <span className={styles.at}>—</span> {r.company}, {pick(r.city, lang)}
                      </h3>
                      <span className={styles.dates}>
                        {month(r.start)} – {month(r.end)}
                      </span>
                    </div>
                    <ul role="list" className={styles.projects}>
                      {first}
                    </ul>
                  </div>
                  {rest.length > 0 && (
                    <ul role="list" className={styles.projects}>
                      {rest}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className={styles.block}>
          <h2 className={styles.label}>{t.skills}</h2>
          <dl className={styles.skills}>
            {skills.map((g) => (
              <div key={g.group}>
                <dt>{pick(g.label, lang)}</dt>
                <dd>{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.block}>
          <h2 className={styles.label}>{t.certifications}</h2>
          <ul role="list" className={styles.certs}>
            {certifications.map((c) => (
              <li key={c.code}>
                <a href={c.url}>
                  <span className={styles.code}>{c.code}</span> {c.name}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.twoUp}>
          <section className={styles.block}>
            <h2 className={styles.label}>{t.education}</h2>
            <ul role="list" className={styles.simple}>
              {education.map((e) => (
                <li key={e.years}>
                  <span>{pick(e.title, lang)}</span>
                  <span className={styles.muted}>
                    {pick(e.school, lang)} · {e.years}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className={styles.block}>
            <h2 className={styles.label}>{t.languages}</h2>
            <ul role="list" className={styles.simple}>
              {spokenLanguages.map((l) => (
                <li key={l.name.en}>
                  <span>{pick(l.name, lang)}</span>
                  <span className={styles.muted}>{pick(l.level, lang)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className={styles.block}>
          <h2 className={styles.label}>{t.press}</h2>
          <ul role="list" className={`${styles.refs} ${styles.stacked}`}>
            {press.map((p) => {
              const link = pressLink(p, lang);
              return (
                <li key={p.url}>
                  <a href={link.url}>{pick(p.title, lang)}</a>
                  <span className={styles.muted}>
                    {p.outlet} · {formatDate(p.date, lang, "short")}
                    {link.lang && link.lang !== lang && ` · ${dict.press.sourceIn[link.lang]}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={styles.block}>
          <h2 className={styles.label}>{t.writing}</h2>
          <ul role="list" className={styles.refs}>
            {selected.map((p) => (
              <li key={p.slug}>
                <a href={`${SITE_URL}${localePath(lang, `/blog/${p.slug}/`)}`}>{p.title}</a>
                <span className={styles.muted}>
                  {p.number} · {formatDate(p.date, lang, "short")}
                </span>
              </li>
            ))}
            <li>
              <a href={blogUrl}>{strip(blogUrl)}</a>
              <span className={styles.muted}>{t.allPosts}</span>
            </li>
          </ul>
        </section>

        <footer className={styles.foot} aria-hidden>
          <span>{person.name}</span>
          <span>{strip(links.site)}</span>
        </footer>
      </article>
    </div>
  );
}
