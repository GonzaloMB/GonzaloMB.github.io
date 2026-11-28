"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Pixels travelled across the element's pass through the viewport. Negative moves against the scroll. */
  distance?: number;
  className?: string;
};

/** Moves its content at a different rate than the page while it crosses the viewport. Decorative only. */
export function Parallax({ children, distance = 80, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [distance / 2, -distance / 2]);

  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { y }} aria-hidden>
      {children}
    </motion.div>
  );
}
