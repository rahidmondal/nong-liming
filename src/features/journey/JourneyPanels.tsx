import {
  ArrowRight,
  BookOpen,
  Bus,
  Check,
  Circle,
  Coins,
  Landmark,
  Lock,
  MapPin,
  MessageCircle,
  Plane,
  Signpost,
  Store,
  TrainFront,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { COURSE_DAYS, courseDayUrl } from '@/features/guidedStudy/coursePlan';
import { buttonPrimary, buttonSoft, callout, card } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { CITIES, PLACES, type Chore, type ChoreType, type Message } from './journeyContent';
import type { ChoreStatus, GateProgress } from './journeyLogic';
import type { JourneyState, PlaceId } from './journeyTypes';
import { NongLiMing } from './NongLiMing';

const PLACE_ICONS: Record<PlaceId, LucideIcon> = {
  airport: Plane,
  'old-town': Landmark,
  market: Store,
};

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

export function RouteStrip({ ticketBought }: { ticketBought: boolean }) {
  return (
    <section aria-labelledby="journey-route" className={cn(card, 'p-5')}>
      <h2 id="journey-route" className="text-xl font-bold">
        The way to Pattaya
      </h2>
      <ol className="mt-4 grid grid-cols-3 gap-2">
        {CITIES.map((city, i) => {
          const status = i === 0 ? 'here' : i === 1 ? 'next' : 'locked';
          const Icon = i === 0 ? MapPin : i === 1 ? TrainFront : Bus;
          return (
            <li
              key={city.id}
              className={cn(
                'relative flex flex-col items-center gap-1 rounded-2xl border p-3 text-center',
                status === 'here' && 'border-primary bg-primary/5',
                status === 'next' && 'border-border',
                status === 'locked' && 'border-dashed border-border text-muted-foreground',
              )}
            >
              {status === 'locked' ? (
                <Lock className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
              )}
              <span className="font-bold">{city.name}</span>
              <span className="text-xs text-muted-foreground">
                {status === 'here'
                  ? 'You are here'
                  : status === 'next'
                    ? ticketBought
                      ? 'Next stop. Ticket ready'
                      : `Next stop. ${city.how}`
                    : `Locked. ${city.how}`}
              </span>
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
  gate,
  ticketBought,
  buying,
  error,
  onBuy,
}: {
  gate: GateProgress;
  ticketBought: boolean;
  buying: boolean;
  error: boolean;
  onBuy: () => void;
}) {
  return (
    <section aria-labelledby="journey-gate" className={cn(card, 'p-5')}>
      <div className="flex items-center gap-2">
        <TrainFront className="h-5 w-5 text-primary" aria-hidden="true" />
        <h2 id="journey-gate" className="text-xl font-bold">
          Ticket to Bangkok
        </h2>
      </div>
      {ticketBought ? (
        <div className={cn(callout, 'mt-4 space-y-3 p-4')}>
          <p className="font-semibold">You have your overnight train ticket!</p>
          <p className="text-sm text-muted-foreground">
            Bangkok is the next stop. It opens in the next update. Until then, take a first look at a Bangkok street.
          </p>
          <Link to="/street" className={buttonSoft}>
            Preview the Bangkok street
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted-foreground">You need all three to buy the overnight train ticket.</p>
          <ul className="mt-4 space-y-4">
            <Condition
              met={gate.explored}
              title="Explore Chiang Mai"
              detail={`Places visited: ${String(gate.places)} of ${String(gate.placesNeeded)}. Different jobs done: ${String(gate.chores)} of ${String(gate.choresNeeded)}.`}
              value={Math.min(gate.places, gate.placesNeeded) + Math.min(gate.chores, gate.choresNeeded)}
              max={gate.placesNeeded + gate.choresNeeded}
            />
            <Condition
              met={gate.funded}
              title={`Save ${String(gate.fare)} baht`}
              detail={`You have ${String(gate.baht)} baht.`}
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
          <button type="button" className={cn(buttonPrimary, 'mt-5 w-full')} disabled={!gate.ready || buying} onClick={onBuy}>
            <TrainFront className="h-4 w-4" />
            {buying ? 'Buying…' : `Buy the overnight train ticket (${String(gate.fare)} baht)`}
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
  state,
  onPick,
}: {
  state: JourneyState;
  onPick: (place: PlaceId) => void;
}) {
  return (
    <nav aria-label="Places in Chiang Mai" className="grid grid-cols-3 gap-2">
      {PLACES.map(place => {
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
