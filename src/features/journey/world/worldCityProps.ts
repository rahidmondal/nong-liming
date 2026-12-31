import type { Kit } from './worldKit';
import { BEACH, HALL, hotelLobby, RESTAURANT, SKYTRAIN, STREET } from './worldLogic';
import { chedi, COLORS, lannaRoof, windowPane, type Builder } from './worldProps';
import type { Prop } from './worldTypes';

const STONE = 0xf0d9bb;
const STONE_TRIM = 0xc9a77c;
const LIT = 0xffc66e;
const CONCRETE = 0xd3cbce;
const SAND = 0xf3dcae;

function hash(n: number): number {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function stationHall({ kit, glow, palette }: Builder, prop: Extract<Prop, { kind: 'station-hall' }>) {
  const lit = palette.night ? LIT : 0xbfdde6;
  kit.within(prop.x, 0, HALL.face, 0, () => {
    kit.box(12, 3.6, 9, 0, 1.8, -4.6, STONE);
    kit.box(12.4, 3.6, 0.5, 0, 1.8, 0.25, STONE);
    kit.box(12.6, 0.3, 0.7, 0, 3.66, 0.3, STONE_TRIM);
    kit.box(12.6, 0.4, 0.7, 0, 0.2, 0.3, STONE_TRIM);
    kit.cylinder(4.6, 4.6, 8.4, 22, 0, 3.6, -4.6, 0x8d7f8f, Math.PI / 2);
    for (const z of [-1.6, -4.6, -7.6]) kit.cylinder(4.72, 4.72, 0.18, 22, 0, 3.6, z, STONE_TRIM, Math.PI / 2);
    kit.cylinder(4.15, 4.15, 0.3, 22, 0, 3.6, -0.15, STONE, Math.PI / 2);
    for (let i = -3; i <= 3; i++) {
      const a = (i / 3) * 1.25;
      kit.box(0.12, 2.5, 0.06, Math.sin(a) * 2.35, 3.6 + Math.cos(a) * 2.35, 0.12, STONE, 0, 0, -a);
    }
    kit.cylinder(0.95, 0.95, 0.1, 16, 0, 4.55, 0.16, 0xfffaf0, Math.PI / 2);
    kit.cylinder(1.05, 1.05, 0.08, 16, 0, 4.55, 0.12, COLORS.gold, Math.PI / 2);
    kit.box(0.08, 0.62, 0.04, 0, 4.78, 0.23, 0x2b2b33);
    kit.box(0.44, 0.08, 0.04, 0.18, 4.55, 0.23, 0x2b2b33);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      kit.box(0.05, 0.12, 0.03, Math.sin(a) * 0.8, 4.55 + Math.cos(a) * 0.8, 0.22, 0x49305e, 0, 0, -a);
    }
    for (const side of [-1, 1]) {
      kit.box(1.3, 6.4, 1.5, side * 6.3, 3.2, -0.1, STONE);
      kit.box(1.45, 0.25, 1.65, side * 6.3, 6.45, -0.1, STONE_TRIM);
      kit.cone(0.95, 1.3, 4, side * 6.3, 7.2, -0.1, 0x8d7f8f);
      kit.box(2.7, 3.0, 7, side * 8.15, 1.5, -3.5, STONE);
      kit.box(2.9, 0.25, 7.2, side * 8.15, 3.1, -3.5, STONE_TRIM);
      kit.prism(7, 3, 0.9, side * 8.15, 3.2, -3.5, 0x8d7f8f);
      for (const dx of [-0.6, 0.6]) kit.box(0.7, 1.3, 0.06, side * 8.15 + dx, 1.5, 0.02, STONE_TRIM);
      for (const x of [2.1, 4.6]) kit.box(0.42, 3.3, 0.3, side * x, 1.8, 0.55, STONE_TRIM);
    }
  });
  glow.within(prop.x, 0, HALL.face, 0, () => {
    glow.cylinder(3.9, 3.9, 0.1, 22, 0, 3.6, 0.05, palette.night ? 0xffc477 : 0xa9d3e0, Math.PI / 2);
    glow.box(2.6, 2.1, 0.06, 0, 1.15, 0.5, lit);
    glow.box(2.2, 1.2, 0.06, 3.35, 2.2, 0.52, 0x1e2433);
    for (let row = 0; row < 4; row++) glow.box(1.8 - (row % 2) * 0.5, 0.1, 0.07, 3.3 - (row % 2) * 0.25, 2.6 - row * 0.26, 0.53, 0xffb347);
    for (const x of [-4.1, -3.35, -2.6]) glow.box(0.5, 0.8, 0.06, x, 1.4, 0.52, lit);
    for (const side of [-1, 1]) for (const dx of [-0.6, 0.6]) glow.box(0.56, 1.15, 0.07, side * 8.15 + dx, 1.45, 0.02, lit);
  });
  kit.within(prop.x, 0, HALL.face, 0, () => {
    for (const x of [-4.1, -3.35, -2.6]) {
      kit.box(0.62, 0.92, 0.04, x, 1.4, 0.5, COLORS.woodDark);
      for (const dx of [-0.12, 0.12]) kit.box(0.03, 0.8, 0.03, x + dx, 1.4, 0.56, COLORS.woodDark);
    }
    kit.box(2.4, 0.08, 0.5, 3.35, 2.84, 0.7, 0x49305e);
    kit.box(0.08, 2.84, 0.08, 3.35, 1.42, 0.6, 0x49305e);
  });
}

function platform({ kit, glow, palette }: Builder, prop: Extract<Prop, { kind: 'platform' }>) {
  const w = prop.to - prop.from;
  const mid = (prop.from + prop.to) / 2;
  const front = STREET.front - 1.8;
  kit.box(w, 0.5, 4.4, mid, 0.25, front - 2.2, 0xd8c6a8);
  kit.box(w, 0.02, 0.18, mid, 0.51, front - 4.2, 0xf2c14e);
  for (let x = prop.from + 0.6; x < prop.to; x += 3.2) kit.cylinder(0.1, 0.12, 3.1, 6, x, 2.05, front - 1.6, 0x5f6f7a);
  kit.box(w + 0.4, 0.16, 4.8, mid, 3.6, front - 2, 0x4f6b78);
  kit.box(w + 0.42, 0.08, 0.1, mid, 3.5, front + 0.4, COLORS.gold);
  kit.box(w + 6, 0.08, 0.1, mid - 3, 0.05, front - 5.2, COLORS.steel);
  kit.box(w + 6, 0.08, 0.1, mid - 3, 0.05, front - 6.3, COLORS.steel);
  for (let i = 0; i < 3; i++) {
    const cx = prop.from - 1 + i * 4.6;
    kit.box(4.4, 1.7, 1.9, cx, 1.25, front - 5.75, 0xf4ead8);
    kit.box(4.42, 0.32, 1.92, cx, 0.68, front - 5.75, 0xb8282b);
    kit.box(4.42, 0.08, 1.92, cx, 1.62, front - 5.75, 0x2b3f6b);
    kit.cylinder(0.95, 0.95, 4.4, 10, cx, 2.0, front - 5.75, 0x8d8a93, 0, Math.PI / 2);
    glow.box(3.8, 0.42, 0.04, cx, 1.62, front - 4.79, palette.night ? LIT : 0x9fc6d3);
    for (const dx of [-1.5, 1.5]) for (const dz of [-0.7, 0.7]) kit.cylinder(0.3, 0.3, 0.2, 8, cx + dx, 0.32, front - 5.75 + dz, COLORS.tyre, Math.PI / 2);
  }
}

function paifang({ kit, glow, palette }: Builder, prop: Extract<Prop, { kind: 'paifang' }>) {
  const z = STREET.front + 0.3;
  const green = 0x2f7d6d;
  for (const side of [-1, 1]) {
    const x = prop.x + side * 2.1;
    kit.box(0.6, 0.4, 0.6, x, 0.2, z, 0xf6f1e7);
    kit.cylinder(0.2, 0.22, 4.6, 8, x, 2.6, z, 0xc0302a);
    kit.box(0.08, 3.4, 0.5, prop.x + side * 2.55, 2.1, z, 0xc0302a);
  }
  kit.box(5.2, 0.34, 0.42, prop.x, 4.2, z, 0xc0302a);
  kit.box(5.0, 0.1, 0.44, prop.x, 3.98, z, COLORS.gold);
  kit.box(4.3, 0.26, 0.36, prop.x, 3.4, z, 0xc0302a);
  kit.box(1.5, 0.62, 0.1, prop.x, 3.82, z + 0.22, COLORS.gold);
  glow.box(1.3, 0.46, 0.11, prop.x, 3.82, z + 0.22, palette.night ? 0xd23a30 : 0xc0302a);
  kit.within(prop.x, 0, z, Math.PI / 2, () => {
    kit.prism(6.2, 1.5, 0.62, 0, 4.36, 0, green);
    kit.prism(3.2, 1.2, 0.55, 0, 4.86, 0, green);
    kit.box(0.1, 0.1, 6.2, 0, 4.98, 0, COLORS.gold);
    kit.box(0.1, 0.1, 3.2, 0, 5.4, 0, COLORS.gold);
  });
  for (const side of [-1, 1]) {
    kit.cone(0.1, 0.5, 4, prop.x + side * 3.15, 4.5, z, COLORS.gold, 0, -side * 1.1);
    kit.cone(0.08, 0.4, 4, prop.x + side * 1.65, 5.0, z, COLORS.gold, 0, -side * 1.1);
  }
  kit.ball(0.16, prop.x, 5.6, z, COLORS.gold);
  kit.box(4.4, 3.2, 0.3, prop.x, 1.6, STREET.front - 7.8, 0xb8644a);
  kit.box(4.2, 0.03, 5.2, prop.x, 0.13, STREET.front - 5.2, 0xc9a58f);
}

function lanternWires({ kit, ambient }: Builder, prop: Extract<Prop, { kind: 'lantern-wires' }>) {
  const north = STREET.front + 0.1;
  const south = STREET.south - 0.15;
  const y = 4.5;
  for (let x = prop.from; x <= prop.to; x += 2.4) {
    ambient.wires.push({ from: [x, y, north], to: [x + 0.8, y, south], bulbs: false });
    kit.cylinder(0.04, 0.05, y + 0.1, 5, x + 0.8, (y + 0.1) / 2, south, COLORS.plumDark);
    for (const t of [0.18, 0.42, 0.66, 0.9]) {
      ambient.lanterns.push({ x: x + 0.8 * t, y: y - 0.55 * 4 * t * (1 - t) - 0.02, z: north + (south - north) * t });
    }
  }
}

function cart({ kit }: Builder, prop: Extract<Prop, { kind: 'cart' }>) {
  kit.within(prop.x, 0, prop.z, prop.facing, () => {
    kit.box(1.5, 0.65, 0.8, 0, 0.72, 0, prop.color);
    kit.box(1.56, 0.06, 0.86, 0, 1.07, 0, COLORS.steel);
    kit.box(1.3, 0.5, 0.6, 0, 1.36, -0.02, 0xd9ecef);
    kit.box(1.34, 0.04, 0.64, 0, 1.62, -0.02, COLORS.steel);
    kit.box(1.5, 0.08, 0.04, 0, 0.5, 0.42, COLORS.cream);
    for (const side of [-1, 1]) kit.cylinder(0.26, 0.26, 0.08, 10, side * 0.5, 0.26, 0.42, COLORS.tyre, Math.PI / 2);
    kit.cylinder(0.025, 0.025, 1.4, 5, 0.6, 2.0, -0.3, COLORS.steel);
    kit.cone(0.95, 0.38, 8, 0.6, 2.82, -0.3, prop.color);
    kit.cone(0.4, 0.2, 8, 0.6, 3.04, -0.3, COLORS.cream);
  });
}

function skytrain({ kit, glow, palette }: Builder, prop: Extract<Prop, { kind: 'skytrain' }>) {
  const z = SKYTRAIN.z;
  const deck = SKYTRAIN.deck;
  const length = prop.to - prop.from;
  const mid = (prop.from + prop.to) / 2;
  const lit = palette.night ? LIT : 0x9fc6d3;
  kit.box(length, 0.5, 2.6, mid, deck, z, CONCRETE);
  kit.box(length, 0.14, 2.0, mid, deck - 0.3, z, 0xa79ea6);
  for (const side of [-1, 1]) kit.box(length, 0.36, 0.12, mid, deck + 0.42, z + side * 1.24, 0xe6dfe2);
  for (const x of prop.pillars) {
    kit.cylinder(0.3, 0.34, deck - 0.3, 10, x, (deck - 0.3) / 2, z, CONCRETE);
    kit.box(0.8, 0.4, 2.2, x, deck - 0.45, z, CONCRETE);
  }
  const st = prop.station;
  kit.box(9, 1.8, 4.2, st, deck + 1.1, z - 0.6, 0xece6e9);
  kit.box(9.6, 0.22, 4.8, st, deck + 2.1, z - 0.6, 0x3d6f9e);
  kit.box(9.6, 0.1, 0.1, st, deck + 1.98, z + 1.8, 0x7cc26b);
  glow.box(8.4, 0.62, 0.05, st, deck + 1.2, z + 1.52, lit);
  for (let i = 0; i < 12; i++) {
    const h = deck - i * (deck / 12);
    kit.box(0.42, h, 1.15, st + 1.25 + i * 0.36, h / 2, STREET.front + 0.62, i % 2 ? 0xc9c1c5 : CONCRETE);
  }
  kit.box(4.6, 0.08, 0.06, st + 3.3, deck / 2 + 0.9, STREET.front + 1.22, COLORS.steel, 0, 0, -Math.atan2(deck, 4.3));
  for (let i = 0; i < 3; i++) {
    const cx = prop.from + 3 + i * 4.5;
    kit.box(4.3, 1.3, 1.9, cx, deck + 0.95, z, 0xf2f4f6);
    kit.box(4.32, 0.18, 1.92, cx, deck + 0.52, z, 0x3aa66a);
    kit.box(4.32, 0.1, 1.92, cx, deck + 1.38, z, 0x2a5fa8);
    glow.box(3.7, 0.4, 1.94, cx, deck + 1.05, z, palette.night ? 0xfff0c8 : 0x6f8796);
  }
}

function block({ kit, glow, palette }: Builder, prop: Extract<Prop, { kind: 'block' }>) {
  const { width: w, height: h } = prop;
  kit.within(prop.x, 0, STREET.front, 0, () => {
    kit.box(w, h, 6, 0, h / 2, -3, prop.wall);
    kit.box(w + 0.1, 0.3, 6.1, 0, h + 0.15, -3, prop.trim);
    kit.box(w, 0.12, 0.9, 0, 2.45, 0.42, prop.trim);
    kit.box(w, 0.42, 0.14, 0, 2.72, 0.05, prop.trim);
    kit.box(0.7, 0.45, 0.5, -w / 4, h + 0.5, -2.5, 0xe9e6e0);
    for (let y = 3.6; y < h - 0.5; y += 1.4) {
      kit.box(w - 0.5, 0.82, 0.05, 0, y, 0.02, 0x46566a);
      kit.box(w - 0.3, 0.08, 0.2, 0, y - 0.5, 0.08, prop.trim);
    }
    if (!palette.night) kit.box(w - 0.4, 2.1, 0.08, 0, 1.15, 0.02, COLORS.glass);
  });
  glow.within(prop.x, 0, STREET.front, 0, () => {
    if (palette.night) glow.box(w - 0.4, 2.1, 0.08, 0, 1.15, 0.02, 0xf4bd72);
    const columns = Math.max(2, Math.round(w / 1.1));
    const pane = (w - 0.6) / columns;
    for (let y = 3.6, floor = 0; y < h - 0.5; y += 1.4, floor++) {
      for (let c = 0; c < columns; c++) {
        const on = hash(prop.x * 3.1 + floor * 7.7 + c * 1.3) > (palette.night ? 0.45 : 1.1);
        if (on) glow.box(pane - 0.12, 0.66, 0.06, -w / 2 + 0.3 + pane * (c + 0.5), y, 0.03, LIT);
      }
    }
  });
}

function templeGate({ kit, glow, palette }: Builder, prop: Extract<Prop, { kind: 'temple-gate' }>) {
  const z = STREET.front;
  kit.box(4.2, 0.05, 6, prop.x, 0.14, z - 3, COLORS.stone);
  for (const side of [-1, 1]) {
    kit.box(1, 1.6, 6, prop.x + side * 1.5, 0.8, z - 3, COLORS.white);
    kit.box(1.04, 0.12, 6.04, prop.x + side * 1.5, 1.62, z - 3, COLORS.red);
    kit.box(0.42, 3, 0.56, prop.x + side * 1.05, 1.5, z - 0.2, COLORS.white);
    kit.box(0.46, 0.14, 0.6, prop.x + side * 1.05, 3.02, z - 0.2, COLORS.gold);
  }
  kit.box(2.6, 0.24, 0.5, prop.x, 2.98, z - 0.2, COLORS.gold);
  kit.within(prop.x, 0, z - 0.2, 0, () => {
    lannaRoof(kit, 0.8, 2.9, 3.1);
  });
  chedi(kit, prop.x, z - 4.4);
  if (palette.night) glow.ball(0.12, prop.x, 5.36, z - 4.4, 0xfff1c9);
}

function kiosk({ kit, glow, palette }: Builder, prop: Extract<Prop, { kind: 'kiosk' }>) {
  const z = STREET.front - 0.7;
  kit.box(2.0, 2.3, 1.4, prop.x, 1.15, z, prop.color);
  kit.box(2.4, 0.16, 1.8, prop.x, 2.38, z + 0.1, 0xf6f1e7);
  kit.box(2.42, 0.06, 1.82, prop.x, 2.3, z + 0.1, prop.color);
  kit.box(1.0, 0.08, 0.3, prop.x + 0.35, 0.96, z + 0.82, 0xf6f1e7);
  glow.box(1.0, 0.8, 0.05, prop.x + 0.35, 1.45, z + 0.71, palette.night ? LIT : 0xbfdde6);
}

function skyline({ kit, glow, palette }: Builder) {
  const colors = palette.night ? [0x9c7f9a, 0xa88aa4, 0x8f7591] : [0xb9c9d6, 0xc7d4dd, 0xaebfcc];
  for (let i = 0; i < 22; i++) {
    const x = -70 + i * 7 + hash(i) * 3;
    const z = -30 - hash(i + 40) * 14;
    const h = 8 + hash(i + 80) * 16;
    const w = 3.5 + hash(i + 120) * 3;
    kit.box(w, h, 4, x, h / 2, z, colors[i % 3]);
    if (palette.night) {
      for (let y = 2; y < h - 1; y += 1.6) if (hash(i * 13 + y) > 0.55) glow.box(w * 0.7, 0.3, 0.05, x, y, z + 2.03, 0xffd9a0);
    }
  }
}

function shelter({ kit }: Builder, prop: Extract<Prop, { kind: 'shelter' }>) {
  const z = STREET.front;
  for (const side of [-1, 1]) kit.box(0.08, 2.6, 0.08, prop.x + side * 1.4, 1.3, z + 0.1, COLORS.steel);
  kit.box(3.2, 0.12, 1.5, prop.x, 2.6, z + 0.65, 0x2a6fb0, 0, 0.08);
  kit.box(3.0, 1.6, 0.05, prop.x, 1.4, z + 0.05, 0xd9ecef);
  kit.box(2.4, 0.08, 0.42, prop.x, 0.5, z + 0.3, COLORS.wood);
  for (const dx of [-1, 1]) kit.box(0.06, 0.45, 0.06, prop.x + dx, 0.25, z + 0.3, COLORS.steel);
}

function hotel({ kit, glow, palette }: Builder, prop: Extract<Prop, { kind: 'hotel' }>) {
  const lobby = hotelLobby(prop);
  const w = prop.to - prop.from;
  const mid = (prop.from + prop.to) / 2;
  const front = STREET.front;
  const wall = 0xf7efe4;
  const trim = 0x2f8f9d;
  const top = 8;
  kit.box(1.4, top, 10, prop.from + 0.7, top / 2, front - 5, wall);
  kit.box(1.4, top, 10, prop.to - 0.7, top / 2, front - 5, wall);
  kit.box(w, top - 4.4, 10, mid, 4.4 + (top - 4.4) / 2, front - 5, wall);
  kit.box(w, 4.4, 0.3, mid, 2.2, lobby.back - 0.15, 0xf2d7b6);
  kit.box(w + 0.3, 0.35, 10.3, mid, top + 0.17, front - 5, trim);
  kit.box(w + 0.2, 0.3, 0.4, mid, 4.45, front + 0.1, trim);
  for (let i = 0; i < Math.floor(lobby.maxX - lobby.minX); i++) {
    for (let j = 0; j < 4; j++) {
      kit.box(1, 0.03, 1, lobby.minX + 0.5 + i, 0.135, front - 0.5 - j, (i + j) % 2 ? 0xf6f1e7 : 0x9fd3d6);
    }
  }
  kit.box(3, 1.0, 0.6, lobby.desk.x, 0.5, lobby.desk.z, COLORS.woodDark);
  kit.box(3.1, 0.06, 0.72, lobby.desk.x, 1.03, lobby.desk.z, 0xf6f1e7);
  kit.box(3.02, 0.12, 0.04, lobby.desk.x, 0.75, lobby.desk.z + 0.31, COLORS.gold);
  kit.ball(0.07, lobby.desk.x + 0.9, 1.1, lobby.desk.z + 0.1, COLORS.gold, 0.6);
  for (let i = 0; i < 6; i++) kit.box(0.14, 0.2, 0.04, lobby.desk.x - 0.9 + (i % 3) * 0.3, 1.8 + Math.floor(i / 3) * 0.3, lobby.back + 0.02, COLORS.gold);
  kit.box(2, 0.42, 0.8, lobby.sofa.x, 0.34, lobby.sofa.z, trim);
  kit.box(2, 0.55, 0.22, lobby.sofa.x, 0.7, lobby.sofa.z - 0.32, trim);
  for (const side of [-1, 1]) kit.box(0.2, 0.62, 0.8, lobby.sofa.x + side * 0.92, 0.45, lobby.sofa.z, trim);
  for (let floor = 0; floor < 2; floor++) {
    const y = 5.5 + floor * 1.5;
    for (let x = prop.from + 1.6; x < prop.to - 1; x += 2.2) {
      windowPane(kit, x, y, front + 0.02, 1.2, 0.9, trim);
      kit.box(1.7, 0.08, 0.55, x, y - 0.58, front + 0.28, wall);
      kit.box(1.7, 0.36, 0.04, x, y - 0.38, front + 0.54, 0xffffff);
    }
  }
  for (const dx of [-2.6, 0, 2.6]) {
    kit.cylinder(0.01, 0.01, 0.4, 4, mid + dx, 4.0, front - 1.6, 0x49305e);
    glow.ball(0.16, mid + dx, 3.75, front - 1.6, palette.night ? 0xffe4b0 : 0xfff6dc);
  }
}

function beach({ kit, ambient }: Builder, prop: Extract<Prop, { kind: 'beach' }>) {
  const w = prop.to - prop.from;
  const mid = (prop.from + prop.to) / 2;
  const front = STREET.front;
  const shore = BEACH.shore - 0.9;
  kit.box(w, 0.05, front - shore, mid, 0.08, (front + shore) / 2, SAND);
  kit.box(w + 60, 0.05, 1.6, mid + 20, 0.03, shore - 0.6, 0xdcc394);
  kit.box(w + 120, 0.04, 6, mid + 20, 0.025, shore - 4.2, 0x5cc8cc);
  kit.box(w + 120, 0.04, 14, mid + 20, 0.02, shore - 14, 0x34a9c4);
  kit.box(w + 160, 0.04, 60, mid + 20, 0.015, shore - 51, 0x2589b6);
  kit.box(w, 0.1, 0.25, mid, 0.12, front - 0.1, 0xf6efe2);
  ambient.sea.push({ minX: prop.from - 30, maxX: prop.to + 40, minZ: shore - 30, maxZ: shore - 1.6, shore: shore - 1.4 });
}

function loungers({ kit }: Builder, prop: Extract<Prop, { kind: 'loungers' }>) {
  kit.cylinder(0.03, 0.03, 2.3, 5, prop.x, 1.15, prop.z, 0xfffaf0);
  kit.cone(1.25, 0.5, 8, prop.x, 2.32, prop.z, prop.color);
  kit.cone(0.55, 0.23, 8, prop.x, 2.47, prop.z, 0xfffaf0);
  for (const side of [-1, 1]) {
    const x = prop.x + side * 0.62;
    kit.box(0.56, 0.08, 1.1, x, 0.32, prop.z + 0.3, 0xfffaf0);
    kit.box(0.56, 0.08, 0.7, x, 0.55, prop.z - 0.45, 0xfffaf0, 0, 0.6);
    kit.box(0.5, 0.03, 1.4, x, 0.38, prop.z + 0.05, side < 0 ? prop.color : 0xf2c14e, 0, 0.1);
    for (const dz of [-0.2, 0.8]) kit.box(0.5, 0.28, 0.05, x, 0.15, prop.z + dz, COLORS.wood);
  }
}

function restaurant({ kit, ambient }: Builder, prop: Extract<Prop, { kind: 'restaurant' }>) {
  const front = STREET.front;
  const half = RESTAURANT.half;
  const wood = 0x8e2f25;
  ambient.restaurant = prop.x;
  kit.within(prop.x, 0, front, 0, () => {
    kit.box(half * 2, 4.6, 8, 0, 2.3, -4, 0xf2c48d);
    kit.box(half * 2 - 0.8, 2.3, 0.1, 0, 1.25, 0.0, 0x5a2a22);
    for (const x of [-half + 0.2, -1.2, 1.2, half - 0.2]) kit.box(0.3, 2.7, 0.3, x, 1.35, 0.1, wood);
    kit.box(half * 2 + 0.2, 0.3, 0.36, 0, 2.62, 0.12, wood);
    kit.box(3.4, 0.74, 0.1, 0, 3.15, 0.08, 0xc0302a);
    kit.box(3.6, 0.08, 0.12, 0, 3.55, 0.08, COLORS.gold);
    kit.box(3.6, 0.08, 0.12, 0, 2.76, 0.08, COLORS.gold);
    kit.ball(0.22, 0, 3.1, 0.14, COLORS.gold, 0.55);
    kit.box(0.04, 0.04, 0.6, 0.12, 3.32, 0.14, COLORS.gold, 0, 0, 0.5);
    kit.box(0.04, 0.04, 0.6, 0.22, 3.32, 0.14, COLORS.gold, 0, 0, 0.5);
    for (const x of [-half + 1.1, half - 1.1]) {
      windowPane(kit, x, 3.15, 0.04, 0.9, 0.7, wood);
    }
    kit.within(0, 0, -0.1, Math.PI / 2, () => {
      kit.prism(half * 2 + 1.2, 1.8, 0.7, 0, 4.4, -0.1, 0xa83a2c);
      kit.prism(half * 2 + 0.4, 8.2, 1.7, 3.9, 4.4, 0, 0x963226);
    });
    for (const side of [-1, 1]) kit.cone(0.09, 0.5, 4, side * (half + 0.55), 4.55, -0.1, COLORS.gold, 0, -side * 1.1);
    kit.box(half * 2 + 1.2, 0.12, 0.12, 0, 5.12, -0.1, COLORS.gold);
    for (const x of [-2.4, -0.8, 0.8, 2.4]) {
      kit.cylinder(0.01, 0.01, 0.3, 4, x, 4.2, 0.55, 0x49305e);
      kit.ball(0.22, x, 3.86, 0.55, 0x8e3a32, 1.2);
    }
  });
}

export function restaurantDoor(kit: Kit, x: number, open: boolean) {
  const front = STREET.front;
  kit.within(x, 0, front, 0, () => {
    if (open) {
      kit.box(RESTAURANT.half * 2 - 0.9, 2.2, 0.06, 0, 1.2, 0.06, 0xffc477);
      for (const dx of [-1.8, 0, 1.8]) kit.box(0.7, 0.9, 0.04, dx, 2.02, 0.1, 0xfff0c8);
      for (const lx of [-2.4, -0.8, 0.8, 2.4]) kit.ball(0.25, lx, 3.86, 0.55, 0xff5a3c, 1.2, 1);
      for (const dx of [-RESTAURANT.half + 1.1, RESTAURANT.half - 1.1]) kit.box(0.7, 0.5, 0.06, dx, 3.15, 0.08, 0xffd48a);
    } else {
      kit.box(RESTAURANT.half * 2 - 0.7, 2.25, 0.08, 0, 1.2, 0.2, 0x9aa0a8);
      for (let y = 0.2; y < 2.3; y += 0.22) kit.box(RESTAURANT.half * 2 - 0.68, 0.03, 0.1, 0, y, 0.22, 0x7b828c);
    }
  });
}

export function buildCityProp(builder: Builder, prop: Prop) {
  switch (prop.kind) {
    case 'station-hall':
      stationHall(builder, prop);
      break;
    case 'platform':
      platform(builder, prop);
      break;
    case 'paifang':
      paifang(builder, prop);
      break;
    case 'lantern-wires':
      lanternWires(builder, prop);
      break;
    case 'cart':
      cart(builder, prop);
      break;
    case 'skytrain':
      skytrain(builder, prop);
      break;
    case 'block':
      block(builder, prop);
      break;
    case 'temple-gate':
      templeGate(builder, prop);
      break;
    case 'kiosk':
      kiosk(builder, prop);
      break;
    case 'skyline':
      skyline(builder);
      break;
    case 'shelter':
      shelter(builder, prop);
      break;
    case 'hotel':
      hotel(builder, prop);
      break;
    case 'beach':
      beach(builder, prop);
      break;
    case 'loungers':
      loungers(builder, prop);
      break;
    case 'restaurant':
      restaurant(builder, prop);
      break;
    default:
      break;
  }
}
