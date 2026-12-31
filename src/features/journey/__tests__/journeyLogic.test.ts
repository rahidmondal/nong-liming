import { describe, expect, it } from 'vitest';
import type { MissionProgress } from '@/features/guidedStudy/missionTypes';
import { CHORES, GATE_CHORES, RIDE_FARE, TRAIN_FARE, type Chore } from '../journeyContent';
import { applyChore, buyTicket, choreStatus, completedDays, evaluateGate, moveTo } from '../journeyLogic';
import { emptyJourney, type JourneyState } from '../journeyTypes';

function chore(id: string): Chore {
  const found = CHORES.find(entry => entry.id === id);
  if (!found) throw new Error(id);
  return found;
}

function daysUpTo(last: number): Set<number> {
  return new Set(Array.from({ length: last }, (_, i) => i + 1));
}

function finished(day: number): MissionProgress {
  const id = `lesson-thai-day-${String(day).padStart(2, '0')}`;
  return {
    id,
    missionId: id.slice(7),
    run: { index: 0, started: true, completed: true, hintUsed: false, feedback: null, attempts: [] },
    updatedAt: 1,
    completedRuns: 1,
    bestIndependent: 0,
    lastCompletedAt: 1,
  };
}

const hello = chore('airport-hello');
const bill = chore('market-bill');

describe('chore availability', () => {
  it('opens a chore only once its course day is completed', () => {
    const completed = completedDays([finished(1), { ...finished(14), lastCompletedAt: undefined }]);
    expect(completed).toEqual(new Set([1]));
    expect(choreStatus(hello, emptyJourney(), completed, '2026-12-31')).toBe('ready');
    expect(choreStatus(bill, emptyJourney(), completed, '2026-12-31')).toBe('locked');
    expect(applyChore(emptyJourney(), bill, completed, '2026-12-31')).toBeNull();
  });

  it('pays a chore once per local day', () => {
    const completed = new Set([1]);
    const paid = applyChore(emptyJourney(), hello, completed, '2026-12-31');
    expect(paid).toMatchObject({ baht: hello.pay, earned: hello.pay, chores: { 'airport-hello': '2026-12-31' } });
    if (!paid) throw new Error('not paid');
    expect(choreStatus(hello, paid, completed, '2026-12-31')).toBe('done');
    expect(applyChore(paid, hello, completed, '2026-12-31')).toBeNull();
    expect(applyChore(paid, hello, completed, '2027-01-01')).toMatchObject({ baht: hello.pay * 2 });
  });
});

describe('spending baht', () => {
  const rich: JourneyState = { ...emptyJourney(), baht: 30 };

  it('walks for free and charges the songthaew fare', () => {
    expect(moveTo(rich, 'market', false)).toMatchObject({ place: 'market', baht: 30, visited: ['airport', 'market'] });
    expect(moveTo(rich, 'market', true)).toMatchObject({ place: 'market', baht: 30 - RIDE_FARE });
    expect(moveTo({ ...rich, baht: RIDE_FARE - 1 }, 'market', true)).toBeNull();
    expect(moveTo(rich, 'airport', false)).toBeNull();
  });
});

describe('the gate to Bangkok', () => {
  const doneChores = Object.fromEntries(CHORES.slice(0, GATE_CHORES).map(entry => [entry.id, '2026-12-01']));
  const ready: JourneyState = {
    ...emptyJourney(),
    baht: TRAIN_FARE + 5,
    visited: ['airport', 'old-town', 'market'],
    chores: doneChores,
  };

  it('needs exploring, the fare and Day 15 together', () => {
    expect(evaluateGate(ready, daysUpTo(15)).ready).toBe(true);
    expect(evaluateGate(ready, daysUpTo(14))).toMatchObject({ ready: false, studied: false });
    expect(evaluateGate({ ...ready, baht: TRAIN_FARE - 1 }, daysUpTo(15))).toMatchObject({ ready: false, funded: false });
    expect(evaluateGate({ ...ready, visited: ['airport', 'market'] }, daysUpTo(15))).toMatchObject({
      ready: false,
      explored: false,
    });
    const fewer = Object.fromEntries(Object.entries(doneChores).slice(1));
    expect(evaluateGate({ ...ready, chores: fewer }, daysUpTo(15))).toMatchObject({ ready: false, explored: false });
  });

  it('buys the ticket once and deducts the fare', () => {
    const bought = buyTicket(ready, daysUpTo(15));
    expect(bought).toMatchObject({ baht: 5, ticketBought: true });
    if (!bought) throw new Error('not bought');
    expect(buyTicket({ ...bought, baht: TRAIN_FARE * 2 }, daysUpTo(15))).toBeNull();
    expect(buyTicket(ready, daysUpTo(14))).toBeNull();
  });
});
