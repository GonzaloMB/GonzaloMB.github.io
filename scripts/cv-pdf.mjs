// Runs after `next build`: prints each language's CV to an A4 PDF with a headless browser, so the
// download button hands out the same two pages whatever browser the visitor uses.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import puppeteer from "puppeteer-core";

const OUT = path.resolve("out");
// A copy in public/ (gitignored) lets `next dev` serve the last build's PDFs too.
const PUBLIC = path.resolve("public");
const MAX_PAGES = 2;

const firstExisting = (paths) => paths.find((p) => p && fs.existsSync(p));

// Chrome first: GitHub's Ubuntu runners ship it and set CHROME_BIN. Any Firefox build (Zen included)
// is the fallback on machines without Chrome; setting FIREFOX_PATH picks Firefox even where Chrome exists.
const chrome = process.env.FIREFOX_PATH
  ? undefined
  : firstExisting([
      process.env.CHROME_PATH,
      process.env.CHROME_BIN,
      "/usr/bin/google-chrome",
      "/usr/bin/chromium",
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ]);
const firefox = firstExisting([
  process.env.FIREFOX_PATH,
  "/usr/bin/firefox",
  "/Applications/Firefox.app/Contents/MacOS/firefox",
  "/Applications/Zen.app/Contents/MacOS/zen",
]);

if (!fs.existsSync(OUT)) {
  console.error("cv-pdf: out/ not found, run next build first");
  process.exit(1);
}

/** The languages the build has a CV page for. */
const locales = fs.readdirSync(OUT).filter((d) => fs.existsSync(path.join(OUT, d, "cv", "index.html")));

// `next build` copies public/ into out/, so drop the last run's PDFs first: a skipped or failed run
// must leave no PDF rather than an old one.
for (const root of [OUT, PUBLIC]) {
  for (const lang of locales) {
    const dir = path.join(root, lang, "cv");
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) if (f.endsWith(".pdf")) fs.rmSync(path.join(dir, f));
  }
}

if (!chrome && !firefox) {
  // A deploy without the PDFs would break the download button, so CI must have a browser; locally it is optional.
  if (process.env.CI) {
    console.error("cv-pdf: no Chrome or Firefox found, set CHROME_PATH or FIREFOX_PATH");
    process.exit(1);
  }
  console.warn("cv-pdf: no Chrome or Firefox found, skipping the CV PDFs");
  process.exit(0);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain",
};

// A tiny static server over out/, so the CV loads its CSS and fonts exactly as on the site.
// The URL parser already resolves `..`, and paths are not decoded, so requests stay inside out/.
const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  const file = path.join(OUT, pathname, pathname.endsWith("/") ? "index.html" : "");
  fs.readFile(file, (err, body) => {
    if (err) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": MIME[path.extname(file)] ?? "application/octet-stream" }).end(body);
  });
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

/** Pages in a PDF, from its uncompressed `/Type /Page` objects (Chrome's and Firefox's output both have them). */
const countPages = (pdf) => (Buffer.from(pdf).toString("latin1").match(/\/Type\s*\/Page(?!s)\b/g) ?? []).length;

const browser = chrome
  ? // The runner's AppArmor rules can block Chrome's sandbox; the only page loaded is our own build.
    await puppeteer.launch({ executablePath: chrome, args: process.env.CI ? ["--no-sandbox"] : [] })
  : await puppeteer.launch({ browser: "firefox", executablePath: firefox });
console.log(`cv-pdf: printing with ${chrome ?? firefox}`);

let failed = false;
try {
  for (const lang of locales) {
    const page = await browser.newPage();
    const url = `${origin}/${lang}/cv/`;
    const res = await page.goto(url, { waitUntil: "load" });
    if (!res?.ok()) throw new Error(`cv-pdf: ${url} → ${res?.status()}`);

    // The page is the source of truth: the PDF goes where its download link points, on the paper its
    // @page rule describes (Firefox ignores CSS page sizes when printing headless, so they are passed on).
    const target = await page.$eval("a[download]", (a) => a.getAttribute("href"));
    const margin = await page.evaluate(() => {
      const rule = [...document.styleSheets]
        .flatMap((s) => [...s.cssRules])
        .find((r) => r instanceof CSSPageRule);
      const m = rule?.style;
      return m && { top: m.marginTop, right: m.marginRight, bottom: m.marginBottom, left: m.marginLeft };
    });
    if (!target || !margin) throw new Error(`cv-pdf: ${url} has no download link or @page rule`);

    const pdf = await page.pdf({ format: "a4", margin, printBackground: true });
    await page.close();

    for (const root of [OUT, PUBLIC]) {
      const file = path.join(root, target);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, pdf);
    }

    const pages = countPages(pdf);
    console.log(`cv-pdf: ${target} · ${pages} pages`);
    if (pages < 1 || pages > MAX_PAGES) {
      const msg = `The ${lang} CV prints on ${pages} pages, the target is 1–${MAX_PAGES}.`;
      // In CI a CV that grew a page fails the deploy instead of shipping; locally it is a warning.
      if (process.env.CI) {
        console.error(process.env.GITHUB_ACTIONS ? `::error title=CV length::${msg}` : `cv-pdf: ${msg}`);
        failed = true;
      } else console.warn(`cv-pdf: ${msg}`);
    }
  }
} finally {
  await browser.close();
  server.close();
}
if (failed) process.exit(1);
