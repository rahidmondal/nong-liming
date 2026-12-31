import { buildCityProp } from './worldCityProps';
import type { Kit } from './worldKit';
import { GATE_HALF, STREET, templeCourt } from './worldLogic';
import type { Palette, Prop, WorldLayout } from './worldTypes';

export const COLORS = {
  ground: 0xe8cfa6,
  verge: 0xa9b86e,
  road: 0x9d8796,
  paving: 0xc49a7f,
  walk: 0xf0e2cb,
  curb: 0xcdb39a,
  line: 0xfbedc2,
  cream: 0xfbf1e0,
  white: 0xfffaf0,
  brick: 0xb8644a,
  brickDark: 0x8f4a3a,
  terracotta: 0xa63d2a,
  gold: 0xeab84a,
  plum: 0x5b3a7a,
  plumDark: 0x49305e,
  jade: 0x2f7d6d,
  red: 0xc8453b,
  glass: 0xbfdde6,
  wood: 0xa8673c,
  woodDark: 0x6b3f2a,
  leaf: 0x6f9a4f,
  leafLight: 0x8cb25d,
  leafDark: 0x557f42,
  trunk: 0x8a5a3c,
  stone: 0xefe2cc,
  shade: 0x5e4a63,
  steel: 0xc2c4cc,
  tyre: 0x2b2b33,
};

export interface Ambient {
  lanterns: { x: number; y: number; z: number }[];
  wires: { from: [number, number, number]; to: [number, number, number]; bulbs: boolean }[];
  steam: { x: number; y: number; z: number }[];
  birds: { x: number; z: number }[];
  water: { minX: number; maxX: number; minZ: number; maxZ: number }[];
  sea: { minX: number; maxX: number; minZ: number; maxZ: number; shore: number }[];
  restaurant: number | null;
}

export interface Builder {
  kit: Kit;
  glow: Kit;
  palette: Palette;
  ambient: Ambient;
}

function ground(kit: Kit, layout: WorldLayout) {
  const { minX, maxX } = layout.bounds;
  const { palette } = layout;
  const market = layout.zones.find(zone => zone.place === 'market');
  kit.box(150, 0.2, 90, 0, -0.1, -18, palette.ground);
  kit.box(150, 0.02, 4, 0, 0.005, 5.6, palette.verge);
  kit.box(maxX - minX + 30, 0.02, STREET.road * 2, 0, 0.01, 0, palette.road);
  if (market) kit.box(market.to - market.from + 2, 0.022, STREET.road * 2, (market.from + market.to) / 2 + 1, 0.012, 0, COLORS.paving);
  for (let x = minX - 14; x < maxX + 14; x += 3) {
    if (market && x > market.from - 1 && x < market.to + 2) continue;
    kit.box(1.3, 0.02, 0.12, x, 0.022, 0, palette.line);
  }
  for (const side of [-1, 1]) {
    const z = side * (STREET.road + 0.8);
    kit.box(maxX - minX + 30, 0.12, 1.6, 0, 0.06, z, palette.walk);
    kit.box(maxX - minX + 30, 0.14, 0.12, 0, 0.07, side * (STREET.road + 0.06), COLORS.curb);
    for (let x = minX - 14; x < maxX + 14; x += 1.6) kit.box(0.04, 0.125, 1.5, x, 0.062, z, 0xe3d1b6);
  }
}

export function windowPane(kit: Kit, x: number, y: number, z: number, w: number, h: number, trim: number) {
  kit.box(w + 0.12, h + 0.12, 0.06, x, y, z, trim);
  kit.box(w, h, 0.08, x, y, z, COLORS.glass);
  kit.box(0.04, h, 0.09, x, y, z, trim);
}

export function stripes(kit: Kit, width: number, depth: number, y: number, z: number, tilt: number, color: number, count: number) {
  const step = width / count;
  for (let i = 0; i < count; i++) {
    kit.box(step + 0.005, 0.05, depth, -width / 2 + step * (i + 0.5), y, z, i % 2 === 0 ? color : COLORS.cream, 0, tilt);
  }
  for (let i = 0; i < count * 2; i++) {
    kit.box(step / 2 - 0.02, 0.14, 0.03, -width / 2 + (step / 2) * (i + 0.5), y - Math.sin(tilt) * depth * 0.5 - 0.08, z + Math.cos(tilt) * depth * 0.5, i % 2 === 0 ? color : COLORS.cream);
  }
}

function shophouse({ kit, glow, palette }: Builder, prop: Extract<Prop, { kind: 'shophouse' }>) {
  const height = 0.4 + prop.floors * 1.55;
  glow.within(prop.x, 0, STREET.front, 0, () => {
    if (palette.night) glow.box(prop.width - 0.5, 1.35, 0.1, 0, 0.75, 0.0, 0xf2b064);
    if (prop.board !== undefined) {
      glow.box(0.62, 1.9, 0.08, prop.width / 2 - 0.55, 2.7 + (prop.floors - 2) * 0.8, 0.62, palette.night ? 0xffd36b : COLORS.gold);
      glow.box(0.48, 1.76, 0.09, prop.width / 2 - 0.55, 2.7 + (prop.floors - 2) * 0.8, 0.62, prop.board);
    }
  });
  kit.within(prop.x, 0, STREET.front, 0, () => {
    kit.box(prop.width, height, 5, 0, height / 2, -2.5, prop.wall);
    kit.box(prop.width + 0.1, 0.35, 0.3, 0, height + 0.1, -0.1, prop.trim);
    if (!palette.night) kit.box(prop.width - 0.5, 1.35, 0.1, 0, 0.75, 0.0, COLORS.shade);
    if (prop.board !== undefined) kit.box(0.06, 0.06, 0.6, prop.width / 2 - 0.55, 3.7 + (prop.floors - 2) * 0.8, 0.32, COLORS.woodDark);
    kit.box(prop.width - 0.5, 0.5, 0.12, 0, 1.2, 0.02, 0xd9cfc4);
    kit.box(prop.width - 0.2, 0.08, 0.14, 0, 1.47, 0.03, prop.trim);
    kit.within(0, 0, 0.55, 0, () => {
      stripes(kit, prop.width - 0.2, 1.1, 1.85, 0, 0.32, prop.awning, 6);
    });
    for (let floor = 1; floor < prop.floors; floor++) {
      const y = 0.4 + floor * 1.55 + 0.45;
      windowPane(kit, -prop.width / 4, y, 0.02, 0.8, 0.9, prop.trim);
      windowPane(kit, prop.width / 4, y, 0.02, 0.8, 0.9, prop.trim);
      kit.box(prop.width - 0.3, 0.08, 0.5, 0, y - 0.62, 0.25, prop.trim);
      for (let i = 0; i < 9; i++) kit.box(0.04, 0.4, 0.04, -prop.width / 2 + 0.25 + i * ((prop.width - 0.5) / 8), y - 0.4, 0.48, prop.trim);
      kit.box(prop.width - 0.3, 0.05, 0.05, 0, y - 0.2, 0.48, prop.trim);
      kit.ball(0.22, prop.width / 2 - 0.45, y - 0.42, 0.32, COLORS.leaf);
      kit.ball(0.08, prop.width / 2 - 0.35, y - 0.3, 0.45, 0xf4b6c8);
      kit.box(0.55, 0.35, 0.3, -prop.width / 2 + 0.5, y + 0.6, 0.15, 0xe9e6e0);
    }
  });
}

function gableTrim(kit: Kit, width: number, height: number, y: number, z: number) {
  const slope = Math.atan2(height, width / 2);
  const length = Math.hypot(width / 2, height) + 0.1;
  for (const side of [-1, 1]) {
    kit.box(length, 0.09, 0.08, (side * width) / 4, y + height / 2, z, COLORS.gold, 0, 0, -side * slope);
    kit.cone(0.06, 0.32, 4, side * (width / 2 + 0.05), y + 0.12, z, COLORS.gold, 0, -side * 0.9);
  }
}

export function lannaRoof(kit: Kit, depth: number, width: number, y: number) {
  const low = width * 0.36;
  kit.prism(depth, width, low, 0, y, 0, COLORS.terracotta);
  kit.prism(0.04, width * 0.6, low * 0.6, 0, y + 0.08, depth / 2 + 0.01, COLORS.gold);
  gableTrim(kit, width, low, y, depth / 2 + 0.04);
  const upWidth = width * 0.62;
  const up = upWidth * 0.62;
  const upY = y + low * 0.55;
  kit.prism(depth * 0.86, upWidth, up, 0, upY, -depth * 0.04, 0x9a3526);
  kit.prism(0.04, upWidth * 0.62, up * 0.6, 0, upY + 0.06, depth * 0.39 + 0.01, COLORS.gold);
  gableTrim(kit, upWidth, up, upY, depth * 0.39 + 0.04);
  kit.box(0.08, 0.08, depth * 0.86, 0, upY + up, -depth * 0.04, COLORS.gold);
  kit.cone(0.06, 0.5, 4, 0, upY + up + 0.18, depth * 0.39 + 0.05, COLORS.gold, 0.5, 0);
}

function terminal(kit: Kit, prop: Extract<Prop, { kind: 'terminal' }>) {
  const width = prop.to - prop.from;
  const mid = (prop.from + prop.to) / 2;
  const face = STREET.front - 0.5;
  kit.within(mid, 0, face, 0, () => {
    kit.box(width, 3.1, 6.5, 0, 1.55, -3.25, COLORS.cream);
    kit.box(width + 0.1, 0.4, 0.2, 0, 0.2, 0.02, 0x8c7b8f);
    kit.box(width - 0.4, 2.0, 0.1, 0, 1.4, 0.02, COLORS.glass);
    for (let x = -width / 2 + 0.2; x <= width / 2 - 0.2; x += 1.2) kit.box(0.08, 2.0, 0.14, x, 1.4, 0.04, COLORS.white);
    kit.box(width - 0.4, 0.08, 0.14, 0, 0.95, 0.04, COLORS.white);
    kit.box(width, 0.2, 0.24, 0, 2.5, 0.05, COLORS.plum);
    kit.box(width, 0.05, 0.26, 0, 2.38, 0.05, COLORS.gold);
    kit.box(width + 0.2, 0.1, 1.3, 0, 2.72, 0.6, COLORS.white);
    kit.box(width + 0.2, 0.05, 0.08, 0, 2.66, 1.24, COLORS.plum);
    kit.box(width + 0.3, 0.2, 6.8, 0, 3.15, -3.25, COLORS.gold);
    kit.prism(width + 0.3, 6.8, 1.25, 0, 3.2, -3.25, COLORS.terracotta, Math.PI / 2);
    kit.box(width + 0.2, 0.08, 0.08, 0, 4.45, -3.25, COLORS.gold);
    for (const x of [-width / 2 + 2.4, width / 2 - 2.4]) {
      kit.within(x, 0, -0.9, 0, () => {
        kit.box(2.2, 0.9, 1.8, 0, 3.4, 0, COLORS.cream);
        lannaRoof(kit, 1.9, 2.6, 3.85);
      });
    }
  });
  const door = -25;
  kit.within(door, 0, face, 0, () => {
    kit.box(2.6, 1.9, 0.12, 0, 0.95, 0.08, 0x9fc6d3);
    kit.box(0.06, 1.9, 0.16, 0, 0.95, 0.1, COLORS.white);
    kit.box(3.4, 1.2, 1.6, 0, 3.5, -0.7, COLORS.cream);
    kit.box(3.5, 0.1, 1.7, 0, 4.1, -0.7, COLORS.gold);
    kit.within(0, 0, -0.7, 0, () => {
      lannaRoof(kit, 1.8, 3.9, 4.15);
    });
  });
  kit.within(prop.from + 3.6, 0, -10.5, 0.5, () => {
    kit.box(0.25, 2.8, 2.4, 0, 4.4, 0, COLORS.plum, 0, 0, 0);
    kit.box(0.27, 0.35, 2.0, 0, 4.9, 0.05, COLORS.gold);
    kit.box(0.6, 0.7, 4.5, 0, 3.3, 1.6, COLORS.white);
  });
}

function oldWall(kit: Kit, prop: Extract<Prop, { kind: 'old-wall' }>, ambient: Ambient) {
  const depth = STREET.wallBack - (STREET.moatFront - 2.6);
  const wallZ = (STREET.wallBack + STREET.moatFront - 2.6) / 2;
  const moatBack = STREET.moatFront - 2.6;
  ambient.water.push({ minX: prop.from, maxX: prop.to, minZ: moatBack, maxZ: STREET.moatFront - 0.2 });
  for (const [from, to] of [
    [prop.from, prop.gate - GATE_HALF],
    [prop.gate + GATE_HALF, prop.to],
  ]) {
    const width = to - from;
    const mid = (from + to) / 2;
    kit.box(width, 2.3, Math.abs(depth), mid, 1.15, wallZ, COLORS.brick);
    kit.box(width + 0.04, 0.45, Math.abs(depth) + 0.04, mid, 0.22, wallZ, COLORS.brickDark);
    for (let x = from + 0.3; x < to - 0.2; x += 0.85) kit.box(0.48, 0.4, Math.abs(depth) + 0.02, x + 0.12, 2.5, wallZ, COLORS.brick);
    for (let x = from + 0.5; x < to; x += 1.7) {
      kit.box(0.5, 0.16, 0.02, x, 0.9 + ((x * 7) % 3) * 0.35, wallZ - depth / 2 + 0.01, 0xc77a5e);
    }
    kit.box(width, 0.2, 0.25, mid, 0.1, STREET.moatFront - 0.12, COLORS.brickDark);
    kit.box(width, 0.2, 0.2, mid, 0.1, moatBack + 0.1, COLORS.brickDark);
  }
  kit.box(GATE_HALF * 2 + 0.2, 0.12, 2.8, prop.gate, 0.06, STREET.moatFront - 1.3, 0xd8c3a5);
  for (const side of [-1, 1]) {
    kit.box(0.14, 0.35, 2.8, prop.gate + side * (GATE_HALF + 0.03), 0.25, STREET.moatFront - 1.3, COLORS.brick);
    kit.box(1.2, 3.1, Math.abs(depth) + 0.5, prop.gate + side * (GATE_HALF + 0.6), 1.55, wallZ, COLORS.brick);
    kit.box(1.3, 0.18, Math.abs(depth) + 0.6, prop.gate + side * (GATE_HALF + 0.6), 3.15, wallZ, COLORS.brickDark);
    kit.cone(0.12, 0.5, 5, prop.gate + side * (GATE_HALF + 0.6), 3.5, wallZ, COLORS.gold);
  }
  kit.box(GATE_HALF * 2 + 0.6, 0.22, 0.3, prop.gate, 3.05, wallZ - depth / 2 + 0.25, COLORS.woodDark);
  kit.within(prop.gate, 0, wallZ, 0, () => {
    lannaRoof(kit, 1.6, 4.6, 4.1);
  });
}

export function chedi(kit: Kit, x: number, z: number) {
  kit.box(3, 0.3, 3, x, 0.15, z, COLORS.white);
  kit.box(2.5, 0.45, 2.5, x, 0.52, z, COLORS.gold);
  kit.box(2.1, 0.4, 2.1, x, 0.95, z, 0xd9a23e);
  kit.box(1.75, 0.35, 1.75, x, 1.32, z, COLORS.gold);
  kit.cylinder(0.85, 0.95, 0.3, 8, x, 1.65, z, 0xd9a23e);
  kit.cylinder(0.5, 0.85, 1.25, 8, x, 2.42, z, COLORS.gold);
  kit.cylinder(0.42, 0.42, 0.2, 8, x, 3.15, z, 0xd9a23e);
  kit.cylinder(0.32, 0.36, 0.18, 8, x, 3.33, z, COLORS.gold);
  kit.cone(0.3, 1.9, 8, x, 4.37, z, COLORS.gold);
  kit.ball(0.09, x, 5.36, z, 0xfff1c9);
  for (const [dx, dz] of [
    [-1.25, -1.25],
    [1.25, -1.25],
    [-1.25, 1.25],
    [1.25, 1.25],
  ]) {
    kit.cylinder(0.12, 0.2, 0.5, 6, x + dx, 1.15, z + dz, COLORS.gold);
    kit.cone(0.1, 0.5, 6, x + dx, 1.62, z + dz, COLORS.gold);
  }
}

function viharn(kit: Kit, x: number, z: number) {
  kit.box(3.3, 0.35, 4.6, x, 0.17, z, COLORS.white);
  kit.box(2.7, 1.4, 4, x, 1.05, z, COLORS.white);
  kit.box(2.72, 0.16, 4.02, x, 1.68, z, COLORS.gold);
  kit.box(0.8, 1.05, 0.06, x, 0.88, z + 2.02, 0x8e3322);
  kit.box(0.9, 0.08, 0.08, x, 1.45, z + 2.04, COLORS.gold);
  for (const side of [-1, 1]) kit.box(0.12, 1.4, 0.12, x + side * 1.2, 1.05, z + 2.05, COLORS.gold);
  kit.box(1.2, 0.16, 0.8, x, 0.08, z + 2.6, COLORS.white);
  kit.within(x, 0, z, 0, () => {
    kit.prism(4.6, 3.6, 1.5, 0, 1.75, 0.1, COLORS.terracotta);
    kit.prism(4.64, 2.9, 1.18, 0, 1.87, 0.1, 0x8e3322);
    kit.prism(3.4, 2.7, 1.5, 0, 2.55, 0.1, COLORS.terracotta);
    kit.prism(0.06, 2.3, 1.2, 0, 2.63, 1.81, COLORS.gold);
    kit.prism(0.07, 1.7, 0.9, 0, 2.7, 1.83, 0xd9a23e);
    kit.box(0.08, 0.08, 3.4, 0, 4.06, 0.1, COLORS.gold);
    for (const end of [-1, 1]) kit.cone(0.07, 0.55, 5, 0, 4.25, 0.1 + end * 1.75, COLORS.gold, end * 0.6, 0);
  });
}

function temple(kit: Kit, prop: Extract<Prop, { kind: 'temple' }>) {
  const court = templeCourt(prop.x);
  const depth = STREET.wallBack - court.back;
  kit.box(court.maxX - court.minX, 0.06, depth, prop.x, 0.03, (STREET.wallBack + court.back) / 2, COLORS.stone);
  kit.box(1.8, 0.065, depth, prop.x, 0.035, (STREET.wallBack + court.back) / 2, 0xe3cfae);
  for (const side of [-1, 1]) {
    const x = side === -1 ? court.minX - 0.3 : court.maxX + 0.3;
    kit.box(0.5, 0.9, depth + 0.6, x, 0.45, (STREET.wallBack + court.back) / 2 - 0.3, COLORS.white);
    kit.box(0.6, 0.1, depth + 0.6, x, 0.95, (STREET.wallBack + court.back) / 2 - 0.3, COLORS.red);
  }
  kit.box(court.maxX - court.minX + 1.2, 0.9, 0.5, prop.x, 0.45, court.back - 0.3, COLORS.white);
  kit.box(court.maxX - court.minX + 1.2, 0.1, 0.6, prop.x, 0.95, court.back - 0.3, COLORS.red);
  chedi(kit, court.chedi.x, court.chedi.z);
  viharn(kit, court.hall.x, court.hall.z);
}

export function stall(kit: Kit, prop: Extract<Prop, { kind: 'stall' }>) {
  const w = prop.width;
  kit.within(prop.x, 0, prop.z, prop.facing, () => {
    kit.box(w - 0.2, 0.95, 0.9, 0, 0.47, 0.2, COLORS.wood);
    kit.box(w - 0.1, 0.07, 1.0, 0, 0.98, 0.2, 0xe9dcc8);
    kit.box(w - 0.3, 0.5, 0.03, 0, 0.55, 0.66, COLORS.cream);
    for (const sx of [-1, 1])
      for (const sz of [-0.6, 0.7]) kit.box(0.07, 2.3, 0.07, sx * (w / 2 - 0.08), 1.15, sz, COLORS.plumDark);
    kit.within(0, 0, 0.1, 0, () => {
      stripes(kit, w + 0.1, 1.8, 2.35, 0, 0.18, prop.awning, 6);
    });
    switch (prop.goods) {
      case 'drinks':
        kit.cylinder(0.22, 0.22, 0.5, 8, -0.8, 1.26, 0.15, 0xf0a04b);
        kit.cylinder(0.22, 0.22, 0.5, 8, -0.3, 1.26, 0.15, 0x9cc96b);
        kit.cylinder(0.23, 0.23, 0.06, 8, -0.8, 1.53, 0.15, COLORS.steel);
        kit.cylinder(0.23, 0.23, 0.06, 8, -0.3, 1.53, 0.15, COLORS.steel);
        for (let i = 0; i < 5; i++) kit.cylinder(0.06, 0.06, 0.22, 6, 0.3 + i * 0.18, 1.12, 0.4, [0x6b3f2a, 0xe7a93c, 0xc8453b][i % 3]);
        break;
      case 'noodles':
        kit.cylinder(0.32, 0.3, 0.42, 10, 0.7, 1.21, 0.05, COLORS.steel);
        kit.cylinder(0.33, 0.33, 0.04, 10, 0.7, 1.43, 0.05, 0x9a9ca4);
        for (let i = 0; i < 4; i++) kit.cylinder(0.13, 0.08, 0.1, 8, -1.1 + i * 0.32, 1.06, 0.45, COLORS.white);
        kit.box(1.4, 0.04, 0.04, 0, 1.95, 0.6, COLORS.woodDark);
        break;
      case 'bags':
        for (let i = 0; i < 5; i++) {
          const x = -1.3 + i * 0.62;
          kit.box(0.42, 0.45, 0.14, x, 1.6, 0.62, i % 2 ? 0xc99a5b : 0xb07a43);
          kit.box(0.42, 0.06, 0.15, x, 1.62, 0.62, [0xc8453b, 0x2f7d6d, 0x7d5a8c][i % 3]);
        }
        kit.box(w - 0.3, 0.04, 0.04, 0, 1.88, 0.62, COLORS.woodDark);
        for (let i = 0; i < 3; i++) kit.box(0.5, 0.3, 0.4, -0.8 + i * 0.8, 1.16, 0.2, [0xe7a93c, 0xc99a5b, 0xf08aa6][i]);
        break;
      case 'fruit':
        for (let i = 0; i < 4; i++) {
          const x = -1.05 + i * 0.7;
          const color = [0xf2c14e, 0xe85d8a, 0x8cc152, 0xf08a4b][i];
          kit.cylinder(0.3, 0.24, 0.14, 8, x, 1.08, 0.25, 0xc99a5b);
          kit.ball(0.11, x - 0.1, 1.2, 0.2, color);
          kit.ball(0.11, x + 0.1, 1.2, 0.3, color);
          kit.ball(0.11, x, 1.32, 0.24, color);
        }
        break;
      case 'shirts':
        for (let i = 0; i < 5; i++) {
          const x = -1.2 + i * 0.6;
          kit.box(0.44, 0.5, 0.04, x, 1.6, 0.62, i % 2 ? 0xb8282b : 0xd23a30);
          kit.box(0.6, 0.14, 0.04, x, 1.78, 0.62, i % 2 ? 0xb8282b : 0xd23a30);
          kit.ball(0.07, x, 1.6, 0.66, COLORS.gold);
        }
        kit.box(w - 0.3, 0.04, 0.04, 0, 1.9, 0.62, COLORS.woodDark);
        for (let i = 0; i < 3; i++) kit.box(0.5, 0.12, 0.4, -0.8 + i * 0.8, 1.07, 0.2, i === 1 ? COLORS.gold : 0xc8453b);
        break;
      case 'mats':
        for (let i = 0; i < 6; i++) kit.cylinder(0.1, 0.1, 0.9, 8, -1.2 + i * 0.45, 1.12, 0.2, [0x2f9fb5, 0xf2c14e, 0xe85d8a][i % 3], Math.PI / 2);
        for (let i = 0; i < 4; i++) kit.box(0.5, 0.5, 0.03, -0.9 + i * 0.6, 1.62, 0.62, [0x2f9fb5, 0xf2c14e, 0xe85d8a, 0x8cc152][i]);
        kit.box(w - 0.3, 0.04, 0.04, 0, 1.9, 0.62, COLORS.woodDark);
        break;
      case 'grill':
        kit.box(1.4, 0.18, 0.5, 0.4, 1.1, 0.2, 0x3a3440);
        kit.box(1.3, 0.04, 0.42, 0.4, 1.2, 0.2, 0xf28c3a);
        for (let i = 0; i < 6; i++) kit.box(0.05, 0.05, 0.5, -0.1 + i * 0.2, 1.26, 0.2, 0x8a4a2a);
        kit.cylinder(0.2, 0.18, 0.3, 8, -1.0, 1.16, 0.2, COLORS.steel);
        break;
    }
  });
}

function marketHall(kit: Kit, prop: Extract<Prop, { kind: 'market-hall' }>) {
  const width = prop.to - prop.from;
  const mid = (prop.from + prop.to) / 2;
  const front = STREET.front - 1.8;
  kit.box(width, 3.2, 6.8, mid, 1.6, front - 3.4, 0xf3e6d6);
  kit.box(width - 0.4, 2.6, 0.1, mid, 1.3, front + 0.02, COLORS.shade);
  for (let x = prop.from; x <= prop.to + 0.01; x += width / 5) kit.box(0.24, 3.3, 0.24, x, 1.65, front + 0.1, COLORS.cream);
  kit.within(mid, 0, front - 2.6, 0, () => {
    kit.prism(width + 0.6, 6.4, 1.7, 0, 3.2, 0, 0x8e3b33, Math.PI / 2);
    kit.prism(width * 0.5, 3.6, 1.0, 0, 4.4, 0, 0x7a2f29, Math.PI / 2);
    kit.box(width * 0.5, 0.08, 0.08, 0, 5.38, 0, COLORS.gold);
  });
  kit.box(width + 0.6, 0.12, 0.4, mid, 3.22, front + 0.55, COLORS.gold);
}

function marketArch(kit: Kit, prop: Extract<Prop, { kind: 'market-arch' }>) {
  const z = STREET.front + 0.35;
  for (const side of [-1, 1]) {
    const x = prop.x + side * 1.7;
    kit.box(0.28, 4.4, 0.28, x, 2.2, z, COLORS.red);
    kit.box(0.42, 0.3, 0.42, x, 0.15, z, COLORS.gold);
    kit.box(0.4, 0.12, 0.4, x, 4.3, z, COLORS.gold);
  }
  kit.box(4.0, 0.26, 0.3, prop.x, 4.45, z, COLORS.red);
  kit.box(4.04, 0.06, 0.32, prop.x, 4.3, z, COLORS.gold);
  kit.within(prop.x, 0, z, 0, () => {
    lannaRoof(kit, 0.7, 4.4, 4.58);
  });
  for (const dx of [-1, 1]) kit.box(0.03, 0.34, 0.03, prop.x + dx, 4.15, z, COLORS.woodDark);
}

function songthaew(kit: Kit, prop: Extract<Prop, { kind: 'songthaew' }>) {
  const body = prop.color ?? COLORS.red;
  const dark = prop.color === undefined ? 0x8e3322 : 0x1d4f7d;
  kit.within(prop.x, 0, prop.z, prop.facing, () => {
    kit.box(4.1, 0.35, 1.6, 0, 0.5, 0, 0x3a3440);
    kit.box(1.2, 0.9, 1.6, 1.4, 1.05, 0, body);
    kit.box(0.5, 0.5, 1.5, 2.05, 0.82, 0, body);
    kit.box(0.06, 0.45, 1.3, 1.99, 1.25, 0, 0x7fb2c4, 0, 0, -0.3);
    kit.box(0.8, 0.4, 0.04, 1.45, 1.25, 0.81, 0x7fb2c4);
    kit.box(0.8, 0.4, 0.04, 1.45, 1.25, -0.81, 0x7fb2c4);
    kit.box(2.8, 0.2, 1.7, -0.6, 0.78, 0, body);
    kit.box(2.8, 0.08, 1.8, -0.6, 2.0, 0, body);
    kit.box(2.85, 0.06, 1.82, -0.6, 2.06, 0, COLORS.cream);
    for (const side of [-1, 1]) {
      kit.box(2.8, 0.4, 0.06, -0.6, 1.07, side * 0.84, body);
      kit.box(2.8, 0.06, 0.07, -0.6, 1.3, side * 0.85, COLORS.gold);
      for (const x of [-1.95, -0.6, 0.75]) kit.box(0.08, 1.15, 0.08, x, 1.45, side * 0.84, body);
      kit.box(2.4, 0.08, 0.35, -0.6, 0.95, side * 0.55, dark);
    }
    kit.box(2.4, 0.3, 1.2, -0.6, 2.25, 0, dark);
    kit.box(0.05, 0.12, 0.25, 2.31, 0.85, 0.55, 0xfff4c9);
    kit.box(0.05, 0.12, 0.25, 2.31, 0.85, -0.55, 0xfff4c9);
    for (const x of [1.35, -1.4])
      for (const side of [-1, 1]) kit.cylinder(0.36, 0.36, 0.26, 10, x, 0.36, side * 0.78, COLORS.tyre, Math.PI / 2);
  });
}

function tukTuk(kit: Kit, prop: Extract<Prop, { kind: 'tuk-tuk' }>) {
  kit.within(prop.x, 0, prop.z, prop.facing, () => {
    kit.box(1.4, 0.5, 1.2, -0.3, 0.6, 0, COLORS.jade);
    kit.box(0.7, 0.6, 0.6, 0.75, 0.62, 0, COLORS.jade);
    kit.box(0.5, 0.35, 1.0, -0.4, 0.98, 0, 0x8e3322);
    kit.box(2.1, 0.08, 1.3, 0.05, 1.82, 0, COLORS.jade);
    kit.box(2.12, 0.1, 1.32, 0.05, 1.74, 0, COLORS.gold);
    for (const [x, z] of [
      [1.0, 0.6],
      [1.0, -0.6],
      [-1.0, 0.6],
      [-1.0, -0.6],
    ])
      kit.box(0.05, 1.0, 0.05, x, 1.3, z, COLORS.steel);
    kit.cylinder(0.25, 0.25, 0.18, 8, 0.95, 0.25, 0, COLORS.tyre, Math.PI / 2);
    for (const side of [-1, 1]) kit.cylinder(0.25, 0.25, 0.18, 8, -0.7, 0.25, side * 0.62, COLORS.tyre, Math.PI / 2);
  });
}

function tree(kit: Kit, prop: Extract<Prop, { kind: 'tree' }>) {
  const s = prop.size;
  kit.within(prop.x, 0, prop.z, prop.x * 1.7, () => {
    kit.cylinder(0.14 * s, 0.24 * s, 1.6 * s, 6, 0, 0.8 * s, 0, COLORS.trunk);
    kit.ball(0.95 * s, 0, 2.15 * s, 0, COLORS.leaf, 0.8);
    kit.ball(0.7 * s, 0.6 * s, 1.85 * s, 0.25 * s, COLORS.leafLight, 0.85);
    kit.ball(0.65 * s, -0.55 * s, 1.95 * s, -0.2 * s, COLORS.leafDark, 0.85);
    kit.ball(0.55 * s, 0.1 * s, 2.75 * s, -0.1 * s, COLORS.leafLight, 0.85);
    if (prop.bloom) {
      for (const [dx, dy, dz] of [
        [0.7, 2.3, 0.5],
        [-0.6, 2.4, 0.55],
        [0.2, 2.9, 0.45],
        [-0.3, 1.9, 0.75],
        [0.9, 1.9, -0.1],
      ])
        kit.ball(0.13 * s, dx * s, dy * s, dz * s, prop.bloom);
    }
  });
}

function palm(kit: Kit, prop: Extract<Prop, { kind: 'palm' }>) {
  const s = prop.size;
  kit.within(prop.x, 0, prop.z, prop.x, () => {
    for (let i = 0; i < 5; i++) kit.cylinder(0.11, 0.14, 0.62 * s, 6, i * 0.06, 0.31 * s + i * 0.6 * s, 0, i % 2 ? 0x9a6b45 : COLORS.trunk, 0, -0.08);
    const top = 3.1 * s;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      kit.within(0.3, top, 0, a, () => {
        kit.box(1.5 * s, 0.05, 0.34, 0.7 * s, -0.18, 0, i % 2 ? COLORS.leaf : COLORS.leafDark, 0, 0, -0.45);
      });
    }
    kit.ball(0.16, 0.3, top - 0.1, 0, 0x6b4a2a);
  });
}

function pot(kit: Kit, prop: Extract<Prop, { kind: 'pot' }>) {
  kit.cylinder(0.26, 0.19, 0.42, 8, prop.x, 0.33, prop.z, prop.color);
  kit.cylinder(0.28, 0.28, 0.06, 8, prop.x, 0.55, prop.z, prop.color);
  kit.ball(0.3, prop.x, 0.78, prop.z, COLORS.leaf, 0.9);
  kit.ball(0.2, prop.x + 0.15, 0.98, prop.z + 0.05, COLORS.leafLight);
  kit.ball(0.07, prop.x - 0.12, 0.98, prop.z + 0.2, 0xf4b6c8);
  kit.ball(0.07, prop.x + 0.2, 0.86, prop.z + 0.22, 0xfff3e0);
}

function tables(kit: Kit, prop: Extract<Prop, { kind: 'tables' }>) {
  for (const dx of [-0.8, 0.8]) {
    const x = prop.x + dx;
    kit.cylinder(0.42, 0.42, 0.05, 10, x, 0.72, prop.z, dx < 0 ? 0xd8573f : 0x2f7d6d);
    kit.cylinder(0.05, 0.05, 0.7, 6, x, 0.36, prop.z, COLORS.steel);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      kit.cylinder(0.16, 0.13, 0.4, 8, x + Math.cos(a) * 0.62, 0.2, prop.z + Math.sin(a) * 0.55, a < 2 ? 0x3d7fc4 : 0xd8573f);
    }
  }
}

function trolleys(kit: Kit, prop: Extract<Prop, { kind: 'trolleys' }>) {
  for (const dx of [-0.42, 0.42]) {
    const x = prop.x + dx;
    kit.box(0.5, 0.06, 0.7, x, 0.25, prop.z, COLORS.steel);
    kit.box(0.04, 0.8, 0.04, x - 0.22, 0.6, prop.z - 0.33, COLORS.steel);
    kit.box(0.04, 0.8, 0.04, x + 0.22, 0.6, prop.z - 0.33, COLORS.steel);
    kit.box(0.48, 0.04, 0.04, x, 1.0, prop.z - 0.33, COLORS.steel);
    kit.box(0.42, 0.42, 0.24, x, 0.5, prop.z, dx < 0 ? 0x7d5a8c : 0xe7a93c);
    kit.box(0.34, 0.3, 0.2, x, 0.85, prop.z + 0.05, dx < 0 ? 0x47a6a0 : 0xc8453b);
  }
}

function lamp({ kit, glow }: Builder, prop: Extract<Prop, { kind: 'lamp' }>) {
  kit.cylinder(0.05, 0.07, 3, 6, prop.x, 1.5, prop.z, COLORS.plumDark);
  kit.box(0.6, 0.05, 0.05, prop.x, 3, prop.z - 0.25, COLORS.plumDark, Math.PI / 2);
  kit.cylinder(0.12, 0.18, 0.28, 6, prop.x, 2.92, prop.z - 0.5, COLORS.plumDark);
  glow.ball(0.12, prop.x, 2.78, prop.z - 0.5, 0xfff1c9);
}

function ridePost(kit: Kit, x: number, z: number) {
  kit.cylinder(0.06, 0.06, 2.0, 6, x, 1.0, z, COLORS.plumDark);
  kit.box(0.7, 0.06, 0.4, x - 0.6, 0.45, z + 0.05, COLORS.woodDark);
  kit.box(0.06, 0.4, 0.06, x - 0.85, 0.22, z + 0.05, COLORS.plumDark);
  kit.box(0.06, 0.4, 0.06, x - 0.35, 0.22, z + 0.05, COLORS.plumDark);
}

function mountains(kit: Kit) {
  const peaks: [number, number, number, number, number][] = [
    [-50, -48, 14, 9, 0xb7a0c4],
    [-28, -55, 18, 13, 0xa993bb],
    [-8, -50, 15, 10, 0xb9a5c8],
    [16, -58, 22, 15, 0xa48eb6],
    [40, -50, 15, 9, 0xb7a0c4],
    [60, -56, 18, 12, 0xab95bd],
  ];
  for (const [x, z, r, h, color] of peaks) {
    kit.cone(r, h, 7, x, h / 2, z, color);
    kit.cone(r * 0.55, h * 0.7, 6, x + r * 0.6, (h * 0.7) / 2, z + 4, color);
  }
}

function stringLights(prop: Extract<Prop, { kind: 'string-lights' }>, kit: Kit, ambient: Ambient) {
  const north = STREET.front + 0.15;
  const south = STREET.south - 0.15;
  const posts: number[] = [];
  for (let x = prop.from; x <= prop.to; x += 3.5) posts.push(x);
  for (const x of posts) {
    kit.cylinder(0.04, 0.04, 3.4, 5, x, 1.7, south, COLORS.plumDark);
  }
  for (let i = 0; i < posts.length - 1; i++) {
    ambient.wires.push({ from: [posts[i], 3.3, north], to: [posts[i + 1], 3.3, south], bulbs: true });
    ambient.wires.push({ from: [posts[i], 3.3, south], to: [posts[i + 1], 3.3, north], bulbs: true });
  }
}

export function buildStatic(kit: Kit, glow: Kit, layout: WorldLayout): Ambient {
  const ambient: Ambient = { lanterns: [], wires: [], steam: [], birds: [], water: [], sea: [], restaurant: null };
  const builder: Builder = { kit, glow, palette: layout.palette, ambient };
  ground(kit, layout);
  for (const prop of layout.props) {
    switch (prop.kind) {
      case 'shophouse':
        shophouse(builder, prop);
        break;
      case 'terminal':
        terminal(kit, prop);
        break;
      case 'old-wall':
        oldWall(kit, prop, ambient);
        break;
      case 'temple':
        temple(kit, prop);
        break;
      case 'stall':
        stall(kit, prop);
        break;
      case 'market-hall':
        marketHall(kit, prop);
        break;
      case 'market-arch':
        marketArch(kit, prop);
        break;
      case 'songthaew':
        songthaew(kit, prop);
        break;
      case 'tuk-tuk':
        tukTuk(kit, prop);
        break;
      case 'tree':
        tree(kit, prop);
        break;
      case 'palm':
        palm(kit, prop);
        break;
      case 'pot':
        pot(kit, prop);
        break;
      case 'tables':
        tables(kit, prop);
        break;
      case 'trolleys':
        trolleys(kit, prop);
        break;
      case 'lamp':
        lamp(builder, prop);
        break;
      case 'string-lights':
        stringLights(prop, kit, ambient);
        break;
      case 'lanterns':
        for (let x = prop.from; x <= prop.to; x += 1.4) ambient.lanterns.push({ x, y: 2.12, z: prop.z });
        break;
      case 'steam':
        ambient.steam.push({ x: prop.x, y: prop.y, z: prop.z });
        break;
      case 'birds':
        ambient.birds.push({ x: prop.x, z: prop.z });
        break;
      case 'mountains':
        mountains(kit);
        break;
      default:
        buildCityProp(builder, prop);
    }
  }
  for (const ride of layout.rides) ridePost(kit, ride.at.x, ride.at.z);
  for (const sign of layout.signs) {
    kit.within(sign.x, sign.y, sign.z, sign.facing, () => {
      const h = sign.width / 2;
      kit.box(sign.width * 0.98, h * 0.7, 0.06, 0, h * 0.14, -0.045, COLORS.plumDark);
      if (sign.post) {
        for (const side of [-1, 1]) kit.box(0.08, sign.y, 0.08, side * sign.width * 0.36, -sign.y / 2 - h * 0.2, -0.08, COLORS.plumDark);
      }
    });
  }
  return ambient;
}
