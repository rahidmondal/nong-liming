import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpenText, Coins, Footprints, Truck } from 'lucide-react';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Dialog } from '@/components/Dialog';
import { Page, PageHeader } from '@/components/Page';
import { SignDialog } from '@/features/street/SignDialog';
import { STREET_SIGNS } from '@/features/street/streetContent';
import { ThaiGlyphs } from '@/features/street/ThaiGlyphs';
import { knownItemIds, readText, type Reading } from '@/features/street/thaiReading';
import { useLocalDateKey } from '@/hooks/useLocalDateKey';
import { db } from '@/lib/db';
import { localDateKey } from '@/lib/local-date';
import { buttonPrimary, buttonSecondary, card } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { ChoreDialog } from './ChoreDialog';
import { PLACES, PROLOGUE_PANELS, type Chore, type Place, type SignText } from './journeyContent';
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
import { useSignStamps } from './useSignStamps';
import { JourneyWorld, type JourneyWorldHandle, type PromptInfo } from './world/JourneyWorld';
import { WORLD_LAYOUTS } from './world/worldLayouts';
import type { SignView } from './world/worldScene';
import type { WorldTarget } from './world/worldTypes';

const SIGNS: SignText[] = [
  ...new Map<string, SignText>(
    [...STREET_SIGNS, ...PLACES.flatMap(place => place.signs.map(entry => entry.sign))].map(sign => [sign.id, sign]),
  ).values(),
];

function placeSignTexts(place: Place): SignText[] {
  return place.id === 'street' ? STREET_SIGNS : place.signs.map(entry => entry.sign);
}

function capitalised(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const CHORE_ACTIONS: Record<Chore['type'], string> = {
  talk: 'Talk',
  read: 'Read',
  pay: 'Pay',
  directions: 'Help',
};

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
  const [riding, setRiding] = useState(false);
  const [worldLive, setWorldLive] = useState(false);
  const [plainSign, setPlainSign] = useState<SignText | null>(null);
  const world = useRef<JourneyWorldHandle>(null);
  const signs = useSignStamps();
  const lock = useRef(false);
  const choresHeading = useRef<HTMLHeadingElement>(null);
  const placeHeading = useRef<HTMLHeadingElement>(null);
  const savedPlace = useRef<PlaceId>(stored.place);

  const city = cityOf(state.city);
  const places = cityPlaces(city.id);
  const place = places.find(entry => entry.id === state.place) ?? places[0];
  useLayoutEffect(() => {
    savedPlace.current = place.id;
  });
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
  const worldLayout = WORLD_LAYOUTS[city.id];
  const cityId = city.id;
  const allStatuses = useMemo(
    () =>
      new Map<string, ChoreStatus>(cityChores(cityId).map(chore => [chore.id, choreStatus(chore, state, completed, today)])),
    [cityId, state, completed, today],
  );
  const signViews = useMemo(
    () =>
      new Map<string, SignView>(
        cityPlaces(cityId).flatMap(entry =>
          placeSignTexts(entry).flatMap(sign => {
            const reading = readings.get(sign.id);
            return reading ? [[sign.id, { reading, tone: sign.tone, english: sign.en }] as const] : [];
          }),
        ),
      ),
    [cityId, readings],
  );
  const placeSigns = placeSignTexts(place).flatMap(sign => {
    const reading = readings.get(sign.id);
    return reading ? [{ sign, reading }] : [];
  });
  const reunionState = finished || finale?.ready ? 'open' : 'locked';

  const openSign = (id: string) => {
    const street = STREET_SIGNS.find(entry => entry.id === id);
    if (street) {
      signs.setOpen(street);
      return;
    }
    const sign = SIGNS.find(entry => entry.id === id);
    if (sign) setPlainSign(sign);
  };

  const describe = (target: WorldTarget): PromptInfo | null => {
    if (target.kind === 'chore') {
      const chore = cityChores(city.id).find(entry => entry.id === target.id);
      if (!chore) return null;
      const status = allStatuses.get(chore.id) ?? 'locked';
      if (status === 'locked')
        return { title: chore.title, detail: `Unlocks after Day ${String(chore.requiresDay)}`, state: 'locked', action: '' };
      if (status === 'done') return { title: chore.title, detail: 'Done today. Come back tomorrow.', state: 'done', action: '' };
      return { title: chore.title, detail: `${String(chore.pay)} baht`, state: 'ready', action: CHORE_ACTIONS[chore.type] };
    }
    if (target.kind === 'sign') {
      const reading = readings.get(target.id);
      const sign = SIGNS.find(entry => entry.id === target.id);
      if (!reading || !sign) return null;
      return reading.readable
        ? { title: capitalised(sign.en), detail: 'You can read this', state: 'ready', action: 'Read' }
        : {
            title: `${String(reading.known)} of ${String(reading.total)} letters known`,
            detail: 'See which letters you need',
            state: 'ready',
            action: 'Look',
          };
    }
    if (target.kind === 'reunion') {
      const title = 'The family restaurant';
      if (!city.finale) return null;
      if (reunionState === 'locked')
        return { title, detail: `Unlocks after Day ${String(city.finale.day)} and exploring ${city.name}`, state: 'locked', action: '' };
      return { title: 'Nong LiMing', detail: finished ? 'Come in and eat again' : 'He is waiting for you', state: 'ready', action: finished ? 'Visit' : 'Go in' };
    }
    if (!ride) return null;
    return { title: `Take a ${ride.name}`, detail: `${String(ride.fare)} baht a ride`, state: 'ready', action: 'Ride' };
  };

  const enterZone = useCallback((next: PlaceId) => {
    void changeJourney(current => moveTo(current, next, false))
      .then(saved => {
        if (saved) setLatest(saved);
        setSaveError(false);
      })
      .catch(() => {
        setSaveError(true);
        world.current?.restoreZone(next, savedPlace.current);
      });
  }, []);

  const interact = (target: WorldTarget) => {
    if (target.kind === 'ride') {
      if (ride) setRiding(true);
      return;
    }
    if (target.kind === 'sign') {
      openSign(target.id);
      return;
    }
    if (target.kind === 'reunion') {
      if (reunionState === 'open') setReunion(true);
      return;
    }
    const chore = cityChores(city.id).find(entry => entry.id === target.id);
    if (chore && allStatuses.get(chore.id) === 'ready') setActive({ chore, questions: buildQuestions(chore, completed, today) });
  };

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
      if (await save(current => moveTo(current, travelTo, ride))) {
        world.current?.teleport(travelTo);
        setTravelTo(null);
      }
    } finally {
      lock.current = false;
    }
  };

  const rideTo = async (to: PlaceId) => {
    if (lock.current) return;
    lock.current = true;
    try {
      if (await save(current => moveTo(current, to, true))) {
        world.current?.teleport(to);
        setRiding(false);
      }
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
                  {worldLive && place.id === 'street' && signs.loadError && (
                    <p role="alert" className="rounded-2xl border border-destructive/30 p-4 text-sm text-destructive">
                      Your stamps could not be loaded. Reload the page to try again.
                    </p>
                  )}
                  {worldLayout ? (
                    <JourneyWorld
                      key={city.id}
                      ref={world}
                      layout={worldLayout}
                      place={place.id}
                      statuses={allStatuses}
                      signs={signViews}
                      reunion={reunionState}
                      describe={describe}
                      onZone={enterZone}
                      onInteract={interact}
                      onLive={setWorldLive}
                      fallback={
                        place.id === 'street' ? (
                          <StreetStop readings={readings} introduced={introduced} />
                        ) : (
                          <PlaceScene place={place} readings={readings} />
                        )
                      }
                    />
                  ) : place.id === 'street' ? (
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
                {worldLive && worldLayout && placeSigns.length > 0 && (
                  <section aria-labelledby="journey-signs" className="space-y-3">
                    <div>
                      <h2 id="journey-signs" className="text-xl font-bold">
                        Signs here
                      </h2>
                      <p className="text-sm text-muted-foreground">Letters you know come into focus.</p>
                    </div>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {placeSigns.map(({ sign, reading }) => (
                        <li key={sign.id}>
                          <button
                            type="button"
                            onClick={() => {
                              openSign(sign.id);
                            }}
                            className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left hover:border-primary"
                          >
                            <span className="grid min-h-10 min-w-14 shrink-0 place-items-center rounded-xl bg-primary/10 px-2 text-lg font-bold text-primary">
                              <ThaiGlyphs glyphs={reading.glyphs} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="sr-only" lang="th">
                                {sign.thai}
                              </span>
                              <span className="block text-sm font-semibold">
                                {reading.readable ? capitalised(sign.en) : 'Not readable yet'}
                              </span>
                              <span className="block text-xs text-muted-foreground">
                                {reading.readable
                                  ? signs.stamped.has(sign.id)
                                    ? 'Stamped'
                                    : 'You can read every letter'
                                  : `${String(reading.known)} of ${String(reading.total)} letters known`}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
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
      {worldLive && (
        <SignDialog
          sign={signs.open}
          reading={signs.open ? (readings.get(signs.open.id) ?? null) : null}
          stamped={signs.open ? signs.stamped.has(signs.open.id) : false}
          introduced={introduced}
          stamping={signs.stamping}
          stampError={signs.stampError}
          onStamp={() => void signs.stamp()}
          onClose={() => {
            signs.setOpen(null);
          }}
        />
      )}
      {worldLive && plainSign && (
        <SignDialog
          sign={{ ...plainSign, place: 'this sign' }}
          reading={readings.get(plainSign.id) ?? null}
          introduced={introduced}
          onClose={() => {
            setPlainSign(null);
          }}
        />
      )}
      {riding && ride && (
        <Dialog
          open
          onClose={() => {
            setRiding(false);
          }}
          title={`Take a ${ride.name}`}
          description={`Hop on for ${String(ride.fare)} baht and ride to another part of ${city.name}.`}
        >
          <div className="grid gap-2">
            {places
              .filter(entry => entry.id !== state.place)
              .map(entry => (
                <button
                  key={entry.id}
                  type="button"
                  className={buttonPrimary}
                  disabled={state.baht < ride.fare}
                  onClick={() => void rideTo(entry.id)}
                >
                  <Truck className="h-4 w-4" />
                  {entry.name} ({ride.fare} baht)
                </button>
              ))}
            {state.baht < ride.fare && <p className="text-xs text-muted-foreground">Do a job first to earn the fare.</p>}
          </div>
        </Dialog>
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
