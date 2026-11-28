"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRouter } from "next/navigation";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { fmt, isLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath } from "@/lib/site";
import { MatrixRain } from "../motion/MatrixRain";
import styles from "./Hero.module.css";

const BANNER = String.raw`
 ██████╗  ██████╗ ███╗   ██╗███████╗ █████╗ ██╗      ██████╗
██╔════╝ ██╔═══██╗████╗  ██║╚══███╔╝██╔══██╗██║     ██╔═══██╗
██║  ███╗██║   ██║██╔██╗ ██║  ███╔╝ ███████║██║     ██║   ██║
██║   ██║██║   ██║██║╚██╗██║ ███╔╝  ██╔══██║██║     ██║   ██║
╚██████╔╝╚██████╔╝██║ ╚████║███████╗██║  ██║███████╗╚██████╔╝
 ╚═════╝  ╚═════╝ ╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝╚══════╝ ╚═════╝`.slice(1);

/** Solid blocks print in ink, the box-drawing shadow in a dimmer tone, which gives the letters depth. */
function bannerRuns(text: string) {
  const runs: { solid: boolean; text: string }[] = [];
  for (const ch of text) {
    const solid = ch === "█";
    const prev = runs[runs.length - 1];
    if (prev && prev.solid === solid) prev.text += ch;
    else runs.push({ solid, text: ch });
  }
  return runs;
}

const RUNS = bannerRuns(BANNER);

type Line = { kind: "in" | "out"; text: string };

type Props = {
  lang: Locale;
  name: string;
  role: string;
  email: string;
  coordinates: string;
  revision: string;
  hero: Dictionary["hero"];
  terminal: Dictionary["terminal"];
};

const CHAR_MS = 30;

export function Hero({ lang, name, role, email, coordinates, revision, hero, terminal }: Props) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [rain, setRain] = useState(true);
  const [cleared, setCleared] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const rainY = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const bannerY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const bannerOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const termY = useTransform(scrollYProgress, [0, 1], [0, -36]);

  // Intro script: each command types out, its output lands right after, then the next command starts.
  const script = [
    { cmd: hero.cmdWhoami, out: name.toLowerCase() },
    { cmd: hero.cmdRole, out: hero.role },
    { cmd: hero.cmdUptime, out: hero.uptime },
  ];
  let t = 520;
  const timed = script.map((s) => {
    const n = Array.from(s.cmd).length;
    const line = { ...s, n, d: t, typeMs: n * CHAR_MS, outD: t + n * CHAR_MS + 140 };
    t = line.outD + 260;
    return line;
  });
  const promptDelay = t;

  const print = (...out: string[]) => out.map((text): Line => ({ kind: "out", text }));

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

  const run = (raw: string) => {
    const input = raw.trim();
    const [cmd, ...args] = input.split(/\s+/);
    const echo: Line = { kind: "in", text: input };
    let out: Line[] = [];

    switch (cmd?.toLowerCase()) {
      case "":
      case undefined:
        break;
      case "help":
        out = print(...terminal.help);
        break;
      case "whoami":
        out = print(terminal.whoami);
        break;
      case "ls":
        out = print(terminal.ls);
        break;
      case "work":
      case "experience":
        out = print(fmt(terminal.jumping, { target: "#experience" }));
        scrollTo("experience");
        break;
      case "systems":
      case "projects":
        out = print(fmt(terminal.jumping, { target: "#systems" }));
        scrollTo("systems");
        break;
      case "stack":
        out = print(fmt(terminal.jumping, { target: "#stack" }));
        scrollTo("stack");
        break;
      case "contact":
        out = print(fmt(terminal.contact, { email }));
        break;
      case "blog":
        out = print(fmt(terminal.opening, { target: "~/blog" }));
        router.push(localePath(lang, "/blog/"));
        break;
      case "cv":
        out = print(fmt(terminal.opening, { target: "~/cv" }));
        router.push(localePath(lang, "/cv/"));
        break;
      case "lang": {
        const next = args[0]?.toLowerCase() ?? "";
        if (isLocale(next)) router.push(localePath(next, "/"));
        else out = print(terminal.langUsage);
        break;
      }
      case "matrix":
        out = print(rain ? terminal.matrixOff : terminal.matrixOn);
        setRain(!rain);
        break;
      case "clear":
        setCleared(true);
        setLines([]);
        return;
      case "sudo":
        out = print(fmt(terminal.sudo, { email }));
        break;
      default:
        out = print(fmt(terminal.notFound, { cmd }));
    }

    setLines((prev) => [...prev, echo, ...out].slice(-80));
    requestAnimationFrame(() => bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight }));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (value.trim()) history.current.unshift(value.trim());
      cursor.current = -1;
      run(value);
      setValue("");
    } else if (e.key === "ArrowUp" && history.current.length) {
      e.preventDefault();
      cursor.current = Math.min(cursor.current + 1, history.current.length - 1);
      setValue(history.current[cursor.current]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      cursor.current = Math.max(cursor.current - 1, -1);
      setValue(cursor.current === -1 ? "" : history.current[cursor.current]);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setCleared(true);
      setLines([]);
    }
  };

  const focusInput = () => {
    if (window.getSelection()?.toString()) return;
    inputRef.current?.focus({ preventScroll: true });
  };

  const prompt = (
    <span className={styles.prompt}>
      <span className={styles.host}>{hero.host}</span>
      <span className={styles.tilde}>:~$</span>
    </span>
  );

  return (
    <section ref={sectionRef} className={styles.hero} aria-label={name}>
      <motion.div className={styles.rainWrap} style={reduce ? undefined : { y: rainY }}>
        <MatrixRain active={rain} className={styles.rain} />
      </motion.div>
      <div className={styles.scanlines} aria-hidden />

      <div className={`container ${styles.inner}`}>
        <div className={styles.meta} aria-hidden>
          <span>portfolio — rev {revision}</span>
          <span className="tabular">{coordinates}</span>
        </div>

        <motion.div className={styles.bannerWrap} style={reduce ? undefined : { y: bannerY, opacity: bannerOpacity }}>
          <h1 className={styles.title}>
            <span className="sr-only">{name}</span>
            <pre className={styles.banner} aria-hidden>
              {RUNS.map((r, i) => (
                <span key={i} className={r.solid ? styles.solid : styles.shade}>
                  {r.text}
                </span>
              ))}
            </pre>
            <span className={styles.surname} aria-hidden>
              meana balseiro
            </span>
          </h1>
          <p className={styles.roleLine}>
            <span className={styles.roleMark} aria-hidden>
              ▍
            </span>
            {role}
          </p>
        </motion.div>

        <motion.div className={styles.termWrap} style={reduce ? undefined : { y: termY }}>
          <div className={styles.terminal} onClick={focusInput}>
            <div className={styles.chrome} aria-hidden>
              <span className={styles.dots}>
                <i />
                <i />
                <i />
              </span>
              <span className={styles.chromeTitle}>{hero.host}: ~ — zsh</span>
              <span className={styles.chromeSize}>80×24</span>
            </div>

            <div ref={bodyRef} className={styles.body} role="log" aria-live="polite">
              {!cleared &&
                timed.map((l) => (
                  <div key={l.cmd}>
                    <div className={styles.line} style={{ "--d": `${l.d}ms` } as CSSProperties}>
                      {prompt}{" "}
                      <span
                        className={styles.typed}
                        style={{ "--d": `${l.d}ms`, "--n": l.n, "--t": `${l.typeMs}ms` } as CSSProperties}
                      >
                        {l.cmd}
                      </span>
                    </div>
                    <div className={styles.out} style={{ "--d": `${l.outD}ms` } as CSSProperties}>
                      {l.out}
                    </div>
                  </div>
                ))}

              {lines.map((l, i) =>
                l.kind === "in" ? (
                  <div key={i} className={styles.echo}>
                    {prompt} {l.text}
                  </div>
                ) : (
                  <div key={i} className={styles.response}>
                    {l.text}
                  </div>
                ),
              )}

              <label className={styles.inputLine} style={{ "--d": `${cleared ? 0 : promptDelay}ms` } as CSSProperties}>
                {prompt}
                <span className="sr-only">{hero.inputLabel}</span>
                <input
                  ref={inputRef}
                  className={styles.input}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder={hero.hint}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                  autoCorrect="off"
                  enterKeyHint="send"
                />
              </label>
            </div>
          </div>
        </motion.div>

        <a href="#about" className={styles.scroll}>
          <span>{hero.scroll}</span>
          <span className={styles.scrollLine} aria-hidden />
        </a>
      </div>

      <span className={`${styles.crop} ${styles.cropTL}`} aria-hidden />
      <span className={`${styles.crop} ${styles.cropTR}`} aria-hidden />
      <span className={`${styles.crop} ${styles.cropBL}`} aria-hidden />
      <span className={`${styles.crop} ${styles.cropBR}`} aria-hidden />
    </section>
  );
}
