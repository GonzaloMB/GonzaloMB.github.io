"use client";

import { useEffect, useRef, useState } from "react";

type Props = { value: string; label: string; done: string; className?: string };

export function CopyButton({ value, label, done, className }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be blocked (insecure context, permissions); the value is visible anyway.
    }
  };

  return (
    <button type="button" className={`${className ?? ""} pressable`} onClick={copy} data-copied={copied} aria-live="polite">
      {copied ? done : label}
    </button>
  );
}
