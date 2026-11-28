/**
 * Blueprint diagrams: a small line-based DSL rendered to an SVG architecture drawing.
 * The systems section and ```blueprint fences in posts both go through here, at build time.
 *
 *   node  <id> <col>,<row> "<label>" ["<sub>"] ["<tag>"] [kind] [w=<cells>]
 *   group <col>,<row> <w>x<h> "<label>" [inner]
 *   edge  <from> -> <to> ["<label>"] [h|v]
 *
 * Edge operators: ->  <->  -->  <-->  (two dashes = dashed line).
 * Kinds: actor app service agent model db vector queue ext doc layer (default: service).
 * Lines starting with # are comments. Rows and columns are grid cells; fractions are allowed.
 */

export type NodeKind = "actor" | "app" | "service" | "agent" | "model" | "db" | "vector" | "queue" | "ext" | "doc" | "layer";

type BpNode = { id: string; col: number; row: number; label: string; sub?: string; tag?: string; kind: NodeKind; w: number };
type BpGroup = { col: number; row: number; w: number; h: number; label: string; inner: boolean };
type BpEdge = { from: string; to: string; label?: string; both: boolean; dashed: boolean; route?: "h" | "v" };

export type Blueprint = { nodes: BpNode[]; groups: BpGroup[]; edges: BpEdge[] };

const KINDS = new Set<NodeKind>(["actor", "app", "service", "agent", "model", "db", "vector", "queue", "ext", "doc", "layer"]);
const EDGE_OPS: Record<string, { both: boolean; dashed: boolean }> = {
  "->": { both: false, dashed: false },
  "<->": { both: true, dashed: false },
  "-->": { both: false, dashed: true },
  "<-->": { both: true, dashed: true },
};

// Grid geometry. Row gutters stay empty by construction, so edges route through them.
const CW = 148;
const CH = 56;
const GX = 72;
const GY = 56;
const PAD = { top: 36, right: 14, bottom: 14, left: 34 };

const TOKEN = /"([^"]*)"|(\S+)/g;

function tokenize(line: string) {
  return Array.from(line.matchAll(TOKEN), (m) => (m[1] !== undefined ? { q: true, v: m[1] } : { q: false, v: m[2] }));
}

function cell(spec: string, line: string): [number, number] {
  const [a, b] = spec.split(",").map(Number);
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error(`blueprint: bad cell "${spec}" in: ${line}`);
  return [a, b];
}

export function parseBlueprint(src: string): Blueprint {
  const bp: Blueprint = { nodes: [], groups: [], edges: [] };
  for (const raw of src.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const t = tokenize(line);
    const rest = t.slice(1);
    const quoted = rest.filter((x) => x.q).map((x) => x.v);
    const bare = rest.filter((x) => !x.q).map((x) => x.v);

    if (t[0].v === "node") {
      const [id, at, ...flags] = bare;
      const [col, row] = cell(at ?? "", line);
      const kind = (flags.find((f) => KINDS.has(f as NodeKind)) ?? "service") as NodeKind;
      const w = Number(flags.find((f) => f.startsWith("w="))?.slice(2) ?? 1);
      bp.nodes.push({ id, col, row, label: quoted[0] ?? id, sub: quoted[1] || undefined, tag: quoted[2], kind, w });
    } else if (t[0].v === "group") {
      const [at, size, ...flags] = bare;
      const [col, row] = cell(at ?? "", line);
      const [w, h] = (size ?? "").split("x").map(Number);
      bp.groups.push({ col, row, w, h, label: quoted[0] ?? "", inner: flags.includes("inner") });
    } else if (t[0].v === "edge") {
      const [from, op, to, ...flags] = bare;
      const kind = EDGE_OPS[op];
      if (!kind) throw new Error(`blueprint: bad edge operator "${op}" in: ${line}`);
      const route = flags.find((f) => f === "h" || f === "v") as "h" | "v" | undefined;
      bp.edges.push({ from, to, label: quoted[0], ...kind, route });
    } else {
      throw new Error(`blueprint: unknown statement in: ${line}`);
    }
  }
  for (const n of bp.nodes) {
    // Monospace advance is ~0.6em: 12.5px labels, 10.5px subs. Warn at build time instead of clipping silently.
    const room = rectOf(n).w - (n.kind === "actor" ? 40 : 14);
    if (n.kind !== "layer" && (n.label.length * 7.5 > room || (n.sub ?? "").length * 6.3 > room)) {
      console.warn(`blueprint: "${n.label}" is too long for its box (w=${n.w}); shorten it or widen the node`);
    }
  }
  const ids = new Set(bp.nodes.map((n) => n.id));
  for (const e of bp.edges) {
    if (!ids.has(e.from) || !ids.has(e.to)) throw new Error(`blueprint: edge ${e.from} -> ${e.to} references a missing node`);
  }
  return bp;
}

type Rect = { x: number; y: number; w: number; h: number };
type Pt = [number, number];

const rectOf = (n: BpNode): Rect => ({ x: n.col * (CW + GX), y: n.row * (CH + GY), w: CW * n.w + GX * (n.w - 1), h: CH });

function groupRect(g: BpGroup): Rect {
  const p = g.inner ? { t: 10, s: 8, b: 8 } : { t: 20, s: 18, b: 18 };
  const x = g.col * (CW + GX) - p.s;
  const y = g.row * (CH + GY) - p.t;
  return { x, y, w: g.w * CW + (g.w - 1) * GX + p.s * 2, h: g.h * CH + (g.h - 1) * GY + p.t + p.b };
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Orthogonal route between two boxes: straight when they line up, otherwise a Z through the gutter next to `a`. */
function route(a: Rect, b: Rect, force?: "h" | "v"): Pt[] {
  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;
  const xo = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const yo = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);

  if (force !== "h" && xo > 16 && yo <= 0) {
    const x = (Math.max(a.x, b.x) + Math.min(a.x + a.w, b.x + b.w)) / 2;
    return bcy > acy ? [[x, a.y + a.h], [x, b.y]] : [[x, a.y], [x, b.y + b.h]];
  }
  if (force !== "v" && yo > 16 && xo <= 0) {
    const y = (Math.max(a.y, b.y) + Math.min(a.y + a.h, b.y + b.h)) / 2;
    return bcx > acx ? [[a.x + a.w, y], [b.x, y]] : [[a.x, y], [b.x + b.w, y]];
  }
  if (force === "h" || (yo > 0 && force !== "v")) {
    const right = bcx > acx;
    const sx = right ? a.x + a.w : a.x;
    const ex = right ? b.x : b.x + b.w;
    const mx = right ? sx + GX / 2 : sx - GX / 2;
    return [[sx, acy], [mx, acy], [mx, bcy], [ex, bcy]];
  }
  const down = bcy > acy;
  const sy = down ? a.y + a.h : a.y;
  const ey = down ? b.y : b.y + b.h;
  const my = down ? sy + GY / 2 : sy - GY / 2;
  return [[acx, sy], [acx, my], [bcx, my], [bcx, ey]];
}

function arrow([x, y]: Pt, [px, py]: Pt, delay: number) {
  const dx = Math.sign(x - px);
  const dy = Math.sign(y - py);
  const L = 7;
  const W = 3.2;
  const bx = x - dx * L;
  const by = y - dy * L;
  const pts = [
    [x, y],
    [bx - dy * W, by + dx * W],
    [bx + dy * W, by - dx * W],
  ]
    .map(([a, b]) => `${r1(a)},${r1(b)}`)
    .join(" ");
  return `<polygon class="bp-arrow" points="${pts}" style="--d:${delay}ms"/>`;
}

function shape(n: BpNode, { x, y, w, h }: Rect) {
  switch (n.kind) {
    case "actor": {
      const cy = y + h / 2;
      return (
        `<rect class="bp-shape" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/>` +
        `<circle class="bp-glyph" cx="${x + 20}" cy="${cy - 5}" r="4"/>` +
        `<path class="bp-glyph" d="M${x + 13} ${cy + 9}a7 7 0 0 1 14 0"/>`
      );
    }
    case "app":
      return (
        `<rect class="bp-shape" x="${x}" y="${y}" width="${w}" height="${h}"/>` +
        `<line class="bp-detail" x1="${x}" y1="${y + 11}" x2="${x + w}" y2="${y + 11}"/>` +
        [7, 13, 19].map((d) => `<circle class="bp-glyph-fill" cx="${x + d}" cy="${y + 5.5}" r="1.5"/>`).join("")
      );
    case "agent":
      return (
        `<rect class="bp-shape" x="${x}" y="${y}" width="${w}" height="${h}"/>` +
        `<rect class="bp-detail" x="${x + 3.5}" y="${y + 3.5}" width="${w - 7}" height="${h - 7}"/>`
      );
    case "model": {
      const c = 10;
      return `<path class="bp-shape" d="M${x + c} ${y}H${x + w - c}L${x + w} ${y + c}V${y + h - c}L${x + w - c} ${y + h}H${x + c}L${x} ${y + h - c}V${y + c}Z"/>`;
    }
    case "db":
    case "vector": {
      const ry = 6;
      const rx = w / 2;
      const body = `<path class="bp-shape" d="M${x} ${y + ry}a${rx} ${ry} 0 0 1 ${w} 0V${y + h - ry}a${rx} ${ry} 0 0 1 ${-w} 0Z"/>`;
      const lip = `<path class="bp-detail" d="M${x} ${y + ry}a${rx} ${ry} 0 0 0 ${w} 0"/>`;
      const platter = n.kind === "vector" ? `<path class="bp-detail bp-detail--dash" d="M${x} ${y + ry + 8}a${rx} ${ry} 0 0 0 ${w} 0"/>` : "";
      return body + lip + platter;
    }
    case "queue":
      return (
        `<rect class="bp-shape" x="${x}" y="${y}" width="${w}" height="${h}"/>` +
        [10, 16, 22].map((d) => `<line class="bp-detail" x1="${x + w - d}" y1="${y + 8}" x2="${x + w - d}" y2="${y + h - 8}"/>`).join("")
      );
    case "doc": {
      const f = 12;
      return (
        `<path class="bp-shape" d="M${x} ${y}H${x + w - f}L${x + w} ${y + f}V${y + h}H${x}Z"/>` +
        `<path class="bp-detail" d="M${x + w - f} ${y}V${y + f}H${x + w}"/>`
      );
    }
    case "ext":
      return `<rect class="bp-shape bp-shape--ext" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    default:
      return `<rect class="bp-shape" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  }
}

function labels(n: BpNode, { x, y, w, h }: Rect) {
  if (n.kind === "layer") {
    const tag = n.tag ? `<text class="bp-tag" x="${x + w - 14}" y="${y + h / 2 + 3.5}" text-anchor="end">${esc(n.tag.toUpperCase())}</text>` : "";
    const main = n.sub
      ? `<text class="bp-label" x="${x + 16}" y="${y + h / 2 - 3}">${esc(n.label)}</text><text class="bp-sub" x="${x + 16}" y="${y + h / 2 + 12}">${esc(n.sub)}</text>`
      : `<text class="bp-label" x="${x + 16}" y="${y + h / 2 + 4}">${esc(n.label)}</text>`;
    return main + tag;
  }
  const shift = n.kind === "app" ? 5 : n.kind === "db" || n.kind === "vector" ? 4 : 0;
  const cx = x + w / 2 + (n.kind === "actor" ? 8 : 0);
  const cy = y + h / 2 + shift;
  if (!n.sub) return `<text class="bp-label" x="${cx}" y="${cy + 4}" text-anchor="middle">${esc(n.label)}</text>`;
  return (
    `<text class="bp-label" x="${cx}" y="${cy - 3}" text-anchor="middle">${esc(n.label)}</text>` +
    `<text class="bp-sub" x="${cx}" y="${cy + 12}" text-anchor="middle">${esc(n.sub)}</text>`
  );
}

const WITH_REF = new Set<NodeKind>(["service", "agent", "ext", "app"]);

export function renderBlueprint(bp: Blueprint, title: string) {
  const rects = new Map(bp.nodes.map((n) => [n.id, rectOf(n)]));
  const boxes = [...rects.values(), ...bp.groups.map(groupRect)];
  const minX = Math.min(...boxes.map((b) => b.x));
  const minY = Math.min(...boxes.map((b) => b.y));
  const maxX = Math.max(...boxes.map((b) => b.x + b.w));
  const maxY = Math.max(...boxes.map((b) => b.y + b.h));
  const vx = minX - PAD.left;
  const vy = minY - PAD.top;
  const W = Math.ceil(maxX - minX + PAD.left + PAD.right);
  const H = Math.ceil(maxY - minY + PAD.top + PAD.bottom);

  // Zone ruler, like the margin of a drawing sheet: columns A, B, C… across the top, rows 1, 2, 3… down the side.
  const cols = Math.ceil(Math.max(...bp.nodes.map((n) => n.col + n.w)) - 1e-6);
  const rows = Math.max(...bp.nodes.map((n) => n.row)) + 1;
  const ry = minY - 22;
  const rx = minX - 20;
  let ruler = `<line class="bp-rule" x1="${minX}" y1="${ry}" x2="${maxX}" y2="${ry}"/><line class="bp-rule" x1="${rx}" y1="${minY}" x2="${rx}" y2="${maxY}"/>`;
  for (let c = 0; c < cols; c++) {
    const cx = c * (CW + GX) + CW / 2;
    if (c > 0) ruler += `<line class="bp-rule" x1="${c * (CW + GX) - GX / 2}" y1="${ry - 3}" x2="${c * (CW + GX) - GX / 2}" y2="${ry + 3}"/>`;
    ruler += `<text class="bp-zone" x="${cx}" y="${ry - 5}" text-anchor="middle">${String.fromCharCode(65 + c)}</text>`;
  }
  for (let r = 0; r < rows; r++) {
    const cy = r * (CH + GY) + CH / 2;
    if (r > 0) ruler += `<line class="bp-rule" x1="${rx - 3}" y1="${r * (CH + GY) - GY / 2}" x2="${rx + 3}" y2="${r * (CH + GY) - GY / 2}"/>`;
    ruler += `<text class="bp-zone" x="${rx - 6}" y="${cy + 3}" text-anchor="end">${r + 1}</text>`;
  }

  const groups = bp.groups
    .map((g) => {
      const r = groupRect(g);
      const label = g.label.toUpperCase();
      const tw = label.length * 5.9 + 10;
      // Nested groups label their top-right corner so they never sit on the outer group's label.
      const tx = g.inner ? r.x + r.w - 10 - tw : r.x + 10;
      return (
        `<g class="bp-group"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>` +
        `<rect class="bp-group-tab" x="${r1(tx)}" y="${r.y - 6}" width="${r1(tw)}" height="12"/>` +
        `<text class="bp-group-label" x="${r1(tx + 5)}" y="${r.y + 3.2}">${esc(label)}</text></g>`
      );
    })
    .join("");

  const NODE_STEP = 35;
  const nodesEnd = bp.nodes.length * NODE_STEP;
  const nodes = bp.nodes
    .map((n, i) => {
      const r = rects.get(n.id)!;
      const ref = WITH_REF.has(n.kind)
        ? `<text class="bp-ref" x="${r.x + r.w - 6}" y="${r.y + (n.kind === "app" ? 8.5 : 11)}" text-anchor="end">${String(i + 1).padStart(2, "0")}</text>`
        : "";
      return `<g class="bp-node bp-node--${n.kind}" style="--d:${i * NODE_STEP}ms">${shape(n, r)}${labels(n, r)}${ref}</g>`;
    })
    .join("");

  let edges = "";
  let flows = "";
  let tops = "";
  bp.edges.forEach((e, i) => {
    const pts = route(rects.get(e.from)!, rects.get(e.to)!, e.route);
    const d = "M" + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L");
    let len = 0;
    for (let k = 1; k < pts.length; k++) len += Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]);
    const delay = nodesEnd + 80 + i * 70;
    const cls = e.dashed ? "bp-edge bp-edge--dashed" : "bp-edge";
    edges += `<path class="${cls}" d="${d}" style="--len:${Math.ceil(len)};--d:${delay}ms"/>`;
    flows += `<path class="bp-flow" d="${d}"/>`;
    const after = delay + 520;
    tops += arrow(pts[pts.length - 1], pts[pts.length - 2], after);
    if (e.both) tops += arrow(pts[0], pts[1], after);

    if (e.label) {
      // Middle segment of a Z, otherwise the only segment.
      const [p, q] = pts.length === 4 ? [pts[1], pts[2]] : [pts[0], pts[1]];
      const horizontal = p[1] === q[1];
      const text = esc(e.label);
      const tw = e.label.length * 5.8 + 8;
      if (horizontal) {
        const mx = (p[0] + q[0]) / 2;
        tops +=
          `<g class="bp-elabel" style="--d:${after}ms"><rect class="bp-elabel-bg" x="${r1(mx - tw / 2)}" y="${r1(p[1] - 16)}" width="${r1(tw)}" height="12"/>` +
          `<text x="${r1(mx)}" y="${r1(p[1] - 7)}" text-anchor="middle">${text}</text></g>`;
      } else {
        const my = (p[1] + q[1]) / 2;
        tops +=
          `<g class="bp-elabel" style="--d:${after}ms"><rect class="bp-elabel-bg" x="${r1(p[0] + 4)}" y="${r1(my - 7)}" width="${r1(tw)}" height="12"/>` +
          `<text x="${r1(p[0] + 8)}" y="${r1(my + 2.5)}">${text}</text></g>`;
      }
    }
  });

  return (
    `<svg class="bp-svg" xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}" style="--w:${W}px">` +
    `<title>${esc(title)}</title>${ruler}${groups}${edges}${flows}${nodes}${tops}</svg>`
  );
}

export function blueprintSvg(src: string, title: string) {
  return renderBlueprint(parseBlueprint(src), title);
}
