import { COURSE_DAYS } from '@/features/guidedStudy/coursePlan';
import { dayStatus } from '@/features/guidedStudy/courseProgress';
import type { MissionProgress } from '@/features/guidedStudy/missionTypes';
import {
  CHORES,
  CITIES,
  MESSAGES,
  PLACES,
  type Chore,
  type City,
  type Cost,
  type Message,
  type Milestone,
  type Place,
} from './journeyContent';
import { CITY_IDS, PLACE_CITY, type CityId, type JourneyState, type PlaceId } from './journeyTypes';

export type ChoreStatus = 'locked' | 'ready' | 'done';

export interface ExploreProgress {
  places: number;
  placesNeeded: number;
  chores: number;
  choresNeeded: number;
  explored: boolean;
}

export interface FinaleProgress extends ExploreProgress {
  day: number;
  studied: boolean;
  ready: boolean;
}

export interface GateProgress extends ExploreProgress {
  baht: number;
  fare: number;
  costs: Cost[];
  funded: boolean;
  day: number;
  studied: boolean;
  ready: boolean;
}

export function cityOf(id: CityId): City {
  return CITIES.find(city => city.id === id) ?? CITIES[0];
}

export function cityPlaces(id: CityId): Place[] {
  return PLACES.filter(place => PLACE_CITY[place.id] === id);
}

export function cityChores(id: CityId): Chore[] {
  const places = new Set(cityPlaces(id).map(place => place.id));
  return CHORES.filter(chore => places.has(chore.place));
}

export function gateFare(costs: readonly Cost[]): number {
  return costs.reduce((total, cost) => total + cost.baht, 0);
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
  if (state.place === place || !cityPlaces(state.city).some(entry => entry.id === place)) return null;
  const option = cityOf(state.city).ride;
  if (ride && !option) return null;
  const fare = ride && option ? option.fare : 0;
  if (state.baht < fare) return null;
  return {
    ...state,
    place,
    baht: state.baht - fare,
    visited: state.visited.includes(place) ? state.visited : [...state.visited, place],
  };
}

export function doneChoreCount(state: JourneyState, city?: CityId): number {
  return (city ? cityChores(city) : CHORES).filter(chore => chore.id in state.chores).length;
}

function exploreProgress(state: JourneyState, choresNeeded: number): ExploreProgress {
  const all = cityPlaces(state.city);
  const places = all.filter(place => state.visited.includes(place.id)).length;
  const chores = doneChoreCount(state, state.city);
  return {
    places,
    placesNeeded: all.length,
    chores,
    choresNeeded,
    explored: places === all.length && chores >= choresNeeded,
  };
}

export function evaluateGate(state: JourneyState, completed: ReadonlySet<number>): GateProgress | null {
  const gate = cityOf(state.city).gate;
  if (!gate) return null;
  const explore = exploreProgress(state, gate.chores);
  const { explored } = explore;
  const fare = gateFare(gate.costs);
  const funded = state.baht >= fare;
  const studied = completed.has(gate.day);
  return {
    ...explore,
    baht: state.baht,
    fare,
    costs: gate.costs,
    funded,
    day: gate.day,
    studied,
    ready: explored && funded && studied && !state.ticketBought,
  };
}

export function buyTicket(state: JourneyState, completed: ReadonlySet<number>): JourneyState | null {
  const gate = evaluateGate(state, completed);
  if (!gate?.ready) return null;
  return { ...state, baht: state.baht - gate.fare, ticketBought: true };
}

export function canBoard(state: JourneyState): boolean {
  const gate = cityOf(state.city).gate;
  return state.ticketBought && gate !== undefined && cityPlaces(gate.to).length > 0;
}

export function board(state: JourneyState): JourneyState | null {
  const gate = cityOf(state.city).gate;
  const arrival = gate ? cityPlaces(gate.to).at(0) : undefined;
  if (!canBoard(state) || !gate || !arrival) return null;
  return {
    ...state,
    city: gate.to,
    place: arrival.id,
    ticketBought: false,
    visited: state.visited.includes(arrival.id) ? state.visited : [...state.visited, arrival.id],
  };
}

export function evaluateFinale(state: JourneyState, completed: ReadonlySet<number>): FinaleProgress | null {
  const finale = cityOf(state.city).finale;
  if (!finale) return null;
  const explore = exploreProgress(state, finale.chores);
  const studied = completed.has(finale.day);
  return { ...explore, day: finale.day, studied, ready: explore.explored && studied };
}

export function finishJourney(state: JourneyState, completed: ReadonlySet<number>, now: number): JourneyState | null {
  if (state.finishedAt !== undefined || !evaluateFinale(state, completed)?.ready) return null;
  return { ...state, finishedAt: now };
}

export function citiesVisited(state: JourneyState): number {
  return new Set(state.visited.map(place => PLACE_CITY[place])).size;
}

function hasReached(state: JourneyState, city: CityId): boolean {
  return CITY_IDS.indexOf(state.city) >= CITY_IDS.indexOf(city);
}

export function seePrologue(state: JourneyState): JourneyState | null {
  return state.prologueSeen ? null : { ...state, prologueSeen: true };
}

export function reachedMilestones(state: JourneyState, completed: ReadonlySet<number>): Set<Milestone> {
  const inChiangMai = state.city === 'chiang-mai';
  const inBangkok = state.city === 'bangkok';
  const gate = inBangkok ? evaluateGate(state, completed) : null;
  const inPattaya = state.city === 'pattaya';
  const finished = state.finishedAt !== undefined;
  const reached: [Milestone, boolean][] = [
    ['prologue', state.prologueSeen],
    ['first-chore', doneChoreCount(state) > 0],
    ['hundred', state.earned >= 100],
    ['explored', cityPlaces('chiang-mai').every(place => state.visited.includes(place.id))],
    ['day-15', completed.has(15)],
    ['ticket', !inChiangMai || state.ticketBought],
    ['bangkok', hasReached(state, 'bangkok')],
    ['yaowarat', hasReached(state, 'bangkok') && state.visited.includes('yaowarat')],
    ['day-30', hasReached(state, 'bangkok') && completed.has(30)],
    [
      'bangkok-ready',
      inPattaya || (inBangkok && (state.ticketBought || (gate?.explored === true && gate.studied))),
    ],
    ['bus-ticket', inPattaya || (inBangkok && state.ticketBought)],
    ['pattaya', inPattaya],
    ['hotel', inPattaya && state.visited.includes('hotel')],
    ['day-40', inPattaya && completed.has(40)],
    ['pattaya-ready', inPattaya && (finished || evaluateFinale(state, completed)?.ready === true)],
    ['reunion', finished],
  ];
  return new Set(reached.filter(([, met]) => met).map(([id]) => id));
}

export function unlockedMessages(state: JourneyState, completed: ReadonlySet<number>): Message[] {
  const reached = reachedMilestones(state, completed);
  return MESSAGES.filter(message => reached.has(message.id));
}
