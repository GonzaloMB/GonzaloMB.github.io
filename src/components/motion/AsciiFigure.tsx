"use client";

import { useEffect, useRef, useState } from "react";
import type { Figure } from "@/content/profile";

const W = 80;
const H = 40;
/** Luminance ramp, darkest first (the same one torus.c uses). */
const RAMP = ".,-~:;=!*#$@";
/** A character cell is this many times taller than it is wide (1.12em line, ~0.6em glyph). */
const CELL = 1.12 / 0.6;
const TAU = Math.PI * 2;
/** Camera distance in scene units: enough perspective to read depth, not enough to distort. */
const DIST = 14;
/** Night sides keep a little light, so the outline never disappears. */
const AMBIENT = 0.12;

/** The caption under each drawing, in the voice of the torus's "torus.c · R=2 r=1". */
export const FIGURE_CAPTION: Record<Figure, string> = {
  planet: "planet.c · rings 1.25r–2.15r",
  chain: "chain.c · a, b, c… one session",
  plant: "cactus.c · 8 ribs, 2 arms",
  saucer: "saucer.c · 1 passenger",
  ripple: "ripple.c · z = cos(4.5r − t)·e^(−r/2.5)",
  jellyfish: "medusa.c · 14 tentacles",
  lorenz: "lorenz.c · 3,200 steps of chaos",
};

type Vec = [number, number, number];
type Fn = (v: Vec) => Vec;
/** Puts one point, already in camera space (x right, y up, z away from the viewer), with a brightness
 * (0–1) or a fixed character. Glass only fills cells that nothing solid covers. */
type Dot = (p: Vec, b: number | string, glass?: boolean) => void;
/** Draws one figure at time `t`; `q` scales the sampling (lower when only measuring). */
type Draw = (dot: Dot, t: number, q: number) => void;

const unit = (v: Vec): Vec => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** From the top left, slightly in front, like the light on the torus. */
const LIGHT = unit([-0.55, 0.55, -0.63]);

const glyph = (v: number) => RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.floor(v * RAMP.length)))];

const rotX = (a: number): Fn => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (v) => [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
};
const rotY = (a: number): Fn => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (v) => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
};
const rotZ = (a: number): Fn => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (v) => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
};
const move =
  (d: Vec): Fn =>
  (v) => [v[0] + d[0], v[1] + d[1], v[2] + d[2]];
/** Applies the steps left to right. */
const chain =
  (...fs: Fn[]): Fn =>
  (v) =>
    fs.reduce((w, f) => f(w), v);

/** Lambert light on a normal turned toward the viewer, so open surfaces light on both sides. */
const lit = (n: Vec) => {
  const l = Math.hypot(n[0], n[1], n[2]);
  if (!l) return AMBIENT;
  const d = (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / l;
  return AMBIENT + (1 - AMBIENT) * Math.max(0, n[2] > 0 ? -d : d);
};

const n = (k: number, q: number) => Math.max(4, Math.round(k * q));

/** A parametric surface over [0,1]², sampled on a grid; normals come from the neighbouring samples, so any
 * shape works. `shade` darkens a region, or skips it when negative. */
function patch(
  dot: Dot,
  f: (u: number, v: number) => Vec,
  nu: number,
  nv: number,
  shade?: (u: number, v: number) => number,
  glass = false,
) {
  const P: Vec[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(f(i / nu, j / nv));
  const at = (i: number, j: number) => P[i * (nv + 1) + j];
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j <= nv; j++) {
      const s = shade ? shade(i / nu, j / nv) : 1;
      if (s < 0) continue;
      const a = at(Math.min(i + 1, nu), j);
      const b = at(Math.max(i - 1, 0), j);
      const c = at(i, Math.min(j + 1, nv));
      const d = at(i, Math.max(j - 1, 0));
      const du: Vec = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const dv: Vec = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
      const nrm: Vec = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]];
      dot(at(i, j), lit(nrm) * s, glass);
    }
  }
}

/** A point on an ellipsoid from latitude/longitude in [0,1]. */
const ellipsoid = (rx: number, ry: number, rz: number, u: number, v: number): Vec => {
  const lat = (u - 0.5) * Math.PI;
  const lon = v * TAU;
  return [rx * Math.cos(lat) * Math.cos(lon), ry * Math.sin(lat), rz * Math.cos(lat) * Math.sin(lon)];
};

/** Shortest signed angle from b to a. */
const turn = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

let lorenzPath: Float32Array | undefined;

/** 3,200 steps of the Lorenz system, scaled to about ±2 around the origin, computed once. */
function attractor(): Float32Array {
  if (lorenzPath) return lorenzPath;
  const N = 3200;
  const out = new Float32Array(N * 3);
  let x = 0.1;
  let y = 0;
  let z = 0;
  const dt = 0.005;
  for (let i = -1500; i < N; i++) {
    const dx = 10 * (y - x);
    const dy = x * (28 - z) - y;
    const dz = x * y - (8 / 3) * z;
    x += dx * dt;
    y += dy * dt;
    z += dz * dt;
    if (i >= 0) out.set([x / 12, (z - 23.5) / 12, y / 12], i * 3);
  }
  return (lorenzPath = out);
}

/** A tube along a path that bends in the vertical plane of `d`: out, a quarter turn up, then up, with a
 * rounded tip. Used for the cactus's arms. */
function arm(dot: Dot, T: Fn, at: Vec, d: Vec, r: number, q: number) {
  const L1 = 0.5;
  const R = 0.3;
  const arc = (Math.PI / 2) * R;
  const L3 = 0.38;
  const L = L1 + arc + L3;
  const side: Vec = [-d[2], 0, d[0]];
  // centre line and tangent in (out, up) coordinates
  const path = (s: number): [number, number, number, number] => {
    if (s < L1) return [s, 0, 1, 0];
    if (s < L1 + arc) {
      const th = (s - L1) / R;
      return [L1 + R * Math.sin(th), R * (1 - Math.cos(th)), Math.cos(th), Math.sin(th)];
    }
    return [L1 + R, R + (s - L1 - arc), 0, 1];
  };
  patch(
    dot,
    (u, v) => {
      const th = v * TAU;
      const rib = 1 + 0.07 * Math.cos(th * 6);
      // the last 15% is the rounded tip
      const tip = u > 0.85 ? ((u - 0.85) / 0.15) * (Math.PI / 2) : 0;
      const [x, y, tx, ty] = path(Math.min(u / 0.85, 1) * L);
      const rr = r * rib * Math.cos(tip);
      const off = r * Math.sin(tip);
      const nx = -ty;
      const ny = tx;
      const ox = x + tx * off + nx * rr * Math.cos(th);
      const oy = y + ty * off + ny * rr * Math.cos(th);
      const sw = rr * Math.sin(th);
      return T([at[0] + d[0] * ox + side[0] * sw, at[1] + oy, at[2] + d[2] * ox + side[2] * sw]);
    },
    n(70, q),
    n(60, q),
  );
}

const FIGURES: Record<Figure, Draw> = {
  // A banded giant with Cassini's gap in its rings: HostForGames, the big one.
  planet(dot, t, q) {
    const T = chain(rotZ(0.15), rotX(-0.22));
    const spin = t * 0.35;
    patch(
      dot,
      (u, v) => T(ellipsoid(1, 1, 1, u, v)),
      n(80, q),
      n(220, q),
      (u, v) => {
        const lat = (u - 0.5) * Math.PI;
        const lon = v * TAU + spin;
        const storm = ((lat + 0.4) / 0.13) ** 2 + (turn(lon, 0) / 0.34) ** 2 < 1 ? 0.55 : 1;
        return (0.84 + 0.16 * Math.sin(lat * 7 + 0.5 * Math.sin(lon * 2))) * storm;
      },
    );
    // the dim C ring, the bright B ring, Cassini's gap, then the A ring
    patch(
      dot,
      (u, v) => {
        const r = 1.25 + u * 0.9;
        return T([r * Math.cos(v * TAU), 0, r * Math.sin(v * TAU)]);
      },
      n(30, q),
      n(480, q),
      (u) => {
        const r = 1.25 + u * 0.9;
        if (r > 1.8 && r < 1.88) return -1;
        return (r < 1.45 ? 0.35 : r < 1.8 ? 0.62 : 0.5) + 0.06 * Math.sin(r * 40);
      },
    );
  },

  // Three oval links of a chain, a, b and c, with room for more: claude-multi's accounts.
  chain(dot, t, q) {
    const a = 1;
    const b = 0.6;
    const r = 0.17;
    const gap = 1.35;
    const T = chain(rotX(t * 0.45), rotZ(0.45), rotY(0.3 * Math.sin(t * 0.4)), rotX(-0.12));
    for (let k = 0; k < 3; k++) {
      patch(
        dot,
        (u, v) => {
          const s = u * TAU;
          const th = v * TAU;
          // the oval's outward normal, so the wire keeps an even thickness
          const nn = unit([b * Math.cos(s), a * Math.sin(s), 0]);
          const x = a * Math.cos(s) + r * Math.cos(th) * nn[0] + (k - 1) * gap;
          const w = b * Math.sin(s) + r * Math.cos(th) * nn[1];
          const o = r * Math.sin(th);
          // links alternate between lying flat and standing up
          return T(k % 2 ? [x, w, o] : [x, o, w]);
        },
        n(300, q),
        n(30, q),
      );
    }
  },

  // A ribbed cactus in a pot: gonnawork, the setup that keeps growing.
  plant(dot, t, q) {
    // it sways rather than spins, so the arms stay in view
    const T = chain(rotY(0.5 * Math.sin(t * 0.35)), rotX(-0.2));
    const ring = (y: number, rho: number, v: number): Vec => [rho * Math.cos(v * TAU), y, rho * Math.sin(v * TAU)];
    patch(dot, (u, v) => T(ring(-1.8 + u * 0.8, 0.5 + u * 0.22, v)), n(24, q), n(150, q), (u) => (u > 0.86 ? 1 : 0.85));
    patch(
      dot,
      (u, v) => {
        const rho = 0.74 + 0.07 * Math.cos(v * TAU);
        return T([rho * Math.cos(u * TAU), -1 + 0.07 * Math.sin(v * TAU), rho * Math.sin(u * TAU)]);
      },
      n(150, q),
      n(12, q),
    );
    patch(dot, (u, v) => T(ring(-1.04, u * 0.7, v)), n(12, q), n(90, q), () => 0.3);
    // the column, eight ribs and a rounded top
    patch(
      dot,
      (u, v) => {
        const top = u > 0.82 ? ((u - 0.82) / 0.18) * (Math.PI / 2) : 0;
        const y = u > 0.82 ? 0.9 + 0.42 * Math.sin(top) : -1.04 + (u / 0.82) * 1.94;
        return T(ring(y, 0.42 * (1 + 0.07 * Math.cos(v * TAU * 8)) * Math.cos(top), v));
      },
      n(80, q),
      n(160, q),
    );
    arm(dot, T, [0, -0.15, 0], [1, 0, 0], 0.22, q);
    arm(dot, T, [0, 0.25, 0], [-1, 0, 0], 0.2, q);
  },

  // A flying saucer with its passenger looking around: z_demo_flight_cds.
  saucer(dot, t, q) {
    const still = chain(move([0, 0.07 * Math.sin(t * 1.6), 0]), rotZ(0.07 * Math.sin(t * 0.9)), rotX(-0.28));
    const T = chain(rotY(t * 0.7), still);
    const head = chain(rotY(0.5 * Math.sin(t * 0.6)), still);
    patch(
      dot,
      (u, v) => head(move([0, 0.55, 0])(ellipsoid(0.38, 0.42, 0.34, u, v))),
      n(36, q),
      n(80, q),
      (u, v) => {
        // two big slanted eyes on the side facing the viewer
        const lat = (u - 0.5) * Math.PI;
        for (const side of [-1, 1]) {
          const dx = turn(v * TAU, -Math.PI / 2 + side * 0.5) * Math.cos(lat);
          const dy = lat - 0.28;
          const c = Math.cos(side * 0.5);
          const s = Math.sin(side * 0.5);
          if (((dx * c - dy * s) / 0.45) ** 2 + ((dx * s + dy * c) / 0.24) ** 2 < 1) return 0;
        }
        return 1;
      },
    );
    patch(
      dot,
      (u, v) => T(ellipsoid(1.75, 0.26, 1.75, u, v)),
      n(100, q),
      n(360, q),
      (u, v) => (u > 0.5 && Math.abs(Math.sin(v * TAU * 8)) < 0.06 ? 0.6 : 1),
    );
    patch(
      dot,
      (u, v) => {
        const rho = 1.72 + 0.09 * Math.cos(v * TAU);
        return T([rho * Math.cos(u * TAU), 0.09 * Math.sin(v * TAU), rho * Math.sin(u * TAU)]);
      },
      n(300, q),
      n(10, q),
    );
    // rim lights chasing each other
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      dot(T([1.84 * Math.cos(a), 0, 1.84 * Math.sin(a)]), (k + Math.floor(t * 5)) % 4 === 0 ? "@" : "o");
    }
    // the glass dome, then the tractor beam: both only where nothing solid is
    patch(dot, (u, v) => T(move([0, 0.16, 0])(ellipsoid(0.84, 0.84, 0.84, 0.5 + u / 2, v))), n(26, q), n(110, q), () => 0.45, true);
    for (let k = 0; k < 4; k++) {
      const f = (t * 0.4 + k / 4) % 1;
      const m = n(120, q);
      for (let i = 0; i < m; i++) {
        const a = (i / m) * TAU;
        const rho = 0.4 + f * 0.8;
        dot(still([rho * Math.cos(a), -0.3 - f * 1.9, rho * Math.sin(a)]), f < 0.45 ? ":" : ".", true);
      }
    }
    for (let i = 0, m = n(18, q); i <= m; i++) {
      const f = i / m;
      for (const s of [-1, 1]) dot(still([s * (0.4 + f * 0.8), -0.3 - f * 1.9, 0]), s < 0 ? "/" : "\\", true);
    }
  },

  // Rings spreading on water, the way a value spreads through a table: SmartTable-App-UI5.
  ripple(dot, t, q) {
    const T = rotX(-0.5);
    patch(
      dot,
      (u, v) => {
        const r = u * 2.2;
        return T([r * Math.cos(v * TAU), 0.22 * Math.cos(4.5 * r - t * 2.4) * Math.exp(-r / 2.5), r * Math.sin(v * TAU)]);
      },
      n(90, q),
      n(360, q),
      () => 0.85,
    );
  },

  // A jellyfish pulsing its way up: Upload-CSV_SAP-CAP.
  jellyfish(dot, t, q) {
    const k = Math.sin(t * 2.2);
    const T = chain(move([0, 0.12 * Math.sin(t * 2.2 - 0.8), 0]), rotY(t * 0.25), rotX(-0.22));
    const a = 1.05 * (1 - 0.07 * k);
    const b = 0.78 * (1 + 0.08 * k);
    const TH = 1.9;
    const bell = (th: number, ph: number): Vec => {
      const sc = 1 + 0.045 * Math.cos(ph * 16) * Math.max(0, th - 1.2);
      return [a * Math.sin(th) * Math.cos(ph) * sc, 0.55 + b * Math.cos(th), a * Math.sin(th) * Math.sin(ph) * sc];
    };
    patch(
      dot,
      (u, v) => T(bell(u * TH, v * TAU)),
      n(60, q),
      n(240, q),
      (_u, v) => 0.78 + 0.22 * Math.abs(Math.cos(v * TAU * 4)) ** 16,
    );
    // four frilled arms under the bell
    for (let i = 0; i < 4; i++) {
      const ph = (i * Math.PI) / 2 + 0.4;
      patch(
        dot,
        (u, v) => {
          const tw = u * 6 + i;
          const w = (v - 0.5) * 0.2 * (1 - 0.5 * u);
          const cx = 0.14 * Math.cos(ph) + 0.18 * Math.sin(5 * u - t * 2 + i) * u;
          const cz = 0.14 * Math.sin(ph) + 0.14 * Math.cos(4 * u - t * 1.7 + i) * u;
          return T([cx + w * Math.cos(tw), 0.4 - 1.2 * u, cz + w * Math.sin(tw)]);
        },
        n(60, q),
        n(6, q),
        (u) => 0.9 - 0.3 * u,
      );
    }
    for (let i = 0; i < 14; i++) {
      const r0 = bell(TH, (i / 14) * TAU);
      for (let j = 0, m = n(90, q); j <= m; j++) {
        const s = j / m;
        const p: Vec = [
          r0[0] * (1 - 0.25 * s) + 0.22 * s * Math.sin(4 * s - t * 2.4 + i),
          r0[1] - 2.1 * s,
          r0[2] * (1 - 0.25 * s) + 0.22 * s * Math.cos(3.3 * s - t * 2 + i * 1.3),
        ];
        dot(T(p), 0.62 * (1 - 0.65 * s));
      }
    }
  },

  // The Lorenz attractor, with a bright point running along it: smartchart_pdf_print_ui5, a chart of chaos.
  // It sways around the front view, where the two wings show.
  lorenz(dot, t, q) {
    const P = attractor();
    const N = P.length / 3;
    const T = chain(rotY(0.55 * Math.sin(t * 0.25)), rotX(-0.1));
    const at = (i: number): Vec => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    const head = Math.floor(t * 320) % N;
    const tail = 300;
    // the comet first, so it wins over the trail at the same depth
    for (let d = 0; d < tail; d++) dot(T(at((head - d + N) % N)), 1 - (0.55 * d) / tail);
    for (let i = 0, step = q < 1 ? 4 : 1; i < N; i += step) {
      const c = T(at(i));
      dot(c, 0.32 - 0.08 * c[2]);
    }
  },
};

type Fit = { u: number; cx: number; cy: number };
const fits = new Map<Figure, Fit>();

/** Cells per scene unit and the centre that make a figure fill the frame like the torus, measured once over
 * a few moments of its motion. */
function fitOf(kind: Figure): Fit {
  const known = fits.get(kind);
  if (known) return known;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  const measure: Dot = (p) => {
    const s = DIST / (DIST + p[2]);
    x0 = Math.min(x0, p[0] * s);
    x1 = Math.max(x1, p[0] * s);
    y0 = Math.min(y0, p[1] * s);
    y1 = Math.max(y1, p[1] * s);
  };
  for (let i = 0; i < 12; i++) FIGURES[kind](measure, i * 2.1, 0.25);
  const fit = {
    u: Math.min((W / 2 - 1) / ((x1 - x0) / 2), ((H / 2 - 0.5) * CELL) / ((y1 - y0) / 2)),
    cx: (x0 + x1) / 2,
    cy: (y0 + y1) / 2,
  };
  fits.set(kind, fit);
  return fit;
}

/** One frame of a figure. `grow` (0–1) scales it in when the figure changes. */
function frame(kind: Figure, t: number, grow: number): string {
  const out = new Array<string>(W * H).fill(" ");
  const zb = new Float64Array(W * H).fill(Infinity);
  const fit = fitOf(kind);
  const u = fit.u * (0.55 + 0.45 * (1 - (1 - grow) ** 3));
  const dot: Dot = (p, b, glass) => {
    const s = DIST / (DIST + p[2]);
    const xi = Math.floor(W / 2 + (p[0] * s - fit.cx) * u);
    const yi = Math.floor(H / 2 - ((p[1] * s - fit.cy) * u) / CELL);
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
    const o = yi * W + xi;
    if (glass ? zb[o] !== Infinity : p[2] >= zb[o]) return;
    if (!glass) zb[o] = p[2];
    out[o] = typeof b === "string" ? b : glyph(b);
  };
  FIGURES[kind](dot, t, 1);

  let s = "";
  for (let r = 0; r < H; r++) s += out.slice(r * W, r * W + W).join("") + (r < H - 1 ? "\n" : "");
  return s;
}

type Props = { kind: Figure; className?: string; label: string };

/** The side project under the pointer, drawn like the torus: it moves slowly and grows in on every change. */
export function AsciiFigure({ kind, className, label }: Props) {
  const ref = useRef<HTMLPreElement>(null);
  // The first frame is rendered on the server; after that the effect owns the text.
  const [first] = useState(() => frame(kind, 0, 1));
  const live = useRef({ kind, draw: () => {} });

  useEffect(() => {
    live.current.kind = kind;
    live.current.draw();
  }, [kind]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 0;
    let grow = 1;
    let drawn = live.current.kind;

    const draw = () => {
      if (live.current.kind !== drawn) {
        drawn = live.current.kind;
        grow = still ? 1 : 0;
      }
      el.textContent = frame(drawn, t, grow);
    };
    live.current.draw = draw;
    if (still) return;

    let raf = 0;
    let last = 0;
    let running = false;
    const loop = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 30) return;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      t += dt;
      grow = Math.min(1, grow + dt / 0.45);
      draw();
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        last = 0;
        raf = requestAnimationFrame(loop);
      } else if (!entry.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      running = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <pre ref={ref} className={className} role="img" aria-label={label}>
      {first}
    </pre>
  );
}
