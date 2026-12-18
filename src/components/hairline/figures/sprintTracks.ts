import {
  HL,
  type HairlineFigure,
  type HairlineInstance,
  type HairlineMountContext,
  type Point2,
} from '@/lib/hairline/kernel';

const {
  Cam,
  disposer,
  facing,
  fit,
  flatDot,
  mk,
  place,
  pointer,
  prism,
  proj,
  put,
  register,
  rings,
  solid,
  tdone,
  tset,
  tval,
  tween,
  unproj,
} = HL;

const COLS = 3;
const ROWS = 2;
const CELL_X = 38;
const CELL_Y = 44;
const SLAB_W = 30;
const SLAB_D = 36;
const SLAB_H = 7;
const LIFT = 15;
const EXT_X = COLS * CELL_X;
const EXT_Y = ROWS * CELL_Y;

function createCamera() {
  const C = Cam(45, 0.5, 1.6);
  fit(
    C,
    [
      [-8, -8, -5],
      [EXT_X + 8, EXT_Y + 8, -5],
      [EXT_X + 8, -8, -5],
      [-8, EXT_Y + 8, -5],
      [0, 0, SLAB_H + LIFT + 10],
    ],
    200,
    168,
  );
  return C;
}

/**
 * ViewBox coordinates for Tracks 01..06 so TracksGrid hover/focus can steer the
 * figure through the exact static hit-test without duplicating state.
 */
export const SPRINT_TRACK_STOPS: ReadonlyArray<Point2> = (() => {
  const C = createCamera();
  const P = proj(C);
  const stops: Point2[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cx = col * CELL_X + CELL_X / 2;
      const cy = row * CELL_Y + CELL_Y / 2;
      const restZ = 3 + (COLS - 1 - col) * 2.2 + row * 1.8;
      stops.push(P(cx, cy, restZ + SLAB_H));
    }
  }
  return stops;
})();

function mount(
  { stage, svg, read }: HairlineMountContext,
  value: number,
): HairlineInstance {
  const bag = disposer();
  let stag = value;

  const C = createCamera();
  const P = proj(C);
  const front = facing(C);

  const g = mk('g', {}, svg);
  const [pr, pi] = rings(-8, -8, EXT_X + 8, EXT_Y + 8, 9, 2);
  put(solid(g), prism(P, front, pr, pi, -5, 0));

  const orderedCoords: Array<{ col: number; row: number }> = [];
  for (let s = 0; s <= COLS + ROWS - 2; s++) {
    for (let col = 0; col < COLS; col++) {
      const row = s - col;
      if (row >= 0 && row < ROWS) orderedCoords.push({ col, row });
    }
  }

  const slabs = orderedCoords.map(({ col, row }) => {
    const id = row * COLS + col;
    const x0 = col * CELL_X + (CELL_X - SLAB_W) / 2;
    const y0 = row * CELL_Y + (CELL_Y - SLAB_D) / 2;
    const x1 = x0 + SLAB_W;
    const y1 = y0 + SLAB_D;
    const restZ = 3 + (COLS - 1 - col) * 2.2 + row * 1.8;
    const [ring, inner] = rings(x0, y0, x1, y1, 4.5, 1.2);
    const el = solid(g);
    const dots = [0, 1, 2].map((k) =>
      flatDot(el.g, C, 0.9, k === id % 3 ? 'dot m' : 'dot off'),
    );
    return {
      id,
      col,
      row,
      x0,
      y0,
      x1,
      y1,
      cx: (x0 + x1) / 2,
      cy: (y0 + y1) / 2,
      restZ,
      ring,
      inner,
      el,
      dots,
      z: tween(restZ),
      drawn: NaN,
    };
  });

  let active = -1;

  function drawSlab(s: (typeof slabs)[number], z0: number) {
    const isHot = active < 0 ? s.id === 0 : s.id === active;
    s.el.sil.classList.toggle('hi', isHot);
    s.dots.forEach((d, k) => {
      const cls = isHot
        ? k <= s.id % 3
          ? 'dot'
          : 'dot m'
        : k === s.id % 3
          ? 'dot m'
          : 'dot off';
      d.setAttribute('class', cls);
    });
    if (z0 === s.drawn) return;
    s.drawn = z0;
    put(s.el, prism(P, front, s.ring, s.inner, z0, z0 + SLAB_H));
    s.dots.forEach((d, k) =>
      place(d, P(s.cx + (k - 1) * 5.2, s.y1 - 5.5, z0 + SLAB_H)),
    );
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const s of slabs) {
      drawSlab(s, tval(s.z, now));
      if (!tdone(s.z, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  function hitSlab(screenPt: Point2): number {
    let best: (typeof slabs)[number] | null = null;
    let bestDist = Infinity;
    for (const s of slabs) {
      const w = unproj(C, screenPt[0], screenPt[1], s.restZ + SLAB_H);
      if (
        w[0] >= s.x0 - 3 &&
        w[0] <= s.x1 + 3 &&
        w[1] >= s.y0 - 3 &&
        w[1] <= s.y1 + 3
      ) {
        const dist = Math.hypot(w[0] - s.cx, w[1] - s.cy);
        if (dist < bestDist) {
          bestDist = dist;
          best = s;
        }
      }
    }
    return best ? best.id : -1;
  }

  function setActive(nextId: number) {
    if (nextId === active) return;
    const now = performance.now();
    const prev = slabs.find((s) => s.id === active);
    const curr = slabs.find((s) => s.id === nextId);
    const ref = curr || prev;
    active = nextId;

    for (const s of slabs) {
      const dist = ref
        ? Math.abs(s.col - ref.col) + Math.abs(s.row - ref.row)
        : 0;
      const delay = dist * stag;
      const targetZ =
        nextId < 0
          ? s.restZ
          : s.id === nextId
            ? s.restZ + LIFT
            : s.restZ + 2;
      tset(s.z, targetZ, now, delay);
    }

    read.textContent = nextId < 0 ? 'rest' : `track 0${nextId + 1}`;
    B.wake();
  }

  slabs.forEach((s) => drawSlab(s, s.restZ));

  bag.add(
    pointer(stage, {
      move: (p) => setActive(hitSlab(p)),
      leave: () => setActive(-1),
    }),
  );
  bag.add(() => svg.replaceChildren());

  return {
    set: (v: number) => {
      stag = v;
    },
    destroy: bag.dispose,
  };
}

export const sprintTracks: HairlineFigure = {
  name: 'sprint-tracks',
  means: 'Six terraced track slabs lift in staggered order under the pointer.',
  rules: [1, 2, 4, 5, 8, 9],
  range: [0, 45, 90],
  tour: [[154, 152], [218, 134], [250, 186], null],
  mount,
};
