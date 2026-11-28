import type { ReactNode } from "react";
import { fontVariables } from "@/lib/fonts";
import "@/styles/globals.css";

export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
