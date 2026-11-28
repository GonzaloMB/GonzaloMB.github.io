import type { ReactNode } from "react";
import styles from "./Blueprint.module.css";

const COLS = ["1", "2", "3", "4", "5", "6"];
const ROWS = ["A", "B", "C", "D"];

/** Blueprint paper with a drawing frame: double border and zone references along the edges, as on a real sheet. */
export function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className={styles.paper}>
      <div className={`container ${styles.sheetOuter}`}>
        <div className={styles.frame}>
          <div className={`${styles.zones} ${styles.zonesTop}`} aria-hidden>
            {COLS.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
          <div className={`${styles.zones} ${styles.zonesLeft}`} aria-hidden>
            {ROWS.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </div>
          <div className={styles.frameInner}>{children}</div>
        </div>
      </div>
    </div>
  );
}
