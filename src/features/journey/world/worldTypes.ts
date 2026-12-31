import type { PlaceId } from '../journeyTypes';

export interface Point {
  x: number;
  z: number;
}

export interface Box {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Zone {
  place: PlaceId;
  from: number;
  to: number;
  spawn: Point;
}

export type FigureLook = 'player' | 'liming' | 'uniform' | 'driver' | 'student' | 'local' | 'visitor' | 'vendor' | 'cook' | 'elder' | 'host';

export interface WorldPerson {
  chore: string;
  at: Point;
  facing: number;
  look: FigureLook;
}

export interface WorldSign {
  sign: string;
  x: number;
  y: number;
  z: number;
  width: number;
  facing: number;
  spot: Point;
  post?: boolean;
}

export interface RideStop {
  at: Point;
  vehicle: 'songthaew' | 'tuk-tuk' | 'baht-bus';
}

export type Prop =
  | { kind: 'shophouse'; x: number; width: number; floors: number; wall: number; trim: number; awning: number; board?: number }
  | { kind: 'terminal'; from: number; to: number }
  | { kind: 'old-wall'; from: number; to: number; gate: number }
  | { kind: 'temple'; x: number }
  | { kind: 'stall'; x: number; z: number; width: number; awning: number; goods: 'fruit' | 'bags' | 'noodles' | 'drinks' | 'grill' | 'shirts' | 'mats'; facing: number }
  | { kind: 'market-hall'; from: number; to: number }
  | { kind: 'market-arch'; x: number }
  | { kind: 'songthaew'; x: number; z: number; facing: number; color?: number }
  | { kind: 'tuk-tuk'; x: number; z: number; facing: number }
  | { kind: 'tree'; x: number; z: number; size: number; bloom?: number }
  | { kind: 'palm'; x: number; z: number; size: number }
  | { kind: 'pot'; x: number; z: number; color: number }
  | { kind: 'tables'; x: number; z: number }
  | { kind: 'trolleys'; x: number; z: number }
  | { kind: 'lamp'; x: number; z: number }
  | { kind: 'string-lights'; from: number; to: number }
  | { kind: 'lanterns'; from: number; to: number; z: number }
  | { kind: 'steam'; x: number; y: number; z: number }
  | { kind: 'birds'; x: number; z: number }
  | { kind: 'mountains' }
  | { kind: 'station-hall'; x: number }
  | { kind: 'platform'; from: number; to: number }
  | { kind: 'paifang'; x: number }
  | { kind: 'lantern-wires'; from: number; to: number }
  | { kind: 'cart'; x: number; z: number; facing: number; color: number }
  | { kind: 'skytrain'; from: number; to: number; station: number; pillars: number[] }
  | { kind: 'block'; x: number; width: number; height: number; wall: number; trim: number }
  | { kind: 'temple-gate'; x: number }
  | { kind: 'kiosk'; x: number; color: number }
  | { kind: 'skyline' }
  | { kind: 'shelter'; x: number }
  | { kind: 'hotel'; from: number; to: number }
  | { kind: 'beach'; from: number; to: number }
  | { kind: 'loungers'; x: number; z: number; color: number }
  | { kind: 'restaurant'; x: number };

export interface Palette {
  fog: number;
  fogNear: number;
  fogFar: number;
  sky: number;
  groundLight: number;
  hemi: number;
  sun: number;
  sunPower: number;
  ground: number;
  verge: number;
  road: number;
  walk: number;
  line: number;
  water: number;
  waterGlow: number;
  night: boolean;
}

export interface WorldLayout {
  bounds: Box;
  zones: Zone[];
  people: WorldPerson[];
  signs: WorldSign[];
  rides: RideStop[];
  props: Prop[];
  walls: Box[];
  palette: Palette;
  reunion?: { at: Point; spot: Point };
}

export type WorldTarget =
  | { kind: 'chore'; id: string }
  | { kind: 'sign'; id: string }
  | { kind: 'ride'; index: number }
  | { kind: 'reunion' };

export interface Interactable {
  target: WorldTarget;
  at: Point;
  reach: number;
}
