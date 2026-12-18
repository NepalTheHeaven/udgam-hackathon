import {
  HL,
  type HairlineFigure,
  type HairlineInstance,
  type HairlineMountContext,
  type Point2,
} from '@/lib/hairline/kernel';

const {
  Cam,
  clamp,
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
  spring,
  stepS,
  unproj,
} = HL;

const PLINTH = 58;
const CORE_HALF = 16;
const PLATE_W = 36;
const REST_GAP = 3.2;
const MAX_OPEN = 11;

const QUADS = [
  { id: 0, sx: -1, sy: -1, label: 'quad 01' },
  { id: 1, sx: 1, sy: -1, label: 'quad 02' },
  { id: 2, sx: -1, sy: 1, label: 'quad 03' },
  { id: 3, sx: 1, sy: 1, label: 'quad 04' },
] as const;

function mount(
  { stage, svg, read }: HairlineMountContext,
  value: number,
): HairlineInstance {
  const bag = disposer();
  let openReach = value;

  const C = Cam(45, 0.5, 1.62);
  fit(
    C,
    [
      [-PLINTH - MAX_OPEN, -PLINTH - MAX_OPEN, -6],
      [PLINTH + MAX_OPEN, PLINTH + MAX_OPEN, -6],
      [PLINTH + MAX_OPEN, -PLINTH - MAX_OPEN, -6],
      [-PLINTH - MAX_OPEN, PLINTH + MAX_OPEN, -6],
      [0, 0, 32],
    ],
    200,
    166,
  );
  const P = proj(C);
  const front = facing(C);

  const g = mk('g', {}, svg);
  const [pr, pi] = rings(-PLINTH, -PLINTH, PLINTH, PLINTH, 10, 2);
  put(solid(g), prism(P, front, pr, pi, -6, 0));

  const [cr, ci] = rings(
    -CORE_HALF,
    -CORE_HALF,
    CORE_HALF,
    CORE_HALF,
    4.5,
    1.3,
  );
  const coreEl = solid(g);
  put(coreEl, prism(P, front, cr, ci, 0, 12));
  const coreDot = flatDot(coreEl.g, C, 1.6, 'dot');
  place(coreDot, P(0, 0, 12));

  const lids = QUADS.map((q) => {
    const el = solid(g);
    const dot = flatDot(el.g, C, 1.15, 'dot off');
    return {
      ...q,
      el,
      dot,
      gap: spring(REST_GAP, { eps: 0.03 }),
      lift: spring(12, { eps: 0.03 }),
      drawnG: NaN,
      drawnZ: NaN,
    };
  });

  const lockDots = [0, 1, 2, 3].map((k) => {
    const d = flatDot(g, C, 1.1, 'dot off');
    place(d, P(-24 + k * 16, PLINTH - 5, 0));
    return d;
  });

  let active = -1;
  let overWorld: Point2 | null = null;

  function drawLid(l: (typeof lids)[number]) {
    const gVal = l.gap.x;
    const z0 = l.lift.x;
    const isHot = active === l.id;
    l.el.sil.classList.toggle('hi', isHot);
    l.dot.setAttribute('class', isHot ? 'dot' : 'dot off');
    if (gVal === l.drawnG && z0 === l.drawnZ) return;
    l.drawnG = gVal;
    l.drawnZ = z0;

    const x0 = l.sx > 0 ? gVal : -gVal - PLATE_W;
    const x1 = l.sx > 0 ? gVal + PLATE_W : -gVal;
    const y0 = l.sy > 0 ? gVal : -gVal - PLATE_W;
    const y1 = l.sy > 0 ? gVal + PLATE_W : -gVal;
    const [ring, inner] = rings(x0, y0, x1, y1, 5.5, 1.4);
    put(l.el, prism(P, front, ring, inner, z0, z0 + 7));
    place(l.dot, P((x0 + x1) / 2, (y0 + y1) / 2, z0 + 7));
  }

  function updateCoreAndLocks() {
    const coreHot = active < 0 || active === 4;
    coreEl.sil.classList.toggle('hi', coreHot);
    coreDot.setAttribute('class', coreHot ? 'dot' : 'dot m');
    lockDots.forEach((d, k) => {
      d.setAttribute(
        'class',
        active === k ? 'dot' : active === 4 ? 'dot m' : 'dot off',
      );
    });
  }

  const B = register(stage, (dt) => {
    let moving = false;
    for (const l of lids) {
      if (stepS(l.gap, dt)) moving = true;
      if (stepS(l.lift, dt)) moving = true;
      drawLid(l);
    }
    updateCoreAndLocks();
    return moving;
  });
  bag.add(B.unregister);

  function retarget() {
    if (!overWorld) {
      active = -1;
      for (const l of lids) {
        l.gap.t = REST_GAP;
        l.lift.t = 12;
      }
      read.textContent = 'rest';
      B.wake();
      return;
    }

    const [wx, wy] = overWorld;
    const r = Math.hypot(wx, wy);
    if (r > PLINTH + 10) {
      active = -1;
      for (const l of lids) {
        l.gap.t = REST_GAP;
        l.lift.t = 12;
      }
      read.textContent = 'rest';
      B.wake();
      return;
    }

    const prox = clamp(1 - r / (PLINTH + 8), 0.15, 1);
    if (Math.abs(wx) <= 13 && Math.abs(wy) <= 13) {
      active = 4;
      read.textContent = 'core';
    } else {
      const qx = wx >= 0 ? 1 : -1;
      const qy = wy >= 0 ? 1 : -1;
      const found = lids.find((l) => l.sx === qx && l.sy === qy);
      active = found ? found.id : 4;
      read.textContent = found ? found.label : 'core';
    }

    for (const l of lids) {
      const match = l.id === active;
      l.gap.t =
        REST_GAP + (match ? MAX_OPEN : MAX_OPEN * 0.65) * prox * openReach;
      l.lift.t = 12 + (match ? 7 : 3) * prox * openReach;
    }
    B.wake();
  }

  retarget();

  bag.add(
    pointer(stage, {
      move: (p) => {
        overWorld = unproj(C, p[0], p[1], 15);
        retarget();
      },
      leave: () => {
        overWorld = null;
        retarget();
      },
    }),
  );
  bag.add(() => svg.replaceChildren());

  return {
    set: (v: number) => {
      openReach = v;
      if (overWorld) retarget();
    },
    destroy: bag.dispose,
  };
}

export const signalVault: HairlineFigure = {
  name: 'signal-vault',
  means: 'Four vault plates part on springs over an inner prism core.',
  rules: [1, 3, 4, 5, 6, 9],
  range: [0.6, 1, 1.4],
  tour: [[148, 150], [252, 150], [200, 166], null],
  mount,
};
