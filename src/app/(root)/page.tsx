import type { Metadata } from "next";
import { localeLabels, locales } from "@/i18n/config";
import { SITE_URL, alternates } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Gonzalo Meana Balseiro",
  alternates: alternates("en"),
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

// Static hosting has no server-side redirect: pick the remembered language, then the browser's, then English.
const redirect = `(function(){var l=['en','es','ko'],s=null;try{s=localStorage.getItem('gmb.lang')}catch(e){}
var n=((navigator.languages&&navigator.languages[0])||navigator.language||'en').slice(0,2).toLowerCase();
var t=l.indexOf(s)>-1?s:(l.indexOf(n)>-1?n:'en');location.replace('/'+t+'/'+location.hash);})();`;

export default function RootPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: redirect }} />
      <div style={{ padding: "48px var(--gutter)", fontSize: 14, color: "var(--t-dim)" }}>
        <p>
          <span style={{ color: "var(--t-accent)" }}>gmb@seoul</span>:~$ select --lang
        </p>
        <ul role="list" style={{ display: "flex", gap: 24, marginTop: 16 }}>
          {locales.map((l) => (
            <li key={l}>
              <a href={`/${l}/`} hrefLang={l} className="link" style={{ color: "var(--t-ink)" }}>
                {localeLabels[l].name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
