"use client";

import { useEffect } from "react";

type Props = { label: string; fileName: string; className?: string };

/** Uses the browser's print-to-PDF. The document title becomes the suggested file name, then is restored. */
export function PrintButton({ label, fileName, className }: Props) {
  const print = () => {
    const previous = document.title;
    document.title = fileName;
    const restore = () => {
      document.title = previous;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  };

  // `download` in the home terminal lands here with ?print: open the dialog once fonts are in, then drop the flag.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("print")) return;
    url.searchParams.delete("print");
    window.history.replaceState(null, "", url);
    document.fonts.ready.then(print);
  }, []);

  return (
    <button type="button" onClick={print} className={`${className ?? ""} pressable`}>
      <span aria-hidden>⎙</span> {label}
    </button>
  );
}
