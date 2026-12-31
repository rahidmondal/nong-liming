import { COURSE_DAYS } from '@/features/guidedStudy/coursePlan';
import { dayStatus } from '@/features/guidedStudy/courseProgress';
import type { MissionProgress } from '@/features/guidedStudy/missionTypes';
import {
  CHORES,
  GATE_CHORES,
  GATE_DAY,
  MESSAGES,
  PLACES,
  RIDE_FARE,
  TRAIN_FARE,
  type Chore,
  type Message,
  type Milestone,
} from './journeyContent';
import type { JourneyState, PlaceId } from './journeyTypes';

export type ChoreStatus = 'locked' | 'ready' | 'done';

export interface GateProgress {
  places: number;
  placesNeeded: number;
  chores: number;
  choresNeeded: number;
  explored: boolean;
  baht: number;
  fare: number;
  funded: boolean;
  day: number;
  studied: boolean;
  ready: boolean;
}

export function completedDays(progress: MissionProgress[]): Set<number> {
  return new Set(COURSE_DAYS.filter(day => dayStatus(day, progress) === 'done').map(day => day.day));
}

export function choreStatus(
  chore: Chore,
  state: JourneyState,
  completed: ReadonlySet<number>,
  today: string,
): ChoreStatus {
  if (!completed.has(chore.requiresDay)) return 'locked';
  return state.chores[chore.id] === today ? 'done' : 'ready';
}

export function applyChore(
  state: JourneyState,
  chore: Chore,
  completed: ReadonlySet<number>,
  today: string,
): JourneyState | null {
  if (choreStatus(chore, state, completed, today) !== 'ready') return null;
  return {
    ...state,
    baht: state.baht + chore.pay,
    earned: state.earned + chore.pay,
    chores: { ...state.chores, [chore.id]: today },
  };
}

export function moveTo(state: JourneyState, place: PlaceId, ride: boolean): JourneyState | null {
  if (state.place === place) return null;
  const fare = ride ? RIDE_FARE : 0;
  if (state.baht < fare) return null;
  return {
    ...state,
    place,
    baht: state.baht - fare,
    visited: state.visited.includes(place) ? state.visited : [...state.visited, place],
  };
}

export function doneChoreCount(state: JourneyState): number {
  return CHORES.filter(chore => chore.id in state.chores).length;
}

export function evaluateGate(state: JourneyState, completed: ReadonlySet<number>): GateProgress {
  const places = PLACES.filter(place => state.visited.includes(place.id)).length;
  const chores = doneChoreCount(state);
  const explored = places === PLACES.length && chores >= GATE_CHORES;
  const funded = state.baht >= TRAIN_FARE;
  const studied = completed.has(GATE_DAY);
  return {
    places,
    placesNeeded: PLACES.length,
    chores,
    choresNeeded: GATE_CHORES,
    explored,
    baht: state.baht,
    fare: TRAIN_FARE,
    funded,
    day: GATE_DAY,
    studied,
    ready: explored && funded && studied && !state.ticketBought,
  };
}

export function buyTicket(state: JourneyState, completed: ReadonlySet<number>): JourneyState | null {
  if (!evaluateGate(state, completed).ready) return null;
  return { ...state, baht: state.baht - TRAIN_FARE, ticketBought: true };
}

export function seePrologue(state: JourneyState): JourneyState | null {
  return state.prologueSeen ? null : { ...state, prologueSeen: true };
}

export function reachedMilestones(state: JourneyState, completed: ReadonlySet<number>): Set<Milestone> {
  const reached: [Milestone, boolean][] = [
    ['prologue', state.prologueSeen],
    ['first-chore', doneChoreCount(state) > 0],
    ['hundred', state.earned >= 100],
    ['explored', PLACES.every(place => state.visited.includes(place.id))],
    ['day-15', completed.has(GATE_DAY)],
    ['ticket', state.ticketBought],
  ];
  return new Set(reached.filter(([, met]) => met).map(([id]) => id));
}

export function unlockedMessages(state: JourneyState, completed: ReadonlySet<number>): Message[] {
  const reached = reachedMilestones(state, completed);
  return MESSAGES.filter(message => reached.has(message.id));
}
