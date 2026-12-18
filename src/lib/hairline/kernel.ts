/**
 * Hairline Kernel — TypeScript port of @lucasmarkes/hairline core engine.
 * Preserves the exact isometric projection, spring/tween clocks, SVG solid
 * builders, pointer mapping, and tour scheduler from kernel.js.
 */

export type Point2 = [number, number];
export type Point3 = [number, number, number];

export interface RingSample {
  u: number;
  v: number;
  nu: number;
  nv: number;
}

export interface HairlineCamera {
  az: number;
  k: number;
  S: number;
  ox: number;
  oy: number;
}

export type ProjectFn = (x: number, y: number, z: number) => Point2;
export type FacingFn = (q: RingSample) => boolean;

export interface PrismPaths {
  sil: string;
  crease: string;
}

export interface HairlineSolid {
  g: SVGGElement;
  sil: SVGPathElement;
  cr: SVGPathElement;
}

export interface HairlineSpring {
  x: number;
  v: number;
  t: number;
  k: number;
  c: number;
  m: number;
  eps: number;
}

export interface SpringOptions {
  k?: number;
  c?: number;
  m?: number;
  eps?: number;
}

export interface HairlineTween {
  from: number;
  to: number;
  t0: number;
  dur: number;
}

export interface PointerHandlers {
  move: (point: Point2, event: PointerEvent | { pointerType: string }) => void;
  down?: (point: Point2, event: PointerEvent | { pointerType: string }) => void;
  leave: (event: PointerEvent | { pointerType: string }) => void;
}

export type TourStop = Point2 | null;

export interface HairlineMountContext {
  stage: HTMLElement;
  svg: SVGSVGElement;
  read: HTMLElement;
}

export interface HairlineInstance {
  set: (value: number) => void;
  destroy: () => void;
}

export interface HairlineFigure {
  name: string;
  means: string;
  rules: number[];
  range: [number, number, number];
  tour: TourStop[];
  mount: (ctx: HairlineMountContext, value: number) => HairlineInstance;
}

export const clamp = (v: number, a: number, b: number): number =>
  Math.max(a, Math.min(b, v));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const rad = (d: number): number => (d * Math.PI) / 180;

export const r2 = (n: number): number => Math.round(n * 100) / 100;

export const poly = (pts: Point2[]): string =>
  'M' + pts.map((p) => r2(p[0]) + ' ' + r2(p[1])).join('L') + 'Z';

export const seg = (a: Point2, b: Point2): string =>
  `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;

export const open = (pts: Point2[]): string =>
  pts.length < 2
    ? ''
    : 'M' + pts.map((p) => r2(p[0]) + ' ' + r2(p[1])).join('L');

export const Cam = (azDeg: number, k: number, S: number): HairlineCamera => ({
  az: rad(azDeg),
  k,
  S,
  ox: 0,
  oy: 0,
});

export function proj(C: HairlineCamera): ProjectFn {
  const c = Math.cos(C.az);
  const s = Math.sin(C.az);
  const zf = Math.sqrt(1 - C.k * C.k);
  return (x: number, y: number, z: number): Point2 => {
    const X = x * c - y * s;
    const Y = x * s + y * c;
    return [C.ox + C.S * X, C.oy + C.S * (Y * C.k - z * zf)];
  };
}

export function unproj(
  C: HairlineCamera,
  sx: number,
  sy: number,
  z: number,
): Point2 {
  const c = Math.cos(C.az);
  const s = Math.sin(C.az);
  const zf = Math.sqrt(1 - C.k * C.k);
  const X = (sx - C.ox) / C.S;
  const Y = ((sy - C.oy) / C.S + z * zf) / C.k;
  return [X * c + Y * s, -X * s + Y * c];
}

export function fit(
  C: HairlineCamera,
  pts: Point3[],
  cx: number,
  cy: number,
): void {
  C.ox = 0;
  C.oy = 0;
  const P = proj(C);
  let a = 1e9;
  let b = -1e9;
  let c = 1e9;
  let d = -1e9;
  for (const p of pts) {
    const q = P(p[0], p[1], p[2]);
    a = Math.min(a, q[0]);
    b = Math.max(b, q[0]);
    c = Math.min(c, q[1]);
    d = Math.max(d, q[1]);
  }
  C.ox = cx - (a + b) / 2;
  C.oy = cy - (c + d) / 2;
}

export function rrect(
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  r: number,
  n = 4,
): RingSample[] {
  const clampedR = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));
  const out: RingSample[] = [];
  const corners: Array<[number, number, number]> = [
    [u1 - clampedR, v1 - clampedR, 0],
    [u0 + clampedR, v1 - clampedR, 90],
    [u0 + clampedR, v0 + clampedR, 180],
    [u1 - clampedR, v0 + clampedR, 270],
  ];
  for (const [cu, cv, a0] of corners) {
    for (let k = 0; k <= n; k++) {
      const a = rad(a0 + (90 * k) / n);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      out.push({
        u: cu + clampedR * ca,
        v: cv + clampedR * sa,
        nu: ca,
        nv: sa,
      });
    }
  }
  return out;
}

export function circ(R: number, n = 96): RingSample[] {
  const out: RingSample[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    out.push({ u: R * ca, v: R * sa, nu: ca, nv: sa });
  }
  return out;
}

export function hull(input: Point2[]): Point2[] {
  const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Point2, a: Point2, b: Point2) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Point2[] = [];
  const up: Point2[] = [];
  for (const p of pts) {
    while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0)
      lo.pop();
    lo.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], p) <= 0)
      up.pop();
    up.push(p);
  }
  lo.pop();
  up.pop();
  return lo.concat(up);
}

export const ringAt = (P: ProjectFn, ring: RingSample[], z: number): Point2[] =>
  ring.map((q) => P(q.u, q.v, z));

export const facing = (C: HairlineCamera): FacingFn => {
  const s = Math.sin(C.az);
  const c = Math.cos(C.az);
  return (q: RingSample) => q.nu * s + q.nv * c >= -1e-6;
};

export function run(ring: RingSample[], keep: FacingFn): RingSample[] {
  const n = ring.length;
  let s = -1;
  for (let i = 0; i < n; i++) {
    if (keep(ring[i]) && !keep(ring[(i + n - 1) % n])) {
      s = i;
      break;
    }
  }
  if (s < 0) return keep(ring[0]) ? ring.slice() : [];
  const out: RingSample[] = [];
  for (let k = 0; k < n && keep(ring[(s + k) % n]); k++) {
    out.push(ring[(s + k) % n]);
  }
  return out;
}

export function prism(
  P: ProjectFn,
  front: FacingFn,
  ring: RingSample[],
  inner: RingSample[] | null,
  z0: number,
  z1: number,
): PrismPaths {
  return {
    sil: poly(hull(ringAt(P, ring, z1).concat(ringAt(P, ring, z0)))),
    crease: inner ? open(ringAt(P, run(inner, front), z1)) : '',
  };
}

export const rings = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r: number,
  b: number,
): [RingSample[], RingSample[]] => [
  rrect(x0, y0, x1, y1, r),
  rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.3, r - b)),
];

export function extremes(
  P: ProjectFn,
  ring: RingSample[],
): [RingSample, RingSample, RingSample] {
  const pr = ring.map((q) => P(q.u, q.v, 0));
  let a = 0;
  let b = 0;
  let c = 0;
  pr.forEach((p, k) => {
    if (p[0] < pr[a][0]) a = k;
    if (p[0] > pr[b][0]) b = k;
    if (p[1] > pr[c][1]) c = k;
  });
  return [ring[a], ring[b], ring[c]];
}

export function fillet(pts: Point2[], rs: number[], n = 4): Point2[] {
  const m = pts.length;
  const out: Point2[] = [];
  for (let i = 0; i < m; i++) {
    const a = pts[(i + m - 1) % m];
    const p = pts[i];
    const b = pts[(i + 1) % m];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const t = Math.min(rs[i], la / 2, lb / 2);
    const p1: Point2 = [
      p[0] + ((a[0] - p[0]) / la) * t,
      p[1] + ((a[1] - p[1]) / la) * t,
    ];
    const p2: Point2 = [
      p[0] + ((b[0] - p[0]) / lb) * t,
      p[1] + ((b[1] - p[1]) / lb) * t,
    ];
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      const w = 1 - s;
      out.push([
        w * w * p1[0] + 2 * w * s * p[0] + s * s * p2[0],
        w * w * p1[1] + 2 * w * s * p[1] + s * s * p2[1],
      ]);
    }
  }
  return out;
}

export function ghost(
  P: ProjectFn,
  front: FacingFn,
  ring: RingSample[],
  z0: number,
  depth: number,
): { d: string; y0: number; y1: number } {
  const f = run(ring, front);
  const lowP = ringAt(P, f, z0 - depth);
  return {
    d:
      open(lowP) +
      [f[0], f[f.length - 1]]
        .map((q) => seg(P(q.u, q.v, z0), P(q.u, q.v, z0 - depth)))
        .join(''),
    y0: Math.min(...ringAt(P, f, z0).map((p) => p[1])),
    y1: Math.max(...lowP.map((p) => p[1])) + 2,
  };
}

let reduced = false;
export const setReducedMotion = (on: boolean): void => {
  reduced = on;
};
export const reducedMotion = (): boolean => reduced;

export function spring(x: number, o: SpringOptions = {}): HairlineSpring {
  return {
    x,
    v: 0,
    t: x,
    k: o.k ?? 100,
    c: o.c ?? 18,
    m: o.m ?? 1,
    eps: o.eps ?? 0.01,
  };
}

export function stepS(sp: HairlineSpring, dt: number): boolean {
  if (reduced) {
    sp.x = sp.t;
    sp.v = 0;
    return false;
  }
  const n = Math.max(1, Math.ceil(dt * 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    const a = (-sp.k * (sp.x - sp.t) - sp.c * sp.v) / sp.m;
    sp.v += a * h;
    sp.x += sp.v * h;
  }
  if (Math.abs(sp.x - sp.t) < sp.eps && Math.abs(sp.v) < sp.eps * 10) {
    sp.x = sp.t;
    sp.v = 0;
    return false;
  }
  return true;
}

export function bezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const X = (u: number) => ((ax * u + bx) * u + cx) * u;
  const Y = (u: number) => ((ay * u + by) * u + cy) * u;
  const dX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 8; i++) {
      const e = X(u) - t;
      if (Math.abs(e) < 1e-5) break;
      const d = dX(u);
      if (Math.abs(d) < 1e-6) break;
      u -= e / d;
    }
    if (!(u >= 0 && u <= 1) || Math.abs(X(u) - t) > 1e-4) {
      let lo = 0;
      let hi = 1;
      u = t;
      for (let i = 0; i < 24; i++) {
        if (X(u) < t) lo = u;
        else hi = u;
        u = (lo + hi) / 2;
      }
    }
    return Y(u);
  };
}

export const EASE_LIFT = bezier(0.32, 0.72, 0, 1);

export const tween = (v: number, dur = 700): HairlineTween => ({
  from: v,
  to: v,
  t0: -1e9,
  dur,
});

export const tval = (tw: HairlineTween, now: number): number => {
  const p = clamp((now - tw.t0) / tw.dur, 0, 1);
  return tw.from + (tw.to - tw.from) * (reduced ? 1 : EASE_LIFT(p));
};

export const tset = (
  tw: HairlineTween,
  to: number,
  now: number,
  delay: number,
): void => {
  if (tw.to === to) return;
  tw.from = tval(tw, now);
  tw.to = to;
  tw.t0 = now + delay;
};

export const tdone = (tw: HairlineTween, now: number): boolean =>
  reduced || now >= tw.t0 + tw.dur;

const NS = 'http://www.w3.org/2000/svg';

export function mk<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs?: Record<string, string | number>,
  parent?: Element | null,
): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  if (attrs) {
    for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  }
  if (parent) parent.appendChild(e);
  return e;
}

export function solid(parent: Element): HairlineSolid {
  const g = mk('g', {}, parent);
  return {
    g,
    sil: mk('path', { class: 'sil' }, g),
    cr: mk('path', { class: 'nf lo' }, g),
  };
}

export const put = (el: HairlineSolid, s: PrismPaths): void => {
  el.sil.setAttribute('d', s.sil);
  el.cr.setAttribute('d', s.crease);
};

export const flatDot = (
  parent: Element,
  C: HairlineCamera,
  r: number,
  cls: string,
): SVGEllipseElement =>
  mk(
    'ellipse',
    { rx: r2(r * C.S), ry: r2(r * C.S * C.k), class: cls },
    parent,
  );

export const place = (el: SVGElement, q: Point2): void => {
  el.setAttribute('cx', String(r2(q[0])));
  el.setAttribute('cy', String(r2(q[1])));
};

let fid = 0;

export function fade(
  svg: SVGSVGElement,
  y0: number,
  y1: number,
  a0 = 0.7,
): string {
  const id = 'hl-fd' + ++fid;
  const defs = mk('defs', {}, svg);
  const lg = mk(
    'linearGradient',
    {
      id: id + 'g',
      gradientUnits: 'userSpaceOnUse',
      x1: 0,
      y1: r2(y0),
      x2: 0,
      y2: r2(y1),
    },
    defs,
  );
  mk('stop', { offset: 0, 'stop-color': 'currentColor', 'stop-opacity': a0 }, lg);
  mk('stop', { offset: 1, 'stop-color': 'currentColor', 'stop-opacity': 0 }, lg);
  const m = mk(
    'mask',
    { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 400, height: 320 },
    defs,
  );
  mk('rect', { x: 0, y: 0, width: 400, height: 320, fill: `url(#${id}g)` }, m);
  return `url(#${id})`;
}

export function reflect(
  svg: SVGSVGElement,
  parent: Element,
  P: ProjectFn,
  front: FacingFn,
  ring: RingSample[],
  z0: number,
  depth: number,
): void {
  const r = ghost(P, front, ring, z0, depth);
  const gh = mk('g', { class: 'ghost', mask: fade(svg, r.y0, r.y1) }, parent);
  mk('path', { d: r.d }, gh);
}

interface BoardEntry {
  stage: HTMLElement;
  tick: (dt: number, now: number) => boolean;
  vis: boolean;
  awake: boolean;
}

let boards: BoardEntry[] = [];
const byStage = new Map<HTMLElement, Set<BoardEntry>>();
let raf = 0;
let last = 0;
let io: IntersectionObserver | null = null;
let rm: MediaQueryList | null = null;

function frame(): void {
  const now = performance.now();
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1e3));
  last = now;
  let any = false;
  for (const b of boards.slice()) {
    if (b.vis && b.awake) {
      try {
        b.awake = !!b.tick(dt, now);
      } catch (err) {
        b.awake = false;
        setTimeout(() => {
          throw err;
        });
      }
      any = any || b.awake;
    }
  }
  raf = any ? requestAnimationFrame(frame) : 0;
}

function wake(b: BoardEntry): void {
  b.awake = true;
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
}

const onMotion = (): void => {
  setReducedMotion(!!rm?.matches);
  boards.forEach(wake);
};

function start(): void {
  if (io) return;
  io = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        const set = byStage.get(e.target as HTMLElement);
        if (!set) continue;
        for (const b of set) {
          b.vis = e.isIntersecting;
          if (b.vis) wake(b);
        }
      }
    },
    { rootMargin: '80px' },
  );
  rm = matchMedia('(prefers-reduced-motion: reduce)');
  setReducedMotion(rm.matches);
  rm.addEventListener('change', onMotion);
}

function stop(): void {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  io?.disconnect();
  io = null;
  rm?.removeEventListener('change', onMotion);
  rm = null;
}

export function register(
  stage: HTMLElement,
  tick: (dt: number, now: number) => boolean,
): { wake: () => void; unregister: () => void } {
  start();
  const b: BoardEntry = { stage, tick, vis: false, awake: true };
  boards.push(b);
  const peers = byStage.get(stage);
  if (peers) {
    for (const p of peers) b.vis = p.vis;
    peers.add(b);
    if (b.vis) wake(b);
  } else {
    byStage.set(stage, new Set([b]));
    io?.observe(stage);
  }
  tick(0, performance.now());
  let gone = false;
  return {
    wake: () => {
      if (!gone) wake(b);
    },
    unregister: () => {
      if (gone) return;
      gone = true;
      boards = boards.filter((x) => x !== b);
      const set = byStage.get(stage);
      if (set) {
        set.delete(b);
        if (!set.size) {
          byStage.delete(stage);
          io?.unobserve(stage);
        }
      }
      if (!boards.length) stop();
    },
  };
}

interface TourController {
  hold: () => void;
  release: () => void;
}

const handlers = new WeakMap<HTMLElement, PointerHandlers>();
const touring = new WeakMap<HTMLElement, TourController>();

export function pointer(
  stage: HTMLElement,
  on: PointerHandlers,
): () => void {
  handlers.set(stage, on);
  let tm = 0;
  const pt = (e: PointerEvent): Point2 => {
    const r = stage.getBoundingClientRect();
    return [
      ((e.clientX - r.left) / r.width) * 400,
      ((e.clientY - r.top) / r.height) * 320,
    ];
  };
  const move = (e: PointerEvent) => {
    clearTimeout(tm);
    touring.get(stage)?.hold();
    on.move(pt(e), e);
  };
  const down = (e: PointerEvent) => {
    clearTimeout(tm);
    touring.get(stage)?.hold();
    if (e.pointerType !== 'mouse') stage.releasePointerCapture?.(e.pointerId);
    if (on.down) on.down(pt(e), e);
    else on.move(pt(e), e);
  };
  const leave = (e: PointerEvent) => {
    clearTimeout(tm);
    tm = window.setTimeout(
      () => {
        on.leave(e);
        touring.get(stage)?.release();
      },
      e.pointerType === 'mouse' ? 0 : 1400,
    );
  };
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointerleave', leave);
  return () => {
    clearTimeout(tm);
    if (handlers.get(stage) === on) handlers.delete(stage);
    stage.removeEventListener('pointermove', move);
    stage.removeEventListener('pointerdown', down);
    stage.removeEventListener('pointerleave', leave);
  };
}

export const LAP: TourStop[] = [
  [128, 150],
  [200, 118],
  [272, 150],
  [200, 206],
  null,
];
const TRAVEL = 900;
const DWELL = 1200;
const REST_PAUSE = 1800;
const RESUME = 1200;
const STAGGER = 450;
const GHOST = { pointerType: 'ghost' };
let started = 0;

function entry([x, y]: Point2): Point2 {
  const dx = x - 200;
  const dy = y - 160;
  if (!dx && !dy) return [200, 320];
  const k = Math.min(
    dx ? (dx > 0 ? 200 : -200) / dx : Infinity,
    dy ? (dy > 0 ? 160 : -160) / dy : Infinity,
  );
  return [200 + dx * k, 160 + dy * k];
}

export function tour(
  stage: HTMLElement,
  stops: TourStop[],
  onStop?: (index: number) => void,
): { stop: () => void } {
  let i = 0;
  let wait = RESUME + STAGGER * (started++ % 4);
  let t = -1;
  let at: Point2 | null = null;
  let origin: Point2 = [200, 320];
  let hand = false;
  let keys = stage.contains(stage.ownerDocument.activeElement);
  let gone = false;

  const leave = () => {
    at = null;
    t = -1;
    handlers.get(stage)?.leave(GHOST);
  };

  const tick = (dt: number) => {
    if (hand || keys || !stops.length) return false;
    if (reducedMotion()) {
      if (at) leave();
      return false;
    }
    if (wait > 0) {
      wait -= dt * 1e3;
      return true;
    }
    const stop2 = stops[i];
    if (stop2 === null) {
      if (at) leave();
      onStop?.(i);
      i = (i + 1) % stops.length;
      wait = REST_PAUSE;
      return true;
    }
    const h = handlers.get(stage);
    if (!h) return true;
    if (t < 0) {
      origin = at ?? entry(stop2);
      t = 0;
    }
    t = Math.min(TRAVEL, t + dt * 1e3);
    const k = EASE_LIFT(t / TRAVEL);
    at = [
      origin[0] + (stop2[0] - origin[0]) * k,
      origin[1] + (stop2[1] - origin[1]) * k,
    ];
    h.move(at, GHOST);
    if (t < TRAVEL) return true;
    onStop?.(i);
    i = (i + 1) % stops.length;
    t = -1;
    wait = DWELL;
    return true;
  };

  const take = () => {
    at = null;
    t = -1;
  };

  const give = () => {
    if (hand || keys) return;
    i = 0;
    t = -1;
    wait = RESUME;
    board.wake();
  };

  const me: TourController = {
    hold: () => {
      hand = true;
      take();
    },
    release: () => {
      if (!hand) return;
      hand = false;
      give();
    },
  };

  const focusIn = () => {
    keys = true;
    take();
  };

  const focusOut = (e: FocusEvent) => {
    if (keys && !stage.contains(e.relatedTarget as Node | null)) {
      keys = false;
      give();
    }
  };

  stage.addEventListener('focusin', focusIn);
  stage.addEventListener('focusout', focusOut);
  touring.set(stage, me);
  const board = register(stage, tick);

  return {
    stop: () => {
      if (gone) return;
      gone = true;
      board.unregister();
      stage.removeEventListener('focusin', focusIn);
      stage.removeEventListener('focusout', focusOut);
      if (touring.get(stage) === me) touring.delete(stage);
      if (at) leave();
    },
  };
}

export function disposer(): {
  add: (fn: () => void) => void;
  on: <K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    fn: (ev: HTMLElementEventMap[K]) => void,
    opts?: AddEventListenerOptions,
  ) => void;
  dispose: () => void;
} {
  let fns: Array<() => void> = [];
  return {
    add: (fn) => {
      fns.push(fn);
    },
    on: (target, type, fn, opts) => {
      target.addEventListener(type, fn as EventListener, opts);
      fns.push(() => target.removeEventListener(type, fn as EventListener, opts));
    },
    dispose: () => {
      const run2 = fns;
      fns = [];
      for (let i = run2.length - 1; i >= 0; i--) run2[i]();
    },
  };
}

export const HL = {
  Cam,
  EASE_LIFT,
  LAP,
  bezier,
  circ,
  clamp,
  disposer,
  extremes,
  facing,
  fade,
  fillet,
  fit,
  flatDot,
  ghost,
  hull,
  lerp,
  mk,
  open,
  place,
  pointer,
  poly,
  prism,
  proj,
  put,
  r2,
  rad,
  reducedMotion,
  reflect,
  register,
  ringAt,
  rings,
  rrect,
  run,
  seg,
  setReducedMotion,
  solid,
  spring,
  stepS,
  tdone,
  tour,
  tset,
  tval,
  tween,
  unproj,
};
