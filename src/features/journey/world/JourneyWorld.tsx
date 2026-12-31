import { Check, Lock } from 'lucide-react';
import { startTransition, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import type { ChoreStatus } from '../journeyLogic';
import type { PlaceId } from '../journeyTypes';
import { cn } from '@/lib/utils';
import type { ReunionState, SignView, WorldController } from './worldScene';
import type { WorldLayout, WorldTarget } from './worldTypes';

export interface JourneyWorldHandle {
  teleport: (place: PlaceId) => void;
  restoreZone: (failed: PlaceId, place: PlaceId) => void;
}

export interface PromptInfo {
  title: string;
  detail: string;
  state: 'ready' | 'locked' | 'done';
  action: string;
}

function prefers(query: string): boolean {
  try {
    return window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

export function JourneyWorld({
  ref,
  layout,
  place,
  statuses,
  signs,
  reunion,
  describe,
  onZone,
  onInteract,
  onLive,
  fallback,
}: {
  ref?: Ref<JourneyWorldHandle>;
  layout: WorldLayout;
  place: PlaceId;
  statuses: ReadonlyMap<string, ChoreStatus>;
  signs: ReadonlyMap<string, SignView>;
  reunion: ReunionState;
  describe: (target: WorldTarget) => PromptInfo | null;
  onZone: (place: PlaceId) => void;
  onInteract: (target: WorldTarget) => void;
  onLive: (live: boolean) => void;
  fallback: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const prompt = useRef<HTMLDivElement>(null);
  const controller = useRef<WorldController | null>(null);
  const latest = useRef({ place, statuses, signs, reunion, onZone, onInteract, onLive });
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [focus, setFocus] = useState<WorldTarget | null>(null);
  const [stalled, setStalled] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retried = useRef(false);
  const [coarse] = useState(() => prefers('(pointer: coarse)'));

  useLayoutEffect(() => {
    latest.current = { place, statuses, signs, reunion, onZone, onInteract, onLive };
  });

  useLayoutEffect(() => {
    let cancelled = false;
    let stallTimer = 0;
    const alive = () => !cancelled;
    const unavailable = () => {
      controller.current?.dispose();
      controller.current = null;
      if (cancelled) return;
      setStatus('fallback');
      latest.current.onLive(false);
    };
    const retry = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', retry);
      if (cancelled) return;
      setStatus('loading');
      setAttempt(count => count + 1);
    };
    const lost = () => {
      unavailable();
      if (cancelled || retried.current) return;
      retried.current = true;
      document.addEventListener('visibilitychange', retry);
      retry();
    };
    void import('./worldScene')
      .then(async ({ mountWorld, prepareWorld }) => {
        await breathe();
        if (!alive()) return;
        prepareWorld(layout);
        await breathe();
        if (!alive() || !host.current || !root.current || !prompt.current) return;
        controller.current = mountWorld(host.current, {
          layout,
          start: latest.current.place,
          reducedMotion: prefers('(prefers-reduced-motion: reduce)'),
          dark: document.documentElement.classList.contains('dark'),
          reunion: latest.current.reunion,
          keyRoot: root.current,
          prompt: prompt.current,
          signs: latest.current.signs,
          statuses: latest.current.statuses,
          onUnavailable: lost,
          onZone: next => {
            latest.current.onZone(next);
          },
          onFocus: setFocus,
          onInteract: target => {
            setStalled(false);
            latest.current.onInteract(target);
          },
          onStall: () => {
            window.clearTimeout(stallTimer);
            setStalled(true);
            stallTimer = window.setTimeout(() => {
              setStalled(false);
            }, 2500);
          },
          onReady: () => {
            if (cancelled) return;
            startTransition(() => {
              setStatus('ready');
              latest.current.onLive(true);
            });
          },
        });
      })
      .catch(unavailable);
    return () => {
      cancelled = true;
      window.clearTimeout(stallTimer);
      document.removeEventListener('visibilitychange', retry);
      controller.current?.dispose();
      controller.current = null;
      latest.current.onLive(false);
    };
  }, [layout, attempt]);

  useEffect(() => {
    controller.current?.setStatuses(statuses);
  }, [statuses, status]);

  useEffect(() => {
    controller.current?.setSigns(signs);
  }, [signs, status]);

  useEffect(() => {
    controller.current?.setReunion(reunion);
  }, [reunion, status]);

  useImperativeHandle(
    ref,
    () => ({
      teleport: next => {
        controller.current?.teleport(next);
      },
      restoreZone: (failed, next) => {
        controller.current?.restoreZone(failed, next);
      },
    }),
    [],
  );

  if (status === 'fallback') return <>{fallback}</>;
  const info = status === 'ready' && focus ? describe(focus) : null;

  return (
    <div
      ref={root}
      tabIndex={0}
      role="group"
      aria-label="Street view. Walk with W, A, S and D or the arrow keys, and press E to talk or read. Everything here is also in the lists below."
      className="relative aspect-[6/7] w-full overflow-hidden rounded-3xl border border-border shadow-sm outline-none focus-visible:ring-4 focus-visible:ring-primary/40 sm:aspect-[16/10]"
      style={{ backgroundColor: backdrop(layout.palette.fog) }}
    >
      <div ref={host} className="absolute inset-0" />
      {status === 'loading' && (
        <p role="status" className="absolute inset-0 grid place-items-center text-sm font-semibold text-[#7d5a8c]">
          Setting up the street…
        </p>
      )}
      <div
        ref={prompt}
        aria-hidden="true"
        className={cn('absolute left-0 top-0 z-10 pb-2 will-change-transform', !info && 'invisible')}
      >
        {info && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => {
              controller.current?.interact();
            }}
            className={cn(
              'relative flex max-w-[15rem] items-center gap-2 rounded-2xl border-2 bg-[#fffbf5] py-1.5 pl-2 pr-3 text-left shadow-[0_6px_0_rgba(73,48,94,0.18)]',
              info.state === 'ready' ? 'border-primary/60' : 'border-[#e2d6ec]',
            )}
          >
            <span
              className={cn(
                'grid h-8 min-w-8 shrink-0 place-items-center rounded-xl px-1.5 text-xs font-bold',
                info.state === 'ready' && 'bg-primary text-primary-foreground',
                info.state === 'locked' && 'bg-[#efe6f7] text-[#7d5a8c]',
                info.state === 'done' && 'bg-success/15 text-success',
              )}
            >
              {info.state === 'locked' ? (
                <Lock className="h-4 w-4" />
              ) : info.state === 'done' ? (
                <Check className="h-4 w-4" />
              ) : coarse ? (
                'Tap'
              ) : (
                'E'
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold leading-tight text-[#2c2825]">{info.title}</span>
              <span className="block text-xs leading-tight text-[#706679]">
                {info.state === 'ready' ? `${info.action}. ${info.detail}` : info.detail}
              </span>
            </span>
            <span
              className={cn(
                'absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 bg-[#fffbf5]',
                info.state === 'ready' ? 'border-primary/60' : 'border-[#e2d6ec]',
              )}
            />
          </button>
        )}
      </div>
      {status === 'ready' && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#fffbf5]/90 px-3 py-1 text-xs font-semibold text-[#5b3a7a] shadow-sm"
        >
          {stalled
            ? 'Walk closer — find a way around'
            : coarse
              ? 'Tap the street to walk'
              : 'Walk with WASD or click the street'}
        </p>
      )}
    </div>
  );
}

function backdrop(fog: number): string {
  const amount = document.documentElement.classList.contains('dark') ? 0.22 : 0;
  const linear = (value: number) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const encode = (c: number) => Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055));
  const channel = (shift: number) => {
    const from = linear((fog >> shift) & 0xff);
    const to = linear((0x5b6f9e >> shift) & 0xff);
    return encode(from + (to - from) * amount);
  };
  return `rgb(${String(channel(16))} ${String(channel(8))} ${String(channel(0))})`;
}

function breathe(): Promise<void> {
  return new Promise(resolve => {
    window.setTimeout(resolve, 0);
  });
}
