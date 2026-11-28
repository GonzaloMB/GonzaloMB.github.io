import type { Metadata } from "next";
import en from "@/i18n/dictionaries/en";
import es from "@/i18n/dictionaries/es";
import ko from "@/i18n/dictionaries/ko";
import { fontVariables } from "@/lib/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "404 — command not found",
  robots: { index: false },
};

const lines = [
  { lang: "en", d: en.notFound },
  { lang: "es", d: es.notFound },
  { lang: "ko", d: ko.notFound },
];

// GitHub Pages serves this file for every unknown path, so it speaks all three languages.
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <main
          style={{
            minHeight: "100dvh",
            display: "grid",
            alignContent: "center",
            gap: 28,
            padding: "48px var(--gutter)",
            maxWidth: 760,
            margin: "0 auto",
          }}
        >
          <pre style={{ color: "var(--t-accent)", fontSize: 13, lineHeight: 1.3 }} aria-hidden>
            {String.raw`  _  _    ___   _  _
 | || |  / _ \ | || |
 | || |_| | | || || |_
 |__   _| |_| ||__   _|
    |_|  \___/    |_|`}
          </pre>
          {lines.map(({ lang, d }) => (
            <div key={lang} lang={lang} style={{ fontSize: 14 }}>
              <p style={{ color: "var(--t-ink)" }}>
                <span style={{ color: "var(--t-accent)" }}>gmb@seoul</span>:~$ {d.title}
              </p>
              <p style={{ color: "var(--t-dim)" }}>
                {d.body}{" "}
                <a href={`/${lang}/`} className="link" style={{ color: "var(--t-ink)" }}>
                  {d.back}
                </a>
              </p>
            </div>
          ))}
        </main>
      </body>
    </html>
  );
}
