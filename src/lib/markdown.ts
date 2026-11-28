import rehypeShiki from "@shikijs/rehype";
import type { Element, ElementContent, Root as HastRoot } from "hast";
import { toString } from "hast-util-to-string";
import type { Code, Html, Root as MdastRoot } from "mdast";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { SKIP, visit } from "unist-util-visit";
import { blueprintSvg } from "./blueprint";
import { blueprintTheme } from "./shiki-theme";

export type TocEntry = { id: string; text: string; depth: 2 | 3; number: string };

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * ```blueprint title="Request path"
 * node api 0,0 "API"   (DSL in src/lib/blueprint.ts)
 * ```
 * becomes a numbered SVG architecture drawing; ```diagram keeps plain ASCII art.
 * Both render as figures instead of code blocks.
 */
function remarkDiagrams(figureLabel: string) {
  return (tree: MdastRoot) => {
    let n = 0;
    visit(tree, "code", (node: Code, index, parent) => {
      if (node.lang !== "diagram" && node.lang !== "blueprint") return;
      n += 1;
      const title = /title="([^"]*)"/.exec(node.meta ?? "")?.[1] ?? "";
      if (node.lang === "blueprint" && parent && index !== undefined) {
        const svg = blueprintSvg(node.value, title || `${figureLabel} ${n}`);
        const html: Html = {
          type: "html",
          value:
            `<figure class="bp-figure bp-figure--svg"><div class="bp-figure__frame bp-diagram" data-reveal>${svg}</div>` +
            `<figcaption><span class="bp-figure__no">${figureLabel} ${n}</span>${escapeHtml(title)}</figcaption></figure>`,
        };
        parent.children[index] = html;
        return SKIP;
      }
      const caption: ElementContent[] = [
        { type: "element", tagName: "span", properties: { className: ["bp-figure__no"] }, children: [{ type: "text", value: `${figureLabel} ${n}` }] },
      ];
      if (title) caption.push({ type: "text", value: title });
      // The default `code` handler wraps its output in <pre>; as a paragraph the figure replaces the node cleanly.
      (node as unknown as { type: string; children: unknown[] }).type = "paragraph";
      (node as unknown as { children: unknown[] }).children = [];
      node.data = {
        hName: "figure",
        hProperties: { className: ["bp-figure"] },
        hChildren: [
          {
            type: "element",
            tagName: "div",
            properties: { className: ["bp-figure__frame"] },
            children: [
              {
                type: "element",
                tagName: "pre",
                properties: title ? { className: ["bp-figure__art"], role: "img", ariaLabel: title } : { className: ["bp-figure__art"] },
                children: [{ type: "text", value: node.value }],
              },
            ],
          },
          { type: "element", tagName: "figcaption", properties: {}, children: caption },
        ],
      };
    });
  };
}

/** The article title is the page's only h1, so headings inside the body shift down one level when needed. */
function rehypeDemoteHeadings() {
  return (tree: HastRoot) => {
    let hasH1 = false;
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "h1") hasH1 = true;
    });
    if (!hasH1) return;
    visit(tree, "element", (node: Element) => {
      const m = /^h([1-5])$/.exec(node.tagName);
      if (m) node.tagName = `h${Number(m[1]) + 1}`;
    });
  };
}

const EXPLICIT_NUMBER = /^(\d+)[.)]\s+/;

/**
 * Collects h2/h3 for the sheet index and numbers them like drawing sections: 1.0, 1.1, 2.0…
 * When a post already numbers its headings ("## 3. Work with namespaces") that number wins and the
 * prefix is removed; unnumbered headings before it become 0.0 and the ones after it continue the count.
 */
function rehypeToc(toc: TocEntry[]) {
  return (tree: HastRoot) => {
    const h2s: Element[] = [];
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "h2") h2s.push(node);
    });
    const explicit = h2s.some((h) => EXPLICIT_NUMBER.test(toString(h)));

    let major = 0;
    let minor = 0;
    let seenExplicit = false;
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "h2" && node.tagName !== "h3") return;
      const id = String(node.properties?.id ?? "");
      if (node.tagName === "h2") {
        const first = node.children[0];
        const m = first?.type === "text" ? EXPLICIT_NUMBER.exec(first.value) : null;
        if (explicit && m && first?.type === "text") {
          major = Number(m[1]);
          seenExplicit = true;
          first.value = first.value.slice(m[0].length);
        } else {
          major = explicit && !seenExplicit ? 0 : major + 1;
        }
        minor = 0;
      } else {
        minor += 1;
      }
      const number = node.tagName === "h2" ? `${major}.0` : `${major}.${minor}`;
      node.properties = { ...node.properties, dataNumber: number };
      toc.push({ id, text: toString(node), depth: node.tagName === "h2" ? 2 : 3, number });
    });
  };
}

/** Opens external links in a new tab and wraps tables so wide ones scroll instead of breaking the sheet. */
function rehypeDecorate() {
  return (tree: HastRoot) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName === "a") {
        const href = String(node.properties?.href ?? "");
        if (/^https?:\/\//.test(href)) {
          node.properties = { ...node.properties, target: "_blank", rel: ["noreferrer"] };
        }
      }
      if (node.tagName === "table" && parent && typeof index === "number") {
        parent.children[index] = { type: "element", tagName: "div", properties: { className: ["bp-table"] }, children: [node] };
        return [SKIP, index + 1];
      }
    });
  };
}

/** Puts every highlighted block inside a "spec" panel: a bar with the language and a copy button. */
function rehypeSpecPanels(copyLabel: string) {
  return (tree: HastRoot) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "pre" || !parent || typeof index !== "number") return;
      // Shiki emits `class` as a plain string rather than hast's usual className array.
      const classes = String(node.properties?.class ?? node.properties?.className ?? "").split(/[\s,]+/);
      if (!classes.includes("shiki")) return;
      const lang = String(node.properties?.dataLang ?? "txt");
      parent.children[index] = {
        type: "element",
        tagName: "div",
        properties: { className: ["bp-code"] },
        children: [
          {
            type: "element",
            tagName: "div",
            properties: { className: ["bp-code__bar"] },
            children: [
              { type: "element", tagName: "span", properties: { className: ["bp-code__lang"] }, children: [{ type: "text", value: `spec · ${lang}` }] },
              { type: "element", tagName: "button", properties: { type: "button", className: ["bp-code__copy"], dataCopy: "" }, children: [{ type: "text", value: copyLabel }] },
            ],
          },
          node,
        ],
      };
      return [SKIP, index + 1];
    });
  };
}

const LANG_ALIASES: Record<string, string> = {
  cds: "javascript",
};

export async function renderMarkdown(source: string, opts: { figureLabel: string; copyLabel: string }) {
  const toc: TocEntry[] = [];
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkDiagrams, opts.figureLabel)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeDemoteHeadings)
    .use(rehypeSlug)
    .use(rehypeToc, toc)
    .use(rehypeDecorate)
    .use(rehypeShiki, {
      theme: blueprintTheme,
      langAlias: LANG_ALIASES,
      fallbackLanguage: "text",
      defaultLanguage: "text",
      addLanguageClass: true,
      transformers: [
        {
          pre(node) {
            const lang = (this.options.lang ?? "text").toLowerCase();
            node.properties.dataLang = lang === "text" ? "txt" : lang;
          },
        },
      ],
    })
    .use(rehypeSpecPanels, opts.copyLabel)
    .use(rehypeStringify)
    .process(source);

  return { html: String(file), toc };
}

/** Short prose (bold, italics, links) without the drawing pipeline. */
export async function renderProse(source: string) {
  const file = await unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeStringify).process(source);
  return String(file);
}

/** Plain-text excerpt for cards and meta descriptions when a post has no explicit summary. */
export function excerpt(markdown: string, max = 180): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6} .*$/gm, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, "")}…` : text;
}
