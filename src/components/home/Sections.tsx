import Link from "next/link";
import { formatDate, fmt, pick, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  certifications,
  education,
  intro,
  links,
  person,
  press,
  pressLink,
  repos,
  sideProjects,
  skills,
  spokenLanguages,
  systems,
} from "@/content/profile";
import { blueprintSvg } from "@/lib/blueprint";
import type { PostMeta } from "@/lib/posts";
import { localePath } from "@/lib/site";
import { CopyButton } from "../CopyButton";
import { AsciiTorus } from "../motion/AsciiTorus";
import styles from "./Home.module.css";
import { SideList, type SideItem } from "./SideList";

type Base = { lang: Locale; dict: Dictionary };

export function About({ lang, dict }: Base) {
  const facts = [
    { k: dict.about.facts.now, v: dict.about.nowValue },
    { k: dict.about.facts.location, v: pick(person.location, lang) },
    { k: dict.about.facts.experience, v: dict.about.experienceValue },
    { k: dict.about.facts.focus, v: dict.about.focusValue },
    { k: dict.about.facts.languages, v: person.languagesShort },
  ];
  return (
    <div data-reveal>
      <div className={styles.about}>
        <div className={styles.aboutText}>
          <p className={styles.lead}>
            <span className={styles.kicker}>{pick(intro.kicker, lang)}</span> {pick(intro.body, lang)}
          </p>
          <dl className={styles.facts}>
            {facts.map((f) => (
              <div key={f.k} className={styles.fact}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={styles.torusWrap}>
          <AsciiTorus className={styles.torus} label={dict.about.torusLabel} />
          <span className={styles.torusCaption} aria-hidden>
            fig. 0 — torus.c · R=2 r=1
          </span>
        </div>
      </div>

      {press.length > 0 && (
        <div className={styles.aboutPress}>
          <h3 className={styles.cmdline}>
            <span className={styles.dollar}>$</span> {dict.sections.press.cmd}
            <span className="sr-only"> — {dict.sections.press.title}</span>
          </h3>
          <ul role="list" className={styles.pressList}>
            {press.map((p) => {
              const link = pressLink(p, lang);
              return (
                <li key={p.url}>
                  <a href={link.url} target="_blank" rel="noreferrer" className={styles.pressItem}>
                    <span className={`${styles.pressDate} tabular`}>{formatDate(p.date, lang, "short")}</span>
                    <span className={styles.pressOutlet}>
                      {p.outlet}
                      <span className={styles.pressKind}>
                        {dict.press.kinds[p.kind]}
                        {link.lang && link.lang !== lang && ` · ${dict.press.sourceIn[link.lang]}`}
                      </span>
                    </span>
                    <span className={styles.pressBody}>
                      <span className={styles.pressTitle}>{pick(p.title, lang)}</span>
                      <span className={styles.pressNote}>{pick(p.note, lang)}</span>
                    </span>
                    <span className={styles.arrow} aria-hidden>
                      ↗
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Systems({ lang, dict }: Base) {
  return (
    <div data-reveal>
      <p className={styles.intro}>{dict.systems.intro}</p>
      <ul role="list" className={styles.systems}>
        {systems.map((s, i) => (
          <li key={s.id} className={styles.sheet}>
            <div className={styles.sheetTop}>
              <span className="tabular">SYS-{String(i + 1).padStart(2, "0")}</span>
              <span>
                {s.org} · {s.year}
              </span>
            </div>
            <h3 className={styles.sheetTitle}>{s.name}</h3>
            {s.badge && <p className={styles.badge}>{s.badge}</p>}
            <p className={styles.sheetText}>{pick(s.text, lang)}</p>
            <div
              className={`${styles.schematic} bp-diagram`}
              data-reveal
              dangerouslySetInnerHTML={{
                __html: blueprintSvg(s.diagram, s.name),
              }}
            />
            <ul role="list" className={styles.tags} aria-label={dict.systems.stack}>
              {s.stack.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <span className={`${styles.tick} ${styles.tickTL}`} aria-hidden />
            <span className={`${styles.tick} ${styles.tickBR}`} aria-hidden />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SideProjects({ lang, dict }: Base) {
  const t = dict.side;
  const items: SideItem[] = [
    ...sideProjects.map(
      (p): SideItem => ({
        id: p.name,
        name: p.name,
        tag: p.live ? "live" : "oss",
        meta: pick(p.tagline, lang),
        kind: pick(p.kind, lang),
        text: pick(p.text, lang),
        stack: p.stack.join(" · "),
        figure: p.figure,
        links: [
          { href: p.url, label: p.live ? t.visit : t.repo, external: true },
          { href: localePath(lang, `/blog/${p.post}/`), label: t.writeUp },
        ],
      }),
    ),
    ...repos.map(
      (r): SideItem => ({
        id: r.name,
        name: r.name,
        tag: "sap",
        meta: `★ ${r.stars}`,
        kind: `${t.oss} · ${r.lang} · ★ ${r.stars}`,
        text: pick(r.text, lang),
        figure: r.figure,
        links: [{ href: r.url, label: t.repo, external: true }],
      }),
    ),
  ];
  return (
    <div data-reveal>
      <p className={styles.intro}>{t.intro}</p>
      <SideList items={items} figureLabel={t.figure} />
    </div>
  );
}

export function Stack({ lang, dict }: Base) {
  return (
    <div className={styles.stackSheet} data-reveal>
      <div className={styles.tree}>
        <p className={styles.treeRoot}>~/stack</p>
        <ul role="list">
          {skills.map((g, i) => (
            <li key={g.group} className={styles.branch}>
              <span className={styles.branchGlyph} aria-hidden>
                {i === skills.length - 1 ? "└──" : "├──"}
              </span>
              <span className={styles.branchDir}>{g.group}/</span>
              <ul role="list" className={styles.branchItems} aria-label={pick(g.label, lang)}>
                {g.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className={styles.subhead}>
          <span className={styles.dollar}>~/</span>
          {dict.stack.certifications}
        </h3>
        <ul role="list" className={styles.certs}>
          {certifications.map((c) => (
            <li key={c.code}>
              <a href={c.url} target="_blank" rel="noreferrer" className={styles.cert}>
                <span className={styles.certCode}>{c.code}</span>
                <span className={styles.certName}>{c.name}</span>
                <span className={styles.arrow} aria-hidden>
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.sideRow}>
        <div>
          <h3 className={styles.subhead}>
            <span className={styles.dollar}>~/</span>
            {dict.stack.education}
          </h3>
          <ul role="list" className={styles.plain}>
            {education.map((e) => (
              <li key={e.years}>
                <span className={styles.plainMain}>{pick(e.title, lang)}</span>
                <span className={`${styles.plainSub} tabular`}>
                  {pick(e.school, lang)} · {e.years}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={styles.subhead}>
            <span className={styles.dollar}>~/</span>
            {dict.stack.languages}
          </h3>
          <ul role="list" className={styles.plain}>
            {spokenLanguages.map((l) => (
              <li key={l.name.en}>
                <span className={styles.plainMain}>{pick(l.name, lang)}</span>
                <span className={styles.plainSub}>{pick(l.level, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function Writing({ lang, dict, posts }: Base & { posts: PostMeta[] }) {
  return (
    <div data-reveal>
      <p className={styles.intro}>{dict.writing.intro}</p>
      <ul role="list" className={styles.writing}>
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={localePath(lang, `/blog/${p.slug}/`)} className={styles.post}>
              <span className={styles.postTop}>
                <span className="tabular">{p.number}</span>
                <span className="tabular">{formatDate(p.date, lang, "short")}</span>
              </span>
              <span className={styles.postTitle}>{p.title}</span>
              <span className={styles.postSummary}>{p.summary}</span>
              <span className={styles.postMeta}>
                {p.tags.slice(0, 3).join(" · ")} — {fmt(dict.blog.minRead, { n: p.readingMinutes })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href={localePath(lang, "/blog/")} className={`${styles.more} pressable`}>
        <span className={styles.dollar}>$</span> cd ~/blog{" "}
        <span className={styles.moreLabel}>— {dict.writing.all} →</span>
      </Link>
    </div>
  );
}

export function Contact({ dict }: Base) {
  return (
    <div className={styles.contact} data-reveal>
      <p className={styles.contactLead}>{dict.contact.lead}</p>
      <p className={styles.contactBody}>{dict.contact.body}</p>
      <div className={styles.emailRow}>
        <a href={`mailto:${links.email}`} className={styles.email}>
          {links.email}
        </a>
        <CopyButton value={links.email} label={dict.contact.copy} done={dict.contact.copied} className={styles.copy} />
      </div>
      <ul role="list" className={styles.socials}>
        <li>
          <a href={links.linkedin} target="_blank" rel="noreferrer" className="link">
            linkedin ↗
          </a>
        </li>
        <li>
          <a href={links.github} target="_blank" rel="noreferrer" className="link">
            github ↗
          </a>
        </li>
      </ul>
    </div>
  );
}

export function Footer({ dict, revision }: Base & { revision: string }) {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerInner}`}>
        <span>© {revision.slice(0, 4)} Gonzalo Meana Balseiro</span>
        <a href="#main" className="link">
          {dict.footer.top} ↑
        </a>
      </div>
    </footer>
  );
}
