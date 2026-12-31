import type { PlaceId } from '../journeyTypes';
import type { Box, Interactable, Point, Prop, WorldLayout, WorldSign, Zone } from './worldTypes';

export const STREET = { front: -3.6, road: 2, south: 3.6, wallBack: -7.4, moatFront: -3.6 };
export const PLAYER_RADIUS = 0.3;
export const PERSON_REACH = 1.7;
export const SIGN_REACH = 2.2;
export const RIDE_REACH = 1.8;
export const GATE_HALF = 1.6;

export function zoneAt(zones: readonly Zone[], x: number): PlaceId {
  const found = zones.find(zone => x >= zone.from && x < zone.to);
  if (found) return found.place;
  const first = zones[0];
  const last = zones[zones.length - 1];
  return x < first.from ? first.place : last.place;
}

export function zoneOf(zones: readonly Zone[], place: PlaceId): Zone | undefined {
  return zones.find(zone => zone.place === place);
}

function hits(box: Box, p: Point, radius: number): boolean {
  return p.x > box.minX - radius && p.x < box.maxX + radius && p.z > box.minZ - radius && p.z < box.maxZ + radius;
}

export function blocked(p: Point, colliders: readonly Box[], bounds: Box, radius = PLAYER_RADIUS): boolean {
  if (p.x < bounds.minX + radius || p.x > bounds.maxX - radius) return true;
  if (p.z < bounds.minZ + radius || p.z > bounds.maxZ - radius) return true;
  for (const box of colliders) if (hits(box, p, radius)) return true;
  return false;
}

const probe: Point = { x: 0, z: 0 };

export function moveWithColliders(
  from: Point,
  delta: Point,
  colliders: readonly Box[],
  bounds: Box,
  radius = PLAYER_RADIUS,
  out: Point = { x: 0, z: 0 },
): Point {
  const steps = Math.max(1, Math.ceil(Math.hypot(delta.x, delta.z) / 0.15));
  const stepX = delta.x / steps;
  const stepZ = delta.z / steps;
  let x = from.x;
  let z = from.z;
  for (let i = 0; i < steps; i++) {
    probe.x = x + stepX;
    probe.z = z;
    if (!blocked(probe, colliders, bounds, radius)) x = probe.x;
    probe.x = x;
    probe.z = z + stepZ;
    if (!blocked(probe, colliders, bounds, radius)) z = probe.z;
  }
  out.x = x;
  out.z = z;
  return out;
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

export function walkDirection(from: Point, to: Point): { x: number; z: number; distance: number } {
  const length = distance(from, to);
  if (length < 1e-6) return { x: 0, z: 0, distance: 0 };
  return { x: (to.x - from.x) / length, z: (to.z - from.z) / length, distance: length };
}

export function walkStep(from: Point, to: Point, maxStep: number, out: Point = { x: 0, z: 0 }): Point {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const length = Math.hypot(dx, dz);
  if (length < 1e-6) {
    out.x = 0;
    out.z = 0;
    return out;
  }
  const step = Math.min(maxStep, length);
  out.x = (dx / length) * step;
  out.z = (dz / length) * step;
  return out;
}

export function keyDirection(keys: ReadonlySet<string>, out: Point = { x: 0, z: 0 }): Point {
  const x = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
  const z = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0);
  const length = Math.hypot(x, z);
  out.x = length === 0 ? 0 : x / length;
  out.z = length === 0 ? 0 : z / length;
  return out;
}

const KEY_NAMES: Record<string, string> = {
  w: 'up',
  arrowup: 'up',
  s: 'down',
  arrowdown: 'down',
  a: 'left',
  arrowleft: 'left',
  d: 'right',
  arrowright: 'right',
};

export function movementKey(key: string): string | null {
  return KEY_NAMES[key.toLowerCase()] ?? null;
}

export function nearestInteractable(p: Point, items: readonly Interactable[]): Interactable | null {
  let best: Interactable | null = null;
  let bestDistance = Infinity;
  for (const item of items) {
    const d = distance(p, item.at);
    if (d <= item.reach && d < bestDistance) {
      best = item;
      bestDistance = d;
    }
  }
  return best;
}

function around(x: number, z: number, halfX: number, halfZ: number): Box {
  return { minX: x - halfX, maxX: x + halfX, minZ: z - halfZ, maxZ: z + halfZ };
}

function turned(facing: number, halfX: number, halfZ: number): [number, number] {
  return Math.abs(Math.sin(facing)) > 0.5 ? [halfZ, halfX] : [halfX, halfZ];
}

export function templeCourt(x: number) {
  return { minX: x - 6, maxX: x + 6, back: -14.5, chedi: { x: x + 3.2, z: -11.4 }, hall: { x: x - 3.4, z: -11.6 } };
}

export const HALL = { half: 9.5, face: STREET.front - 0.5 };
export const SKYTRAIN = { z: -3, deck: 5.5 };
export const BEACH = { shore: -11.6 };
export const RESTAURANT = { half: 3.4 };

export function hotelLobby(prop: { from: number; to: number }) {
  const minX = prop.from + 1.4;
  const maxX = prop.to - 1.4;
  const mid = (prop.from + prop.to) / 2;
  return { minX, maxX, back: STREET.front - 4, desk: { x: mid - 2.2, z: STREET.front - 2.4 }, sofa: { x: mid + 3, z: STREET.front - 3.3 } };
}

export function propBoxes(prop: Prop): Box[] {
  switch (prop.kind) {
    case 'shophouse':
      return [{ minX: prop.x - prop.width / 2, maxX: prop.x + prop.width / 2, minZ: STREET.front - 5, maxZ: STREET.front }];
    case 'terminal':
      return [{ minX: prop.from, maxX: prop.to, minZ: STREET.front - 7, maxZ: STREET.front - 0.5 }];
    case 'old-wall':
      return [
        { minX: prop.from, maxX: prop.gate - GATE_HALF, minZ: STREET.wallBack, maxZ: STREET.moatFront },
        { minX: prop.gate + GATE_HALF, maxX: prop.to, minZ: STREET.wallBack, maxZ: STREET.moatFront },
      ];
    case 'temple': {
      const court = templeCourt(prop.x);
      return [
        { minX: court.minX - 0.6, maxX: court.minX, minZ: court.back - 0.6, maxZ: STREET.wallBack },
        { minX: court.maxX, maxX: court.maxX + 0.6, minZ: court.back - 0.6, maxZ: STREET.wallBack },
        { minX: court.minX - 0.6, maxX: court.maxX + 0.6, minZ: court.back - 0.6, maxZ: court.back },
        around(court.chedi.x, court.chedi.z, 1.4, 1.4),
        around(court.hall.x, court.hall.z, 1.7, 2.3),
      ];
    }
    case 'stall': {
      const [halfX, halfZ] = turned(prop.facing, prop.width / 2, 0.8);
      return [around(prop.x, prop.z, halfX, halfZ)];
    }
    case 'market-hall':
      return [{ minX: prop.from, maxX: prop.to, minZ: STREET.front - 9, maxZ: STREET.front - 1.8 }];
    case 'market-arch':
      return [around(prop.x - 1.7, STREET.front + 0.35, 0.2, 0.2), around(prop.x + 1.7, STREET.front + 0.35, 0.2, 0.2)];
    case 'songthaew': {
      const [halfX, halfZ] = turned(prop.facing, 2.1, 0.9);
      return [around(prop.x, prop.z, halfX, halfZ)];
    }
    case 'tuk-tuk': {
      const [halfX, halfZ] = turned(prop.facing, 1.1, 0.65);
      return [around(prop.x, prop.z, halfX, halfZ)];
    }
    case 'tree':
      return [around(prop.x, prop.z, 0.3 * prop.size, 0.3 * prop.size)];
    case 'palm':
      return [around(prop.x, prop.z, 0.25, 0.25)];
    case 'pot':
      return [around(prop.x, prop.z, 0.3, 0.3)];
    case 'tables':
      return [around(prop.x, prop.z, 1.5, 0.8)];
    case 'trolleys':
      return [around(prop.x, prop.z, 0.8, 0.4)];
    case 'lamp':
      return [around(prop.x, prop.z, 0.15, 0.15)];
    case 'station-hall':
      return [{ minX: prop.x - HALL.half, maxX: prop.x + HALL.half, minZ: STREET.front - 10, maxZ: HALL.face }];
    case 'platform':
      return [{ minX: prop.from, maxX: prop.to, minZ: STREET.front - 9, maxZ: STREET.front - 1.8 }];
    case 'paifang':
      return [
        around(prop.x - 2.1, STREET.front + 0.3, 0.26, 0.26),
        around(prop.x + 2.1, STREET.front + 0.3, 0.26, 0.26),
        { minX: prop.x - 2.2, maxX: prop.x + 2.2, minZ: STREET.front - 8, maxZ: STREET.front - 2.6 },
      ];
    case 'cart': {
      const [halfX, halfZ] = turned(prop.facing, 0.8, 0.5);
      return [around(prop.x, prop.z, halfX, halfZ)];
    }
    case 'skytrain':
      return [
        ...prop.pillars.map(x => around(x, SKYTRAIN.z, 0.32, 0.32)),
        { minX: prop.station + 1, maxX: prop.station + 5.4, minZ: STREET.front, maxZ: STREET.front + 1.25 },
      ];
    case 'block':
      return [{ minX: prop.x - prop.width / 2, maxX: prop.x + prop.width / 2, minZ: STREET.front - 6, maxZ: STREET.front }];
    case 'temple-gate':
      return [
        { minX: prop.x - 2, maxX: prop.x - 1, minZ: STREET.front - 6, maxZ: STREET.front },
        { minX: prop.x + 1, maxX: prop.x + 2, minZ: STREET.front - 6, maxZ: STREET.front },
        { minX: prop.x - 2, maxX: prop.x + 2, minZ: STREET.front - 6, maxZ: STREET.front - 1.4 },
      ];
    case 'kiosk':
      return [around(prop.x, STREET.front - 0.7, 1.1, 0.8)];
    case 'shelter':
      return [around(prop.x, STREET.front + 0.3, 1.3, 0.3)];
    case 'hotel': {
      const lobby = hotelLobby(prop);
      return [
        { minX: prop.from, maxX: lobby.minX, minZ: STREET.front - 10, maxZ: STREET.front },
        { minX: lobby.maxX, maxX: prop.to, minZ: STREET.front - 10, maxZ: STREET.front },
        { minX: prop.from, maxX: prop.to, minZ: STREET.front - 10, maxZ: lobby.back },
        around(lobby.desk.x, lobby.desk.z, 1.5, 0.32),
        around(lobby.sofa.x, lobby.sofa.z, 1.0, 0.4),
      ];
    }
    case 'beach':
      return [{ minX: prop.from - 20, maxX: prop.to + 20, minZ: STREET.front - 40, maxZ: BEACH.shore }];
    case 'loungers':
      return [around(prop.x, prop.z, 1.05, 0.55)];
    case 'restaurant':
      return [{ minX: prop.x - RESTAURANT.half, maxX: prop.x + RESTAURANT.half, minZ: STREET.front - 8, maxZ: STREET.front }];
    default:
      return [];
  }
}

export function layoutColliders(layout: WorldLayout): Box[] {
  return [
    ...layout.walls,
    ...layout.props.flatMap(propBoxes),
    ...layout.people.map(person => around(person.at.x, person.at.z, 0.28, 0.28)),
    ...layout.rides.map(ride => around(ride.at.x, ride.at.z, 0.18, 0.18)),
    ...(layout.reunion ? [around(layout.reunion.at.x, layout.reunion.at.z, 0.28, 0.28)] : []),
    ...layout.signs.flatMap(signPosts),
  ];
}

function signPosts(sign: WorldSign): Box[] {
  if (!sign.post) return [];
  const cos = Math.cos(sign.facing);
  const sin = Math.sin(sign.facing);
  return [-1, 1].map(side => {
    const x = side * sign.width * 0.36;
    return around(sign.x + x * cos - 0.08 * sin, sign.z - x * sin - 0.08 * cos, 0.1, 0.1);
  });
}

export function layoutInteractables(layout: WorldLayout): Interactable[] {
  return [
    ...layout.people.map(person => ({ target: { kind: 'chore', id: person.chore } as const, at: person.at, reach: PERSON_REACH })),
    ...layout.signs.map(sign => ({ target: { kind: 'sign', id: sign.sign } as const, at: sign.spot, reach: SIGN_REACH })),
    ...layout.rides.map((ride, index) => ({ target: { kind: 'ride', index } as const, at: ride.at, reach: RIDE_REACH })),
    ...(layout.reunion ? [{ target: { kind: 'reunion' } as const, at: layout.reunion.spot, reach: PERSON_REACH }] : []),
  ];
}

export function sameTarget(a: Interactable['target'] | null, b: Interactable['target'] | null): boolean {
  if (!a || !b) return a === b;
  if (a.kind === 'ride' || b.kind === 'ride') return a.kind === 'ride' && b.kind === 'ride' && a.index === b.index;
  if (a.kind === 'reunion' || b.kind === 'reunion') return a.kind === b.kind;
  return a.kind === b.kind && a.id === b.id;
}

export function turnToward(current: number, target: number, amount: number): number {
  let delta = target - current;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return Math.abs(delta) <= amount ? target : current + Math.sign(delta) * amount;
}
