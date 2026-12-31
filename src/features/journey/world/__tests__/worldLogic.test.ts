import { describe, expect, it } from 'vitest';
import { cityChores, cityPlaces } from '../../journeyLogic';
import { CHIANG_MAI } from '../chiangMai';
import {
  blocked,
  keyDirection,
  layoutColliders,
  layoutInteractables,
  moveWithColliders,
  nearestInteractable,
  walkDirection,
  walkStep,
  zoneAt,
} from '../worldLogic';
import type { Box, Interactable } from '../worldTypes';

const bounds: Box = { minX: -10, maxX: 10, minZ: -10, maxZ: 10 };

describe('world logic', () => {
  it('finds the zone for a position along the street', () => {
    const { zones } = CHIANG_MAI;
    expect(zoneAt(zones, -30)).toBe('airport');
    expect(zoneAt(zones, -12)).toBe('old-town');
    expect(zoneAt(zones, 11.99)).toBe('old-town');
    expect(zoneAt(zones, 20)).toBe('market');
    expect(zoneAt(zones, -99)).toBe('airport');
    expect(zoneAt(zones, 99)).toBe('market');
  });

  it('stops at a box and slides along it', () => {
    const wall: Box = { minX: 2, maxX: 3, minZ: -5, maxZ: 5 };
    const straight = moveWithColliders({ x: 0, z: 0 }, { x: 4, z: 0 }, [wall], bounds, 0.3);
    expect(straight.x).toBeLessThanOrEqual(1.7);
    expect(straight.x).toBeGreaterThan(1.5);
    const slide = moveWithColliders({ x: 1.6, z: 0 }, { x: 1, z: 1 }, [wall], bounds, 0.3);
    expect(slide.x).toBeCloseTo(1.6);
    expect(slide.z).toBeCloseTo(1);
    const edge = moveWithColliders({ x: 9, z: 0 }, { x: 5, z: 0 }, [], bounds, 0.3);
    expect(edge.x).toBeLessThanOrEqual(9.7);
    const at = { x: 0, z: 0 };
    expect(moveWithColliders(at, { x: 4, z: 0 }, [wall], bounds, 0.3, at)).toBe(at);
    expect(at.x).toBeCloseTo(straight.x);
  });

  it('picks the nearest interactable within reach', () => {
    const items: Interactable[] = [
      { target: { kind: 'chore', id: 'far' }, at: { x: 5, z: 0 }, reach: 1.7 },
      { target: { kind: 'sign', id: 'near' }, at: { x: 1, z: 0 }, reach: 2 },
      { target: { kind: 'ride', index: 0 }, at: { x: -1.5, z: 0 }, reach: 1.7 },
    ];
    expect(nearestInteractable({ x: 0.2, z: 0 }, items)?.target).toEqual({ kind: 'sign', id: 'near' });
    expect(nearestInteractable({ x: -1, z: 0 }, items)?.target).toEqual({ kind: 'ride', index: 0 });
    expect(nearestInteractable({ x: 0, z: 8 }, items)).toBeNull();
  });

  it('turns a tap target into a walking direction and step', () => {
    const direction = walkDirection({ x: 0, z: 0 }, { x: 3, z: 4 });
    expect(direction).toEqual({ x: 0.6, z: 0.8, distance: 5 });
    expect(walkStep({ x: 0, z: 0 }, { x: 3, z: 4 }, 1)).toEqual({ x: 0.6, z: 0.8 });
    expect(walkStep({ x: 0, z: 0 }, { x: 0.3, z: 0.4 }, 1)).toEqual({ x: 0.3, z: 0.4 });
    expect(walkDirection({ x: 1, z: 1 }, { x: 1, z: 1 }).distance).toBe(0);
    const diagonal = keyDirection(new Set(['up', 'right']));
    expect(diagonal.x).toBeCloseTo(Math.SQRT1_2);
    expect(diagonal.z).toBeCloseTo(-Math.SQRT1_2);
    const out = { x: 9, z: 9 };
    expect(walkStep({ x: 0, z: 0 }, { x: 3, z: 4 }, 1, out)).toBe(out);
    expect(out).toEqual({ x: 0.6, z: 0.8 });
    expect(keyDirection(new Set(), out)).toEqual({ x: 0, z: 0 });
  });

  it('puts every Chiang Mai job and sign in its own zone, reachable from open ground', () => {
    const colliders = layoutColliders({ ...CHIANG_MAI, people: [], rides: [] });
    const people = new Map(CHIANG_MAI.people.map(person => [person.chore, person]));
    for (const chore of cityChores('chiang-mai')) {
      const person = people.get(chore.id);
      expect(person, chore.id).toBeDefined();
      if (person) expect(zoneAt(CHIANG_MAI.zones, person.at.x), chore.id).toBe(chore.place);
    }
    for (const place of cityPlaces('chiang-mai')) {
      for (const { sign } of place.signs) {
        const entry = CHIANG_MAI.signs.find(candidate => candidate.sign === sign.id && zoneAt(CHIANG_MAI.zones, candidate.x) === place.id);
        expect(entry, `${place.id} ${sign.id}`).toBeDefined();
      }
      const zone = CHIANG_MAI.zones.find(candidate => candidate.place === place.id);
      expect(zone && !blocked(zone.spawn, layoutColliders(CHIANG_MAI), CHIANG_MAI.bounds), place.id).toBe(true);
    }
    for (const item of layoutInteractables(CHIANG_MAI)) {
      const open = [0, Math.PI / 2, Math.PI, -Math.PI / 2].some(angle =>
        [0.65, 1, 1.4].some(
          r => !blocked({ x: item.at.x + Math.cos(angle) * r, z: item.at.z + Math.sin(angle) * r }, colliders, CHIANG_MAI.bounds),
        ),
      );
      expect(open, JSON.stringify(item.target)).toBe(true);
    }
  });
});
