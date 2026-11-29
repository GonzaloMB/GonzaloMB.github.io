# gonzalomb.github.io

Portfolio, CV and engineering notes of Gonzalo Meana Balseiro, cloud architect and full-stack engineer.
Terminal on the outside, blueprints on the inside. English, Spanish and Korean.

Next.js (App Router, static export) · React · TypeScript · Motion · unified/remark/rehype · Shiki. Deployed to GitHub Pages.

## Run it

```bash
nvm use          # Node 24
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/, redirects for the old Jekyll URLs and the CV PDFs
npm start        # serve out/ locally
npm run typecheck
```

## Where things live

| What | Where |
| --- | --- |
| Profile, experience, systems, skills, press (portfolio **and** CV) | `src/content/profile.ts` |
| UI text in each language | `src/i18n/dictionaries/{en,es,ko}.ts` |
| Blog posts | `content/posts/<slug>/{en,es,ko}.md` |
| Letter that opens the blog (“Hello, World!”) | `content/blog-intro/{en,es,ko}.md` |
| Blueprint diagram renderer | `src/lib/blueprint.ts` |
| Markdown pipeline | `src/lib/markdown.ts` |
| Pages | `src/app/[lang]/…` (home, `blog`, `blog/[slug]`, `cv`, `feed.xml`) |

Every page exists under `/en/`, `/es/` and `/ko/`. The root `/` sends visitors to their language.

## Write a post

1. Create `content/posts/<slug>/en.md`. The folder name is the URL: `/en/blog/<slug>/`.
2. Add front matter. `en.md` owns the date and tags:

   ```markdown
   ---
   title: "NATS | When, Why and How"
   date: 2025-10-13
   tags: ["nats", "microservices"]
   summary: "One or two sentences for cards, the RSS feed and meta descriptions."
   ---
   ```

3. Write Markdown (GFM). `##` headings are numbered like drawing sections (1.0, 2.0…) and listed in the sheet index. If you number them yourself (`## 1. Setup`), that number is kept.
4. Translations are optional. Add `es.md` and/or `ko.md` with `title`, `summary` and the translated body. A missing translation falls back to English with a notice.

Drawing numbers (GMB-001, GMB-002…) follow publication order.

### Architecture drawings

A ```` ```blueprint ```` fence becomes a numbered SVG figure, drawn on a grid with routed connectors:

````markdown
```blueprint title="Request path"
group 1,0 2x2 "Azure"
node user 0,0 "client" actor
node api  1,0 "FastAPI" "gateway"
node db   1,1 "Postgres" "orders" db
node llm  2,0 "LLM" "answers" model
edge user -> api
edge api <-> db "SQL"
edge api -> llm
```
````

- `node <id> <col>,<row> "<label>" ["<sub>"] [kind] [w=<cells>]`. The kinds are `actor`, `app`, `service`, `agent`, `model`, `db`, `vector`, `queue`, `ext`, `doc` and `layer`. A `layer` node takes a third string as a right-aligned tag.
- `group <col>,<row> <w>x<h> "<label>" [inner]` draws a dashed boundary, such as a cloud, a cluster or a namespace.
- `edge <a> -> <b> ["<label>"] [h|v]` connects two nodes. The operators are `->`, `<->`, `-->` and `<-->` (two dashes give a dashed line). Use `h`/`v` to choose which way an elbow bends.
- Keep drawings to three columns. The build warns when a label does not fit its box.

The same DSL draws the schematics in the Systems section (`diagram` in `src/content/profile.ts`).

A ```` ```diagram ```` fence still works for plain ASCII art.

## CV

`/en/cv/`, `/es/cv/` and `/ko/cv/` render the same data as the portfolio on an A4 sheet. **Download PDF** serves `Gonzalo_Meana_Balseiro_CV_<LANG>.pdf`, which `scripts/cv-pdf.mjs` prints after `next build` with headless Chrome, or Firefox (Zen works) when there is no Chrome. Set `CHROME_PATH` or `FIREFOX_PATH` to pick one. In CI the build fails without a browser or when a CV runs past two pages; locally it warns. The PDFs are also copied to `public/` so `npm run dev` serves the last build's.

## Deploy

`.github/workflows/deploy.yml` builds and publishes `out/` to GitHub Pages on every push to `main`.
In the repository settings, **Pages → Build and deployment → Source** must be **GitHub Actions**.
