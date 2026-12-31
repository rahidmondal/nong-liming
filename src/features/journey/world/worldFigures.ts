import type { Kit } from './worldKit';
import type { FigureLook } from './worldTypes';

interface Look {
  skin: number;
  hair: number;
  shirt: number;
  legs: number;
  shoes: number;
  extra?: (kit: Kit, look: Look) => void;
  hairStyle?: 'short' | 'bob' | 'bun' | 'grey';
}

const SKIN = 0xefc59c;
const SKIN_WARM = 0xdcab80;
const HAIR = 0x3a2a1e;
const GOLD = 0xe8b84a;
const CREAM = 0xf6f1e7;

function cap(color: number, band: number) {
  return (kit: Kit) => {
    kit.cylinder(0.23, 0.235, 0.1, 10, 0, 1.13, 0, color);
    kit.box(0.26, 0.03, 0.14, 0, 1.09, 0.2, color);
    kit.cylinder(0.236, 0.236, 0.03, 10, 0, 1.09, 0, band);
  };
}

function apron(color: number) {
  return (kit: Kit) => {
    kit.box(0.3, 0.42, 0.03, 0, 0.5, 0.185, color);
    kit.box(0.04, 0.12, 0.03, -0.1, 0.74, 0.17, color);
    kit.box(0.04, 0.12, 0.03, 0.1, 0.74, 0.17, color);
  };
}

const LOOKS: Record<FigureLook, Look> = {
  player: {
    skin: SKIN,
    hair: 0x5a3a24,
    shirt: 0x8e5cc9,
    legs: 0x3d3550,
    shoes: 0xf6f1e7,
    extra: kit => {
      kit.box(0.3, 0.34, 0.15, 0, 0.6, -0.24, 0xe7a93c);
      kit.box(0.24, 0.1, 0.05, 0, 0.53, -0.33, 0xc98a2a);
      kit.box(0.05, 0.36, 0.04, -0.11, 0.62, 0.17, 0xc98a2a);
      kit.box(0.05, 0.36, 0.04, 0.11, 0.62, 0.17, 0xc98a2a);
    },
  },
  liming: {
    skin: SKIN,
    hair: HAIR,
    shirt: 0x2f7d6d,
    legs: 0x22313a,
    shoes: 0x22313a,
    extra: kit => {
      kit.box(0.2, 0.05, 0.06, 0, 0.75, 0.15, CREAM);
      kit.box(0.08, 0.13, 0.03, 0.27, 0.48, 0.12, 0x22313a);
    },
  },
  uniform: {
    skin: SKIN,
    hair: HAIR,
    shirt: 0x2b3f6b,
    legs: 0x1f2d4f,
    shoes: 0x1a1a24,
    hairStyle: 'bun',
    extra: kit => {
      kit.box(0.2, 0.05, 0.06, 0, 0.75, 0.15, CREAM);
      kit.box(0.06, 0.05, 0.02, 0.09, 0.64, 0.19, GOLD);
      cap(0x2b3f6b, GOLD)(kit);
    },
  },
  driver: {
    skin: SKIN_WARM,
    hair: HAIR,
    shirt: 0xd8573f,
    legs: 0x8d7a5b,
    shoes: 0x3a2a1e,
    extra: cap(0xf6f1e7, 0xd8573f),
  },
  student: {
    skin: SKIN,
    hair: 0x1f1712,
    shirt: 0xfbfaf4,
    legs: 0x1f2d55,
    shoes: 0x1a1a24,
    hairStyle: 'bob',
    extra: kit => {
      kit.box(0.04, 0.16, 0.03, 0, 0.66, 0.19, 0x1f2d55);
      kit.box(0.22, 0.28, 0.06, 0.26, 0.44, -0.02, 0x7d5a8c);
    },
  },
  local: {
    skin: SKIN_WARM,
    hair: HAIR,
    shirt: 0xe7a93c,
    legs: 0x5b3a7a,
    shoes: 0x3a2a1e,
    extra: kit => {
      kit.ball(0.04, -0.08, 0.62, 0.19, 0xc8453b);
      kit.ball(0.04, 0.09, 0.5, 0.19, 0xf6f1e7);
    },
  },
  visitor: {
    skin: 0xf3d2b5,
    hair: 0xb98a4e,
    shirt: 0x47a6a0,
    legs: 0xd9c7a5,
    shoes: 0x7d5a8c,
    extra: kit => {
      kit.cylinder(0.34, 0.34, 0.025, 12, 0, 1.12, 0, 0xe9cf8f);
      kit.cylinder(0.17, 0.2, 0.13, 10, 0, 1.19, 0, 0xe9cf8f);
      kit.cylinder(0.2, 0.2, 0.03, 10, 0, 1.15, 0, 0xc8453b);
      kit.box(0.14, 0.09, 0.07, 0.1, 0.56, 0.2, 0x2b2b33);
    },
  },
  vendor: {
    skin: SKIN,
    hair: HAIR,
    shirt: 0xf08aa6,
    legs: 0x3d3550,
    shoes: 0x3a2a1e,
    hairStyle: 'bun',
    extra: apron(0x2f7d6d),
  },
  cook: {
    skin: SKIN_WARM,
    hair: HAIR,
    shirt: 0xfbfaf4,
    legs: 0x2b2b33,
    shoes: 0x2b2b33,
    extra: kit => {
      apron(0xc8453b)(kit);
      kit.cylinder(0.235, 0.235, 0.08, 10, 0, 1.08, 0, 0xc8453b);
    },
  },
  host: {
    skin: SKIN,
    hair: HAIR,
    shirt: CREAM,
    legs: 0x22313a,
    shoes: 0x22313a,
    extra: kit => {
      apron(0xc0392b)(kit);
      kit.box(0.16, 0.1, 0.035, 0, 0.5, 0.2, 0xa93226);
      kit.ball(0.03, 0, 0.62, 0.2, GOLD);
    },
  },
  elder: {
    skin: SKIN_WARM,
    hair: 0xd8d2cc,
    shirt: 0xa9c6e0,
    legs: 0x4a4256,
    shoes: 0x3a2a1e,
    hairStyle: 'grey',
  },
};

function head(kit: Kit, look: Look) {
  kit.cylinder(0.06, 0.07, 0.1, 6, 0, 0.8, 0, look.skin);
  kit.ball(0.22, 0, 0.98, 0, look.skin, 1, 1);
  kit.ball(0.05, -0.215, 0.97, 0, look.skin);
  kit.ball(0.05, 0.215, 0.97, 0, look.skin);
  kit.box(0.045, 0.06, 0.02, -0.075, 0.98, 0.205, 0x2b2118);
  kit.box(0.045, 0.06, 0.02, 0.075, 0.98, 0.205, 0x2b2118);
  kit.box(0.05, 0.03, 0.02, -0.12, 0.92, 0.19, 0xf2a48a);
  kit.box(0.05, 0.03, 0.02, 0.12, 0.92, 0.19, 0xf2a48a);
  const style = look.hairStyle ?? 'short';
  kit.ball(0.235, 0, 1.04, -0.035, look.hair, 0.82, 1);
  kit.box(0.36, 0.08, 0.1, 0, 1.12, 0.14, look.hair);
  if (style === 'bob') {
    kit.box(0.08, 0.26, 0.3, -0.2, 0.93, -0.03, look.hair);
    kit.box(0.08, 0.26, 0.3, 0.2, 0.93, -0.03, look.hair);
    kit.box(0.4, 0.28, 0.12, 0, 0.94, -0.18, look.hair);
  }
  if (style === 'bun') kit.ball(0.1, 0, 1.08, -0.24, look.hair);
}

function torso(kit: Kit, look: Look) {
  kit.cylinder(0.16, 0.2, 0.4, 8, 0, 0.56, 0, look.shirt);
  kit.box(0.1, 0.32, 0.11, -0.25, 0.58, 0, look.shirt, 0, 0, -0.12);
  kit.box(0.1, 0.32, 0.11, 0.25, 0.58, 0, look.shirt, 0, 0, 0.12);
  kit.ball(0.055, -0.28, 0.4, 0, look.skin);
  kit.ball(0.055, 0.28, 0.4, 0, look.skin);
}

export function leg(kit: Kit, look: FigureLook, side: number) {
  const { legs, shoes } = LOOKS[look];
  kit.box(0.13, 0.34, 0.14, side * 0.085, -0.17, 0, legs);
  kit.box(0.14, 0.07, 0.2, side * 0.085, -0.34, 0.03, shoes);
}

export function figure(kit: Kit, look: FigureLook, withLegs: boolean) {
  const style = LOOKS[look];
  if (withLegs) {
    kit.within(0, 0.36, 0, 0, () => {
      leg(kit, look, -1);
      leg(kit, look, 1);
    });
  }
  torso(kit, style);
  head(kit, style);
  style.extra?.(kit, style);
}
