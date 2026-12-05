import { isLocale, locales } from "@/i18n/config";
import { postMarkdown } from "@/lib/agents";
import { getSlugs } from "@/lib/posts";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => getSlugs().map((slug) => ({ lang, slug })));
}

export async function GET(_: Request, { params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const body = isLocale(lang) ? postMarkdown(slug, lang) : null;
  if (body === null) return new Response("Not found", { status: 404 });
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
