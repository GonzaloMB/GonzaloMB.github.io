import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_KR } from "next/font/google";

export const mono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const sans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

// Hangul glyphs are split by unicode-range, so the browser only fetches what a page uses.
export const kr = IBM_Plex_Sans_KR({
  weight: ["400", "500", "600"],
  variable: "--font-kr",
  display: "swap",
  preload: false,
});

export const fontVariables = `${mono.variable} ${sans.variable} ${kr.variable}`;
