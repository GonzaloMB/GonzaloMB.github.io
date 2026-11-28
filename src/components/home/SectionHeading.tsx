import { Parallax } from "../motion/Parallax";
import { ScrambleText } from "../motion/ScrambleText";
import styles from "./Home.module.css";

type Props = { index: string; title: string; cmd: string; tone?: "terminal" | "blueprint" };

export function SectionHeading({ index, title, cmd, tone = "terminal" }: Props) {
  return (
    <header className={styles.head} data-tone={tone}>
      <Parallax distance={90} className={styles.bigIndex}>
        {index}
      </Parallax>
      <p className={styles.cmd} aria-hidden>
        <span className={styles.dollar}>$</span> {cmd}
      </p>
      <h2 className={styles.h2}>
        <span className={styles.idx} aria-hidden>
          {index} /
        </span>{" "}
        <ScrambleText text={title} />
      </h2>
    </header>
  );
}
