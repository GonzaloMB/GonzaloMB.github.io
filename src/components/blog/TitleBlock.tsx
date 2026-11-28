import { localeLabels } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { PostMeta } from "@/lib/posts";
import styles from "./Blueprint.module.css";

/** The title block from the corner of an engineering drawing, filled with the note's metadata. */
export function TitleBlock({ post, t }: { post: PostMeta; t: Dictionary["blog"]["titleBlock"] }) {
  const cells: { k: string; v: string; wide?: boolean; strong?: boolean }[] = [
    { k: t.project, v: t.projectValue, wide: true },
    { k: t.title, v: post.title, wide: true, strong: true },
    { k: t.drawingNo, v: post.number, strong: true },
    { k: t.date, v: post.date },
    { k: t.author, v: "G. Meana Balseiro", wide: true },
    { k: t.scale, v: "1 : 1" },
    { k: t.revision, v: "A" },
    { k: t.sheet, v: "1 / 1" },
    { k: t.language, v: localeLabels[post.contentLang].short },
  ];
  return (
    <dl className={styles.titleBlock}>
      {cells.map((c) => (
        <div key={c.k} className={styles.tbCell} data-wide={c.wide ? "true" : undefined}>
          <dt>{c.k}</dt>
          <dd className={c.strong ? styles.tbStrong : undefined}>{c.v}</dd>
        </div>
      ))}
    </dl>
  );
}
