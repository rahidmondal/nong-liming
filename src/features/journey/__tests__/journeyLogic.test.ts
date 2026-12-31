import { describe, expect, it } from 'vitest';
import type { MissionProgress } from '@/features/guidedStudy/missionTypes';
import { CHORES, type Chore } from '../journeyContent';
import {
  applyChore,
  board,
  buyTicket,
  choreStatus,
  cityChores,
  completedDays,
  evaluateGate,
  moveTo,
  reachedMilestones,
} from '../journeyLogic';
import { emptyJourney, isJourneyState, type JourneyState } from '../journeyTypes';

const RIDE_FARE = 20;
const TRAIN_FARE = 900;
const BUS_AND_GIFT = 1200;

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
    expect(moveTo(rich, 'yaowarat', false)).toBeNull();
  });
});

describe('the gate to Bangkok', () => {
  const doneChores = Object.fromEntries(CHORES.slice(0, 6).map(entry => [entry.id, '2026-12-01']));
  const ready: JourneyState = {
    ...emptyJourney(),
    baht: TRAIN_FARE + 5,
    visited: ['airport', 'old-town', 'market'],
    chores: doneChores,
  };

  it('needs exploring, the fare and Day 15 together', () => {
    expect(evaluateGate(ready, daysUpTo(15))?.ready).toBe(true);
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

describe('the train to Bangkok', () => {
  const chapterOne: JourneyState = {
    ...emptyJourney(1),
    prologueSeen: true,
    baht: 40,
    earned: 940,
    visited: ['airport', 'old-town', 'market'],
    place: 'market',
    chores: { 'airport-hello': '2026-12-30' },
    ticketBought: true,
  };

  it('boards only with a ticket and arrives at the Bangkok station', () => {
    expect(board({ ...chapterOne, ticketBought: false })).toBeNull();
    const arrived = board(chapterOne);
    expect(arrived).toMatchObject({
      city: 'bangkok',
      place: 'station',
      ticketBought: false,
      baht: 40,
      visited: ['airport', 'old-town', 'market', 'station'],
    });
    if (!arrived) throw new Error('not boarded');
    expect(board(arrived)).toBeNull();
    expect(isJourneyState({ ...arrived })).toBe(true);
    expect(reachedMilestones(arrived, daysUpTo(15))).toContain('ticket');
  });

  it('keeps a saved chapter 1 row valid and rejects a place in the wrong city', () => {
    expect(isJourneyState({ ...chapterOne })).toBe(true);
    expect(isJourneyState({ ...chapterOne, place: 'station' })).toBe(false);
    expect(isJourneyState({ ...chapterOne, city: 'pattaya' })).toBe(false);
  });
});

describe('the gate to Pattaya', () => {
  const bangkokChores = cityChores('bangkok');
  const ready: JourneyState = {
    ...emptyJourney(),
    city: 'bangkok',
    place: 'street',
    baht: BUS_AND_GIFT,
    visited: ['airport', 'old-town', 'market', 'station', 'yaowarat', 'street'],
    chores: {
      ...Object.fromEntries(CHORES.slice(0, 6).map(entry => [entry.id, '2026-12-01'])),
      ...Object.fromEntries(bangkokChores.slice(0, 6).map(entry => [entry.id, '2026-12-20'])),
    },
  };

  it('opens a Bangkok chore only after its course day', () => {
    const lost = chore('station-lost');
    expect(bangkokChores).toContain(lost);
    expect(choreStatus(lost, ready, daysUpTo(21), '2026-12-31')).toBe('locked');
    expect(applyChore(ready, lost, daysUpTo(22), '2026-12-31')).toMatchObject({ baht: BUS_AND_GIFT + lost.pay });
  });

  it('counts only Bangkok places and jobs, and needs Day 35 and the full price', () => {
    expect(evaluateGate(ready, daysUpTo(35))).toMatchObject({ ready: true, fare: BUS_AND_GIFT, choresNeeded: 6 });
    expect(evaluateGate(ready, daysUpTo(34))).toMatchObject({ ready: false, studied: false });
    expect(evaluateGate({ ...ready, baht: BUS_AND_GIFT - 1 }, daysUpTo(35))).toMatchObject({ funded: false });
    expect(evaluateGate({ ...ready, visited: ['station', 'street'] }, daysUpTo(35))).toMatchObject({ explored: false });
    const chiangMaiOnly = Object.fromEntries(CHORES.slice(0, 6).map(entry => [entry.id, '2026-12-01']));
    expect(evaluateGate({ ...ready, chores: chiangMaiOnly }, daysUpTo(35))).toMatchObject({ chores: 0, explored: false });
  });

  it('buys the bus ticket and gift once, and goes no further yet', () => {
    const bought = buyTicket(ready, daysUpTo(35));
    expect(bought).toMatchObject({ baht: 0, ticketBought: true, city: 'bangkok' });
    if (!bought) throw new Error('not bought');
    expect(buyTicket({ ...bought, baht: BUS_AND_GIFT }, daysUpTo(35))).toBeNull();
    expect(board(bought)).toBeNull();
    expect(reachedMilestones(bought, daysUpTo(35))).toContain('bus-ticket');
  });
});
