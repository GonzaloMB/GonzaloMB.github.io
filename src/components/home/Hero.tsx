"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRouter } from "next/navigation";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { fmt, isLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { cvPdfPath, localePath } from "@/lib/site";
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

/** The folders `ls` prints, and the home page section each one is. */
const DIRS: Record<string, string> = {
  work: "experience",
  systems: "systems",
  "side-projects": "side",
  stack: "stack",
  blog: "writing",
};

/** `rm -rf /` and its cousins: any rm whose flags include both r and f, aimed at the root. */
const RM_ROOT = /^(sudo\s+)?rm\s+-(?=[a-z]*r)(?=[a-z]*f)[a-z]+(\s+--no-preserve-root)?\s+\/\*?$/i;

/** What `rm -v` would print on the way down. Nothing is deleted; the page just leaves. */
const DOOMED = [
  "removed '/etc/hosts'",
  "removed '/etc/zshrc'",
  "removed '/usr/bin/git'",
  "removed '/usr/bin/node'",
  "removed directory '/usr/lib/node_modules' (took a while)",
  "removed '/home/gmb/.zshrc'",
  "removed '/home/gmb/cv.pdf'",
  "removed directory '/home/gmb/side-projects/unfinished'",
  "removed '/var/log/excuses.log'",
  "removed directory '/opt/kubernetes'",
  "removed '/srv/portfolio/index.html'",
  "removed directory '/System/Library'",
  "removed '/bin/zsh'",
  "removed '/bin/rm'",
];
const DOOM_MS = 55;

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
  const [halted, setHalted] = useState(false);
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

  const scrollLog = () => requestAnimationFrame(() => bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight }));

  // The easter egg: rm prints its way through the file system, the screen powers off like a CRT and the tab
  // closes. Browsers only let scripts close tabs they opened, so otherwise it walks off to a blank page; Back
  // brings everything back, untouched.
  const selfDestruct = (echo: Line) => {
    const doomed = reduce ? [] : DOOMED;
    setLines((prev) => [...prev, echo].slice(-80));
    doomed.forEach((text, i) =>
      setTimeout(() => {
        setLines((prev) => [...prev, { kind: "out" as const, text }].slice(-80));
        scrollLog();
      }, DOOM_MS * (i + 1)),
    );
    const end = DOOM_MS * (doomed.length + 1);
    setTimeout(() => {
      setLines((prev) => [...prev, ...print(terminal.halt)].slice(-80));
      scrollLog();
    }, end);
    setTimeout(() => setHalted(true), end + 600);
    setTimeout(() => {
      window.close();
      window.location.assign("about:blank");
    }, end + (reduce ? 900 : 1600));
  };

  const run = (raw: string) => {
    const input = raw.trim();
    const [cmd, ...args] = input.split(/\s+/);
    const echo: Line = { kind: "in", text: input };
    let out: Line[] = [];

    if (RM_ROOT.test(input)) return selfDestruct(echo);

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
      case "cat":
        // The files `ls` lists and the intro reads.
        if (args[0] === "about.txt") out = print(terminal.whoami);
        else if (args[0] === "role.txt") out = print(hero.role);
        else out = print(terminal.ls);
        break;
      case "uptime":
        out = print(hero.uptime);
        break;
      case "ls":
      case "tree": {
        // `ls ~/side-projects`, like the command above each section, goes to that section.
        const dir = args.find((a) => !a.startsWith("-"))?.replace(/^(~\/|\.\/|\/)/, "").replace(/\/$/, "");
        const id = dir ? DIRS[dir] : undefined;
        if (id) {
          out = print(fmt(terminal.jumping, { target: `#${id}` }));
          scrollTo(id);
        } else out = print(terminal.ls);
        break;
      }
      case "work":
      case "experience":
      case "git":
        out = print(fmt(terminal.jumping, { target: "#experience" }));
        scrollTo("experience");
        break;
      case "systems":
      case "projects":
        out = print(fmt(terminal.jumping, { target: "#systems" }));
        scrollTo("systems");
        break;
      case "side":
        out = print(fmt(terminal.jumping, { target: "#side" }));
        scrollTo("side");
        break;
      case "stack":
        out = print(fmt(terminal.jumping, { target: "#stack" }));
        scrollTo("stack");
        break;
      case "contact":
      case "ping":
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
      case "download":
      case "wget":
      case "curl": {
        out = print(terminal.download);
        const a = document.createElement("a");
        a.href = cvPdfPath(lang);
        a.download = "";
        a.click();
        break;
      }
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
    scrollLog();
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
            <span className={styles.surname} aria-hidden>
              meana balseiro
            </span>
            <pre className={styles.banner} aria-hidden>
              {RUNS.map((r, i) => (
                <span key={i} className={r.solid ? styles.solid : styles.shade}>
                  {r.text}
                </span>
              ))}
            </pre>
          </h1>
          <p className={styles.roleLine}>
            {role}
            <span className={styles.roleMark} aria-hidden>
              ▍
            </span>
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

      {halted && createPortal(<div className={styles.halt} aria-hidden />, document.body)}
      <span className={`${styles.crop} ${styles.cropTL}`} aria-hidden />
      <span className={`${styles.crop} ${styles.cropTR}`} aria-hidden />
      <span className={`${styles.crop} ${styles.cropBL}`} aria-hidden />
      <span className={`${styles.crop} ${styles.cropBR}`} aria-hidden />
    </section>
  );
}
