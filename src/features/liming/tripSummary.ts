import { CITIES } from '@/features/journey/journeyContent';
import { choreStatus, cityChores } from '@/features/journey/journeyLogic';
import { emptyJourney, type JourneyState } from '@/features/journey/journeyTypes';

export interface TripSummary {
  started: boolean;
  city: string;
  baht: number;
  jobsDone: number;
  jobsReady: number;
}

function cityName(id: unknown): string {
  if (typeof id !== 'string' || !id) return 'Chiang Mai';
  const known = CITIES.find(city => city.id === id);
  if (known) return known.name;
  return id
    .split('-')
    .filter(Boolean)
    .map(part => part[0].toUpperCase() + part.slice(1))
    .join(' ');
}

const amount = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);

function choresOf(value: unknown): Record<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  );
}

export function tripSummary(row: object | undefined, completed: ReadonlySet<number>, today: string): TripSummary {
  const raw = (row ?? {}) as Record<string, unknown>;
  const chores = choresOf(raw.chores);
  const state: JourneyState = { ...emptyJourney(), chores };
  const city = CITIES.find(entry => entry.id === (raw.city ?? state.city));
  return {
    started: raw.prologueSeen === true,
    city: cityName(raw.city),
    baht: amount(raw.baht),
    jobsDone: Object.keys(chores).length,
    jobsReady: city
      ? cityChores(city.id).filter(chore => choreStatus(chore, state, completed, today) === 'ready').length
      : 0,
  };
}
