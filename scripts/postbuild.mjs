// Runs after `next build`. Writes redirect pages for the URLs the old Jekyll blog published,
// so links already shared (LinkedIn, bookmarks, search results) land on the new pages.
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
const SITE = "https://gonzalomb.github.io";

/** Jekyll permalink (/:year/:month/:day/:title.html, date from front matter) → new path. */
const LEGACY = {
  "/2024/10/18/HelloWorld": "/en/blog/hello-world/",
  "/2024/10/19/CV": "/en/cv/",
  "/2024/10/28/ssr&csr": "/en/blog/ssr-vs-csr/",
  "/2024/11/03/InheritanceJS": "/en/blog/inheritance-js/",
  "/2025/10/10/CAP-FE-v4-Analytical-Totals": "/en/blog/cap-fe-v4-analytical-totals/",
  "/2025/10/11/Print-SmartChart-UI5": "/en/blog/print-smartchart-ui5/",
  "/2025/10/12/CAP-File-Uploader-v2": "/en/blog/cap-file-uploader-v2/",
  "/2025/10/13/NATS-Guide": "/en/blog/nats-guide/",
  "/2025/10/14/Clean-Code-CAP": "/en/blog/clean-code-cap/",
  "/2025/10/15/Clean-Code-UI5": "/en/blog/clean-code-ui5/",
  "/2025/10/16/gRPC-Guide": "/en/blog/grpc-guide/",
  "/2026/02/09/k8s-aks": "/en/blog/k8s-aks-debugging/",
};

const page = (to) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE}${to}">
<meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)} + location.hash)</script>
</head>
<body style="background:#050806;color:#d3dfd5;font-family:ui-monospace,monospace;padding:48px">
<p>moved → <a href="${to}" style="color:#5cf08f">${to}</a></p>
</body>
</html>
`;

if (!fs.existsSync(OUT)) {
  console.error("postbuild: out/ not found, run next build first");
  process.exit(1);
}

let count = 0;
for (const [from, to] of Object.entries(LEGACY)) {
  // Both /…/Title.html and /…/Title/ resolve, matching how GitHub Pages served the Jekyll files.
  for (const file of [`${from}.html`, `${from}/index.html`]) {
    const target = path.join(OUT, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, page(to));
    count++;
  }
}

console.log(`postbuild: wrote ${count} legacy redirects`);
