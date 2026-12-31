import {
  ArrowRight,
  BookOpen,
  Bus,
  Check,
  Circle,
  Coins,
  Lamp,
  Landmark,
  Lock,
  MapPin,
  MessageCircle,
  Plane,
  Signpost,
  Store,
  TrainFront,
  TreePalm,
  UtensilsCrossed,
  Hotel,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { COURSE_DAYS, courseDayUrl } from '@/features/guidedStudy/coursePlan';
import { buttonPrimary, callout, card } from '@/lib/ui';
import { cn } from '@/lib/utils';
import {
  CITIES,
  type Chore,
  type ChoreType,
  type City,
  type Finale,
  type Gate,
  type Message,
  type Place,
} from './journeyContent';
import type { ChoreStatus, FinaleProgress, GateProgress } from './journeyLogic';
import type { CityId, JourneyState, PlaceId } from './journeyTypes';
import { NongLiMing } from './NongLiMing';

const PLACE_ICONS: Record<PlaceId, LucideIcon> = {
  airport: Plane,
  'old-town': Landmark,
  market: Store,
  station: TrainFront,
  yaowarat: Lamp,
  street: Signpost,
  'bus-stop': Bus,
  hotel: Hotel,
  'beach-road': TreePalm,
};

const CITY_ICONS: Record<CityId, LucideIcon> = {
  'chiang-mai': Plane,
  bangkok: TrainFront,
  pattaya: Bus,
};

type CityState = 'visited' | 'here' | 'next' | 'locked';

const CHORE_ICONS: Record<ChoreType, LucideIcon> = {
  talk: MessageCircle,
  read: BookOpen,
  pay: Coins,
  directions: Signpost,
};

const CHORE_LABELS: Record<ChoreType, string> = {
  talk: 'Talk',
  read: 'Read',
  pay: 'Pay',
  directions: 'Directions',
};

function dayLink(day: number): string {
  const course = COURSE_DAYS.find(entry => entry.day === day);
  return course ? courseDayUrl(course) : '/course';
}

interface Stop {
  id: string;
  name: string;
  status: CityState;
  label: string;
  Icon: LucideIcon;
}

function cityLabel(status: CityState, city: City, ticketBought: boolean): string {
  if (status === 'visited') return 'Visited';
  if (status === 'here') return 'You are here';
  if (status === 'locked') return `Locked. ${city.how}`;
  return ticketBought ? 'Next stop. Ticket ready' : `Next stop. ${city.how}`;
}

function restaurantLabel(status: CityState): string {
  if (status === 'visited') return 'Reunion done';
  if (status === 'next') return 'Final stop. The reunion';
  return 'Locked. The final stop';
}

export function RouteStrip({
  city,
  ticketBought,
  finished,
}: {
  city: CityId;
  ticketBought: boolean;
  finished: boolean;
}) {
  const here = CITIES.findIndex(entry => entry.id === city);
  const cities: Stop[] = CITIES.map((entry, i) => {
    const status: CityState = i < here ? 'visited' : i === here ? 'here' : i === here + 1 ? 'next' : 'locked';
    return { id: entry.id, name: entry.name, status, label: cityLabel(status, entry, ticketBought), Icon: CITY_ICONS[entry.id] };
  });
  const last = CITIES.at(-1);
  const restaurantStatus: CityState = finished ? 'visited' : city === last?.id ? 'next' : 'locked';
  const stops: Stop[] = [
    ...cities,
    {
      id: 'restaurant',
      name: 'The restaurant',
      status: restaurantStatus,
      label: restaurantLabel(restaurantStatus),
      Icon: UtensilsCrossed,
    },
  ];
  return (
    <section aria-labelledby="journey-route" className={cn(card, 'p-5')}>
      <h2 id="journey-route" className="text-xl font-bold">
        The way to Pattaya
      </h2>
      <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stops.map(stop => {
          const Icon = stop.status === 'visited' ? Check : stop.status === 'here' ? MapPin : stop.Icon;
          return (
            <li
              key={stop.id}
              aria-current={stop.status === 'here' ? 'location' : undefined}
              className={cn(
                'relative flex flex-col items-center gap-1 rounded-2xl border p-3 text-center',
                stop.status === 'here' && 'border-primary bg-primary/5',
                (stop.status === 'next' || stop.status === 'visited') && 'border-border',
                stop.status === 'locked' && 'border-dashed border-border text-muted-foreground',
              )}
            >
              {stop.status === 'locked' ? (
                <Lock className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Icon
                  className={cn('h-5 w-5', stop.status === 'visited' ? 'text-success' : 'text-primary')}
                  aria-hidden="true"
                />
              )}
              <span className="font-bold">{stop.name}</span>
              <span className="text-xs text-muted-foreground">{stop.label}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Condition({ met, title, detail, value, max }: { met: boolean; title: string; detail: string; value: number; max: number }) {
  return (
    <li className="space-y-2">
      <div className="flex items-start gap-3">
        {met ? (
          <Check className="mt-0.5 h-5 w-5 shrink-0 text-success" role="img" aria-label="Done" />
        ) : (
          <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" role="img" aria-label="Not yet" />
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{title}</span>
          <span className="block text-xs text-muted-foreground">{detail}</span>
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={title}
        aria-valuenow={Math.min(value, max)}
        aria-valuemin={0}
        aria-valuemax={max}
        className="ml-8 h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn('h-full rounded-full', met ? 'bg-success' : 'bg-primary')}
          style={{ width: `${String(Math.min(100, (value / max) * 100))}%` }}
        />
      </div>
    </li>
  );
}

export function GatePanel({
  cityName,
  info,
  gate,
  ticketBought,
  buying,
  error,
  onBuy,
  onBoard,
}: {
  cityName: string;
  info: Gate;
  gate: GateProgress;
  ticketBought: boolean;
  buying: boolean;
  error: boolean;
  onBuy: () => void;
  onBoard: (() => void) | null;
}) {
  const next = CITIES.find(entry => entry.id === info.to)?.name ?? info.to;
  const Icon = info.to === 'pattaya' ? Bus : TrainFront;
  return (
    <section aria-labelledby="journey-gate" className={cn(card, 'p-5')}>
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
        <h2 id="journey-gate" className="text-xl font-bold">
          {info.title}
        </h2>
      </div>
      {ticketBought ? (
        <div className={cn(callout, 'mt-4 space-y-3 p-4')}>
          <p className="font-semibold">{info.bought}</p>
          <p className="text-sm text-muted-foreground">{`${next} is the next stop.`}</p>
          {onBoard && (
            <button type="button" className={buttonPrimary} onClick={onBoard}>
              <Icon className="h-4 w-4" />
              {info.board}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted-foreground">You need all three to buy the ticket.</p>
          <ul className="mt-4 space-y-4">
            <Condition
              met={gate.explored}
              title={`Explore ${cityName}`}
              detail={`Places visited: ${String(gate.places)} of ${String(gate.placesNeeded)}. Different jobs done: ${String(gate.chores)} of ${String(gate.choresNeeded)}.`}
              value={Math.min(gate.places, gate.placesNeeded) + Math.min(gate.chores, gate.choresNeeded)}
              max={gate.placesNeeded + gate.choresNeeded}
            />
            <Condition
              met={gate.funded}
              title={`Save ${gate.fare.toLocaleString('en-US')} baht`}
              detail={`You have ${gate.baht.toLocaleString('en-US')} baht.`}
              value={gate.baht}
              max={gate.fare}
            />
            <Condition
              met={gate.studied}
              title={`Finish Day ${String(gate.day)} of the course`}
              detail={gate.studied ? 'Done.' : 'Keep going with your daily lessons.'}
              value={gate.studied ? 1 : 0}
              max={1}
            />
          </ul>
          {gate.costs.length > 1 && (
            <ul className="mt-4 space-y-1 rounded-2xl bg-muted/60 p-3 text-sm" aria-label="What you are paying for">
              {gate.costs.map(cost => (
                <li key={cost.label} className="flex justify-between gap-3">
                  <span>{cost.label}</span>
                  <span className="font-semibold">{cost.baht.toLocaleString('en-US')} baht</span>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className={cn(buttonPrimary, 'mt-5 w-full')} disabled={!gate.ready || buying} onClick={onBuy}>
            <Icon className="h-4 w-4" />
            {buying ? 'Buying…' : `${info.buy} (${gate.fare.toLocaleString('en-US')} baht)`}
          </button>
          {error && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              The ticket could not be bought. Please try again.
            </p>
          )}
        </>
      )}
    </section>
  );
}

export function FinalePanel({
  cityName,
  info,
  finale,
  finished,
  onGo,
}: {
  cityName: string;
  info: Finale;
  finale: FinaleProgress;
  finished: boolean;
  onGo: () => void;
}) {
  return (
    <section aria-labelledby="journey-finale" className={cn(card, 'p-5')}>
      <div className="flex items-center gap-2">
        <UtensilsCrossed className="h-5 w-5 text-primary" aria-hidden="true" />
        <h2 id="journey-finale" className="text-xl font-bold">
          {info.title}
        </h2>
      </div>
      {finished ? (
        <p className={cn(callout, 'mt-4 p-4 text-sm font-semibold')}>
          Journey complete! Nong LiMing’s family is happy to see you any time.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted-foreground">
            You need both to meet Nong LiMing at his family restaurant.
          </p>
          <ul className="mt-4 space-y-4">
            <Condition
              met={finale.explored}
              title={`Explore ${cityName}`}
              detail={`Places visited: ${String(finale.places)} of ${String(finale.placesNeeded)}. Different jobs done: ${String(finale.chores)} of ${String(finale.choresNeeded)}.`}
              value={Math.min(finale.places, finale.placesNeeded) + Math.min(finale.chores, finale.choresNeeded)}
              max={finale.placesNeeded + finale.choresNeeded}
            />
            <Condition
              met={finale.studied}
              title={`Finish Day ${String(finale.day)} of the course`}
              detail={finale.studied ? 'Done.' : 'Keep going with your daily lessons.'}
              value={finale.studied ? 1 : 0}
              max={1}
            />
          </ul>
        </>
      )}
      <button
        type="button"
        className={cn(buttonPrimary, 'mt-5 w-full')}
        disabled={!finished && !finale.ready}
        onClick={onGo}
      >
        <UtensilsCrossed className="h-4 w-4" />
        {finished ? info.again : info.go}
        <ArrowRight className="h-4 w-4" />
      </button>
    </section>
  );
}

export function MessagesPanel({ messages }: { messages: Message[] }) {
  return (
    <section aria-labelledby="journey-messages" className="rounded-[2rem] border-4 border-foreground/10 bg-card p-4">
      <div className="flex items-center gap-3 border-b border-border pb-3">
        <NongLiMing outfit="guide" className="h-11 w-11 shrink-0" />
        <div className="min-w-0">
          <h2 id="journey-messages" className="font-bold leading-tight">
            Nong LiMing
          </h2>
          <p className="text-xs text-muted-foreground">Your friend in Pattaya</p>
        </div>
      </div>
      {messages.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">No messages yet.</p>
      ) : (
        <ul className="mt-3 space-y-3" aria-label="Messages">
          {messages.map(message => (
            <li key={message.id} className="max-w-[92%] rounded-2xl rounded-tl-md bg-muted px-4 py-3 text-sm leading-relaxed">
              <p>{message.text}</p>
              {message.phrase && (
                <p className="mt-2 rounded-xl bg-card px-3 py-2">
                  <span lang="th" className="text-lg font-bold">
                    {message.phrase.thai}
                  </span>{' '}
                  <span className="font-semibold">{message.phrase.rom}</span>
                  <span className="text-muted-foreground">: {message.phrase.en}</span>
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PlaceSwitcher({
  city,
  places,
  state,
  onPick,
}: {
  city: City;
  places: Place[];
  state: JourneyState;
  onPick: (place: PlaceId) => void;
}) {
  return (
    <nav aria-label={`Places in ${city.name}`} className="grid grid-cols-3 gap-2">
      {places.map(place => {
        const Icon = PLACE_ICONS[place.id];
        const here = state.place === place.id;
        const visited = state.visited.includes(place.id);
        return (
          <button
            key={place.id}
            type="button"
            aria-current={here ? 'location' : undefined}
            onClick={() => {
              onPick(place.id);
            }}
            className={cn(
              'flex flex-col items-center gap-1 rounded-2xl border p-3 text-center transition-colors',
              here ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary',
            )}
          >
            <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
            <span className="text-sm font-bold">{place.name}</span>
            <span className="text-xs text-muted-foreground">
              {here ? 'You are here' : visited ? 'Visited' : 'Not visited yet'}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export function ChoreList({
  chores,
  statuses,
  onStart,
}: {
  chores: Chore[];
  statuses: ReadonlyMap<string, ChoreStatus>;
  onStart: (chore: Chore) => void;
}) {
  return (
    <ul className="space-y-2">
      {chores.map(chore => {
        const status = statuses.get(chore.id) ?? 'locked';
        const Icon = CHORE_ICONS[chore.type];
        return (
          <li
            key={chore.id}
            className={cn(
              'flex items-center gap-3 rounded-2xl border p-3',
              status === 'locked' ? 'border-dashed border-border' : 'border-border bg-card',
            )}
          >
            <span
              className={cn(
                'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
                status === 'locked' ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary',
              )}
            >
              {status === 'locked' ? <Lock className="h-5 w-5" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn('block text-sm font-semibold', status === 'done' && 'text-muted-foreground')}>
                {chore.title}
              </span>
              <span className="block text-xs text-muted-foreground">
                {CHORE_LABELS[chore.type]} · {chore.pay} baht
                {status === 'done' && ' · Done today. Come back tomorrow.'}
              </span>
            </span>
            {status === 'ready' && (
              <button
                type="button"
                className="shrink-0 rounded-xl bg-primary/10 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/15"
                onClick={() => {
                  onStart(chore);
                }}
                aria-label={`Start: ${chore.title}`}
              >
                Start
              </button>
            )}
            {status === 'done' && <Check className="h-5 w-5 shrink-0 text-success" role="img" aria-label="Done today" />}
            {status === 'locked' && (
              <Link
                to={dayLink(chore.requiresDay)}
                className="shrink-0 rounded-xl px-2 py-2 text-xs font-semibold text-primary hover:bg-primary/10"
              >
                Unlocks after Day {chore.requiresDay}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
