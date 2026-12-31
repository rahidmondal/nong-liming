export const JOURNEY_ID = 'journey';

export const PLACE_IDS = [
  'airport',
  'old-town',
  'market',
  'station',
  'yaowarat',
  'street',
  'bus-stop',
  'hotel',
  'beach-road',
] as const;
export type PlaceId = (typeof PLACE_IDS)[number];

export const CITY_IDS = ['chiang-mai', 'bangkok', 'pattaya'] as const;
export type CityId = (typeof CITY_IDS)[number];

export const PLACE_CITY: Record<PlaceId, CityId> = {
  airport: 'chiang-mai',
  'old-town': 'chiang-mai',
  market: 'chiang-mai',
  station: 'bangkok',
  yaowarat: 'bangkok',
  street: 'bangkok',
  'bus-stop': 'pattaya',
  hotel: 'pattaya',
  'beach-road': 'pattaya',
};

export interface JourneyState {
  id: typeof JOURNEY_ID;
  city: CityId;
  place: PlaceId;
  baht: number;
  earned: number;
  visited: PlaceId[];
  chores: Record<string, string>;
  prologueSeen: boolean;
  ticketBought: boolean;
  finishedAt?: number;
  updatedAt: number;
}

export function emptyJourney(now = Date.now()): JourneyState {
  return {
    id: JOURNEY_ID,
    city: 'chiang-mai',
    place: 'airport',
    baht: 0,
    earned: 0,
    visited: ['airport'],
    chores: {},
    prologueSeen: false,
    ticketBought: false,
    updatedAt: now,
  };
}

const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const dateKey = (v: unknown) =>
  typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  Number.isFinite(new Date(v).getTime()) &&
  new Date(v).toISOString().slice(0, 10) === v;

export function isJourneyState(row: Record<string, unknown>): boolean {
  const chores = row.chores;
  return (
    row.id === JOURNEY_ID &&
    CITY_IDS.includes(row.city as CityId) &&
    PLACE_IDS.includes(row.place as PlaceId) &&
    PLACE_CITY[row.place as PlaceId] === row.city &&
    count(row.baht) &&
    count(row.earned) &&
    Array.isArray(row.visited) &&
    row.visited.every(place => PLACE_IDS.includes(place as PlaceId)) &&
    typeof chores === 'object' &&
    chores !== null &&
    !Array.isArray(chores) &&
    Object.values(chores).every(dateKey) &&
    typeof row.prologueSeen === 'boolean' &&
    typeof row.ticketBought === 'boolean' &&
    (row.finishedAt === undefined || count(row.finishedAt)) &&
    count(row.updatedAt)
  );
}
