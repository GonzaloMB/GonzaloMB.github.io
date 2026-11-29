import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ExperienceLog, type LogEntry } from "@/components/home/ExperienceLog";
import { Hero } from "@/components/home/Hero";
import styles from "@/components/home/Home.module.css";
import { SectionHeading } from "@/components/home/SectionHeading";
import { About, Contact, Footer, SideProjects, Stack, Systems, Writing } from "@/components/home/Sections";
import { RevealRoot } from "@/components/motion/RevealRoot";
import { experience, links, person, sideProjects } from "@/content/profile";
import { formatMonth, isLocale, pick } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllPosts } from "@/lib/posts";

/** Stable fake commit hash per role, so the git log reads right without changing between builds. */
function hash(input: string): string {
  let h = 0x811c9dc5;
  for (const ch of input) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

const REVISION = new Date().toISOString().slice(0, 7).replace("-", ".");

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  // Side projects already link their own write-ups, so Writing shows the rest.
  const latest = getAllPosts(lang)
    .filter((p) => !sideProjects.some((s) => s.post === p.slug))
    .slice(0, 3);

  const entries: LogEntry[] = experience.map((r, i) => ({
    id: r.id,
    hash: hash(r.id + r.start),
    range: `${formatMonth(r.start, "")} — ${formatMonth(r.end, dict.experience.present)}`,
    title: pick(r.title, lang),
    company: r.company,
    city: pick(r.city, lang),
    head: i === 0,
    projects: r.projects.map((p) => ({ name: p.name, text: pick(p.text, lang) })),
  }));

  const s = dict.sections;
  const sections: { id: string; title: string; cmd: string; tone?: "blueprint"; body: ReactNode }[] = [
    { id: "about", ...s.about, body: <About lang={lang} dict={dict} /> },
    { id: "experience", ...s.experience, body: <ExperienceLog entries={entries} /> },
    { id: "systems", ...s.systems, tone: "blueprint", body: <Systems lang={lang} dict={dict} /> },
    { id: "side", ...s.side, body: <SideProjects lang={lang} dict={dict} /> },
    { id: "stack", ...s.stack, body: <Stack lang={lang} dict={dict} /> },
    { id: "writing", ...s.writing, tone: "blueprint" as const, body: <Writing lang={lang} dict={dict} posts={latest} /> },
    { id: "contact", ...s.contact, body: <Contact lang={lang} dict={dict} /> },
  ];

  return (
    <>
      <Hero
        lang={lang}
        name={person.name}
        role={pick(person.role, lang)}
        email={links.email}
        coordinates={person.coordinates}
        revision={REVISION}
        hero={dict.hero}
        terminal={dict.terminal}
      />

      {sections.map((sec, i) => (
        <section key={sec.id} id={sec.id} className={styles.section} data-tone={sec.tone ?? "terminal"}>
          <div className="container">
            <SectionHeading index={String(i + 1).padStart(2, "0")} title={sec.title} cmd={sec.cmd} tone={sec.tone} />
            {sec.body}
          </div>
        </section>
      ))}

      <Footer lang={lang} dict={dict} revision={REVISION} />
      <RevealRoot />
    </>
  );
}
