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

const TIERS = [
  { half: 50, z0: 0, z1: 9, r: 9, b: 1.8 },
  { half: 40, z0: 11, z1: 20, r: 7.5, b: 1.6 },
  { half: 31, z0: 22, z1: 31, r: 6.5, b: 1.4 },
  { half: 22, z0: 33, z1: 42, r: 5, b: 1.2 },
  { half: 14, z0: 44, z1: 55, r: 3.6, b: 1 },
] as const;

const PLINTH_HALF = 62;
const PLINTH_DEPTH = 6;
const MAX_LIFT = 14;

function mount(
  { stage, svg, read }: HairlineMountContext,
  value: number,
): HairlineInstance {
  const bag = disposer();
  let reach = value;

  const C = Cam(45, 0.5, 1.56);
  fit(
    C,
    [
      [-PLINTH_HALF, -PLINTH_HALF, -PLINTH_DEPTH],
      [PLINTH_HALF, PLINTH_HALF, -PLINTH_DEPTH],
      [PLINTH_HALF, -PLINTH_HALF, -PLINTH_DEPTH],
      [-PLINTH_HALF, PLINTH_HALF, -PLINTH_DEPTH],
      [0, 0, TIERS[4].z1 + MAX_LIFT * 1.6],
    ],
    200,
    170,
  );
  const P = proj(C);
  const front = facing(C);

  const g = mk('g', {}, svg);
  const [pr, pi] = rings(
    -PLINTH_HALF,
    -PLINTH_HALF,
    PLINTH_HALF,
    PLINTH_HALF,
    11,
    2.2,
  );
  put(solid(g), prism(P, front, pr, pi, -PLINTH_DEPTH, 0));

  const guide = mk('path', { class: 'nf dash lo' }, g);
  const gpts = [-1, 1]
    .map((s) => P(s * 54, 0, 0))
    .concat([-1, 1].map((s) => P(0, s * 54, 0)));
  guide.setAttribute(
    'd',
    `M${gpts[0][0]} ${gpts[0][1]}L${gpts[1][0]} ${gpts[1][1]}M${gpts[2][0]} ${gpts[2][1]}L${gpts[3][0]} ${gpts[3][1]}`,
  );

  const tiers = TIERS.map((cfg, idx) => {
    const [ring, inner] = rings(
      -cfg.half,
      -cfg.half,
      cfg.half,
      cfg.half,
      cfg.r,
      cfg.b,
    );
    const restZ = cfg.z0 + idx * 0.8;
    const h = cfg.z1 - cfg.z0;
    const el = solid(g);
    const dot = flatDot(el.g, C, 1.35, idx === 4 ? 'dot' : 'dot off');
    return {
      idx,
      half: cfg.half,
      restZ,
      h,
      ring,
      inner,
      el,
      dot,
      sp: spring(restZ, { eps: 0.03 }),
      drawn: NaN,
    };
  });

  let active = -1;

  function drawTier(t: (typeof tiers)[number]) {
    const z0 = t.sp.x;
    const isHot = active < 0 ? t.idx === 4 : t.idx === active;
    t.el.sil.classList.toggle('hi', isHot);
    t.dot.setAttribute(
      'class',
      isHot ? 'dot' : t.idx === 4 ? 'dot m' : 'dot off',
    );
    if (z0 === t.drawn) return;
    t.drawn = z0;
    put(t.el, prism(P, front, t.ring, t.inner, z0, z0 + t.h));
    place(t.dot, P(0, 0, z0 + t.h));
  }

  const B = register(stage, (dt) => {
    let moving = false;
    for (const t of tiers) {
      if (stepS(t.sp, dt)) moving = true;
      drawTier(t);
    }
    return moving;
  });
  bag.add(B.unregister);

  function pickTier(screenPt: Point2): number {
    for (let i = tiers.length - 1; i >= 0; i--) {
      const t = tiers[i];
      const w = unproj(C, screenPt[0], screenPt[1], t.restZ + t.h);
      const pad = i === 0 ? 12 : 4;
      if (Math.abs(w[0]) <= t.half + pad && Math.abs(w[1]) <= t.half + pad) {
        return i;
      }
    }
    return -1;
  }

  function retarget(screenPt: Point2 | null) {
    const picked = screenPt ? pickTier(screenPt) : -1;
    active = picked;
    for (const t of tiers) {
      if (picked < 0) {
        t.sp.t = t.restZ;
      } else {
        const dist = Math.abs(t.idx - picked);
        const boost =
          dist === 0 ? MAX_LIFT : clamp(MAX_LIFT - dist * 3.2, 1.5, MAX_LIFT);
        t.sp.t = t.restZ + boost * reach + t.idx * 1.4 * reach;
      }
    }
    read.textContent = picked < 0 ? 'rest' : `tier 0${picked + 1}`;
    B.wake();
  }

  retarget(null);

  bag.add(
    pointer(stage, {
      move: (p) => retarget(p),
      leave: () => retarget(null),
    }),
  );
  bag.add(() => svg.replaceChildren());

  return {
    set: (v: number) => {
      reach = v;
      if (active >= 0) {
        for (const t of tiers) {
          const dist = Math.abs(t.idx - active);
          const boost =
            dist === 0
              ? MAX_LIFT
              : clamp(MAX_LIFT - dist * 3.2, 1.5, MAX_LIFT);
          t.sp.t = t.restZ + boost * reach + t.idx * 1.4 * reach;
        }
        B.wake();
      }
    },
    destroy: bag.dispose,
  };
}

export const udgamMonument: HairlineFigure = {
  name: 'udgam-monument',
  means: 'Five stepped architectural tiers rise on springs under the pointer.',
  rules: [1, 3, 4, 5, 9],
  range: [0.5, 1, 1.5],
  tour: [[200, 218], [200, 174], [200, 122], null],
  mount,
};
