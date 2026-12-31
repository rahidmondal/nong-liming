import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpenText, Coins, Footprints, Truck } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Dialog } from '@/components/Dialog';
import { Page, PageHeader } from '@/components/Page';
import { STREET_SIGNS } from '@/features/street/streetContent';
import { knownItemIds, readText, type Reading } from '@/features/street/thaiReading';
import { useLocalDateKey } from '@/hooks/useLocalDateKey';
import { db } from '@/lib/db';
import { localDateKey } from '@/lib/local-date';
import { buttonPrimary, buttonSecondary, card } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { ChoreDialog } from './ChoreDialog';
import { PLACES, PROLOGUE_PANELS, type Chore, type SignText } from './journeyContent';
import {
  applyChore,
  board,
  buyTicket,
  canBoard,
  choreStatus,
  citiesVisited,
  cityChores,
  cityOf,
  cityPlaces,
  completedDays,
  doneChoreCount,
  evaluateFinale,
  evaluateGate,
  finishJourney,
  moveTo,
  seePrologue,
  unlockedMessages,
  type ChoreStatus,
} from './journeyLogic';
import { ChoreList, FinalePanel, GatePanel, MessagesPanel, PlaceSwitcher, RouteStrip } from './JourneyPanels';
import { buildQuestions, type ChoreQuestion } from './journeyQuestions';
import { changeJourney } from './journeyRepository';
import { emptyJourney, JOURNEY_ID, type JourneyState, type PlaceId } from './journeyTypes';
import { NongLiMing } from './NongLiMing';
import { PlaceScene } from './PlaceScene';
import { Prologue } from './Prologue';
import { Reunion } from './Reunion';
import { StreetStop } from './StreetStop';

const SIGNS: SignText[] = [
  ...new Map<string, SignText>(
    [...STREET_SIGNS, ...PLACES.flatMap(place => place.signs.map(entry => entry.sign))].map(sign => [sign.id, sign]),
  ).values(),
];

interface ActiveChore {
  chore: Chore;
  questions: ChoreQuestion[];
}

export function JourneyPage() {
  const today = useLocalDateKey();
  const data = useLiveQuery(async () => {
    try {
      const [journey, progress, letters] = await Promise.all([
        db.journey.get(JOURNEY_ID),
        db.missionProgress.toArray(),
        db.itemMemory.where('id').startsWith('sym:').toArray(),
      ]);
      return { journey: journey ?? emptyJourney(), progress, letters, error: false };
    } catch {
      return { journey: emptyJourney(), progress: [], letters: [], error: true };
    }
  });
  const [latest, setLatest] = useState<JourneyState | null>(null);
  const stored = data?.journey ?? emptyJourney();
  const state = latest && latest.updatedAt > stored.updatedAt ? latest : stored;
  const completed = useMemo(() => completedDays(data?.progress ?? []), [data?.progress]);
  const known = useMemo(() => knownItemIds(data?.letters ?? []), [data?.letters]);
  const introduced = useMemo(() => new Set((data?.letters ?? []).map(row => row.id)), [data?.letters]);
  const readings = useMemo(
    () => new Map<string, Reading>(SIGNS.map(sign => [sign.id, readText(sign.thai, known)])),
    [known],
  );
  const [replay, setReplay] = useState(false);
  const [active, setActive] = useState<ActiveChore | null>(null);
  const [travelTo, setTravelTo] = useState<PlaceId | null>(null);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [boarding, setBoarding] = useState(false);
  const [reunion, setReunion] = useState(false);
  const lock = useRef(false);
  const choresHeading = useRef<HTMLHeadingElement>(null);
  const placeHeading = useRef<HTMLHeadingElement>(null);

  const city = cityOf(state.city);
  const places = cityPlaces(city.id);
  const place = places.find(entry => entry.id === state.place) ?? places[0];
  const placeChores = cityChores(city.id).filter(chore => chore.place === place.id);
  const statuses = new Map<string, ChoreStatus>(
    placeChores.map(chore => [chore.id, choreStatus(chore, state, completed, today)]),
  );
  const gate = evaluateGate(state, completed);
  const finale = evaluateFinale(state, completed);
  const finished = state.finishedAt !== undefined;
  const messages = unlockedMessages(state, completed);
  const destination = places.find(entry => entry.id === travelTo) ?? null;
  const ride = city.ride;

  const save = async (change: Parameters<typeof changeJourney>[0]) => {
    setSaveError(false);
    try {
      const saved = await changeJourney(change);
      if (saved) setLatest(saved);
      return saved;
    } catch {
      setSaveError(true);
      return null;
    }
  };

  const finishPrologue = async () => {
    setReplay(false);
    if (!state.prologueSeen) await save(seePrologue);
  };

  const travel = async (ride: boolean) => {
    if (!travelTo || lock.current) return;
    lock.current = true;
    try {
      if (await save(current => moveTo(current, travelTo, ride))) setTravelTo(null);
    } finally {
      lock.current = false;
    }
  };

  const buy = async () => {
    if (lock.current) return;
    lock.current = true;
    setBuying(true);
    setBuyError(false);
    try {
      const saved = await changeJourney(current => buyTicket(current, completed));
      if (!saved) setBuyError(true);
    } catch {
      setBuyError(true);
    } finally {
      lock.current = false;
      setBuying(false);
    }
  };

  const finishBoarding = async () => {
    if (lock.current) return;
    lock.current = true;
    try {
      await save(board);
    } finally {
      lock.current = false;
      setBoarding(false);
      requestAnimationFrame(() => {
        placeHeading.current?.focus();
      });
    }
  };

  const finishReunion = async () => {
    try {
      const saved = await changeJourney(current => finishJourney(current, completed, Date.now()));
      if (saved) setLatest(saved);
      return saved !== null || state.finishedAt !== undefined;
    } catch {
      return false;
    }
  };

  const leaveReunion = () => {
    setReunion(false);
    requestAnimationFrame(() => {
      placeHeading.current?.focus();
    });
  };

  const showPrologue = data !== undefined && !data.error && (replay || !state.prologueSeen);
  const trip = city.gate;
  const showTrip = data !== undefined && !data.error && !showPrologue && boarding && trip !== undefined;
  const showReunion = data !== undefined && !data.error && !showPrologue && !showTrip && reunion;
  const showMain = data !== undefined && !data.error && !showPrologue && !showTrip && !showReunion;
  const signsRead = [...readings.values()].filter(reading => reading.readable).length;

  return (
    <Page wide>
      <PageHeader
        title="Journey to Pattaya"
        back="/practice"
        description="Find your way across Thailand to Nong LiMing’s family restaurant."
        actions={
          showMain ? (
            <button
              type="button"
              className={buttonSecondary}
              onClick={() => {
                setReplay(true);
              }}
            >
              <BookOpenText className="h-4 w-4" />
              <span className="hidden sm:inline">Replay the story</span>
              <span className="sm:hidden">Story</span>
            </button>
          ) : undefined
        }
      />
      <main className="space-y-6">
        {data?.error && (
          <p role="alert" className="rounded-2xl border border-destructive/30 p-4 text-sm text-destructive">
            Your journey could not be loaded. Reload the page to try again.
          </p>
        )}
        {saveError && (
          <p role="alert" className="rounded-2xl border border-destructive/30 p-4 text-sm text-destructive">
            Your journey could not be saved. Please try again.
          </p>
        )}
        {!data && (
          <p role="status" className="text-sm text-muted-foreground">
            Packing your bag…
          </p>
        )}
        {showPrologue && (
          <Prologue
            key="prologue"
            panels={PROLOGUE_PANELS}
            title="How it started"
            doneLabel="Start the journey"
            onDone={() => void finishPrologue()}
          />
        )}
        {showTrip && (
          <Prologue
            key={`trip-${trip.to}`}
            panels={trip.story}
            title={trip.storyTitle}
            doneLabel={`Arrive in ${cityOf(trip.to).name}`}
            onDone={() => void finishBoarding()}
          />
        )}
        {showReunion && (
          <Reunion
            known={known}
            stats={{
              cities: citiesVisited(state),
              earned: state.earned,
              jobs: doneChoreCount(state),
              signsRead,
              signsTotal: readings.size,
            }}
            onFinish={finishReunion}
            onBack={leaveReunion}
          />
        )}
        {showMain && (
          <>
            <div className={cn(card, 'flex flex-wrap items-center gap-4 p-4')}>
              <NongLiMing outfit="guide" className="h-14 w-14 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground">{city.name.toUpperCase()}</p>
                <p className="font-bold">{place.name}</p>
              </div>
              <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 font-bold text-primary">
                <Coins className="h-5 w-5" aria-hidden="true" />
                <span>
                  {state.baht} <span className="font-semibold">baht</span>
                </span>
              </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
              <div className="space-y-6">
                <section aria-labelledby="journey-place" className="space-y-3">
                  <h2 id="journey-place" ref={placeHeading} tabIndex={-1} className="text-xl font-bold outline-none">
                    {place.name}
                  </h2>
                  {place.id === 'street' ? (
                    <StreetStop readings={readings} introduced={introduced} />
                  ) : (
                    <PlaceScene place={place} readings={readings} />
                  )}
                  <p className="text-sm text-muted-foreground">{place.blurb}</p>
                  <PlaceSwitcher
                    city={city}
                    places={places}
                    state={state}
                    onPick={id => {
                      if (id !== state.place) setTravelTo(id);
                    }}
                  />
                </section>
                <section aria-labelledby="journey-chores" className="space-y-3">
                  <div>
                    <h2 id="journey-chores" ref={choresHeading} tabIndex={-1} className="text-xl font-bold outline-none">
                      Jobs here
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Each job pays baht once a day. Your answers count as revision.
                    </p>
                  </div>
                  <ChoreList
                    chores={placeChores}
                    statuses={statuses}
                    onStart={chore => {
                      setActive({ chore, questions: buildQuestions(chore, completed, today) });
                    }}
                  />
                </section>
              </div>
              <div className="space-y-6">
                {gate && city.gate && (
                  <GatePanel
                    cityName={city.name}
                    info={city.gate}
                    gate={gate}
                    ticketBought={state.ticketBought}
                    buying={buying}
                    error={buyError}
                    onBuy={() => void buy()}
                    onBoard={
                      canBoard(state)
                        ? () => {
                            setBoarding(true);
                          }
                        : null
                    }
                  />
                )}
                {finale && city.finale && (
                  <FinalePanel
                    cityName={city.name}
                    info={city.finale}
                    finale={finale}
                    finished={finished}
                    onGo={() => {
                      setReunion(true);
                    }}
                  />
                )}
                <MessagesPanel messages={messages} />
              </div>
            </div>
            <RouteStrip city={state.city} ticketBought={state.ticketBought} finished={finished} />
          </>
        )}
      </main>
      {active && (
        <ChoreDialog
          key={active.chore.id}
          chore={active.chore}
          questions={active.questions}
          known={known}
          cityName={city.name}
          onFinish={async () =>
            (await changeJourney(current => applyChore(current, active.chore, completed, localDateKey()))) === null
              ? 'already'
              : 'paid'
          }
          onClose={() => {
            setActive(null);
            requestAnimationFrame(() => {
              if (document.activeElement === document.body) choresHeading.current?.focus();
            });
          }}
        />
      )}
      {destination && (
        <Dialog
          open
          onClose={() => {
            setTravelTo(null);
          }}
          title={`Go to ${destination.name.replace(/^The /, 'the ')}`}
          description={ride ? `Walking is free. A ${ride.name} is quicker.` : 'Walking is free.'}
        >
          <div className="grid gap-2">
            <button type="button" className={buttonSecondary} onClick={() => void travel(false)}>
              <Footprints className="h-4 w-4" />
              Walk (free)
            </button>
            {ride && (
              <>
                <button
                  type="button"
                  className={buttonPrimary}
                  disabled={state.baht < ride.fare}
                  onClick={() => void travel(true)}
                >
                  <Truck className="h-4 w-4" />
                  Take a {ride.name} ({ride.fare} baht)
                </button>
                {state.baht < ride.fare && (
                  <p className="text-xs text-muted-foreground">Do a job first to earn the fare.</p>
                )}
              </>
            )}
          </div>
        </Dialog>
      )}
    </Page>
  );
}
