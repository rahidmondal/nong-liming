import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BackButton } from '@/components/BackButton';
import { GuidedLesson } from '@/features/guidedStudy/GuidedStudyPage';
import { loadReviewMission } from '@/features/guidedStudy/reviewMission';
import type { Mission } from '@/features/guidedStudy/missionTypes';

type Session =
  | { status: 'loading' }
  | { status: 'ready'; mission: Mission }
  | { status: 'empty' }
  | { status: 'error' };

export function ReviewSession({ load = loadReviewMission }: { load?: () => Promise<Mission | null> }) {
  const [session, setSession] = useState<Session>({ status: 'loading' });
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    load()
      .then(mission => {
        setSession(mission ? { status: 'ready', mission } : { status: 'empty' });
      })
      .catch(() => {
        setSession({ status: 'error' });
      });
  }, [load]);

  if (session.status === 'ready')
    return <GuidedLesson mission={session.mission} progressId={session.mission.id} mode="review" isReview />;

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-5 space-y-6">
      <BackButton fallback="/review" />
      {session.status === 'loading' && <p role="status">Getting your review ready…</p>}
      {session.status === 'error' && (
        <p role="alert" className="text-destructive">
          Your review could not be loaded. Go back and try again.
        </p>
      )}
      {session.status === 'empty' && (
        <section className="rounded-2xl border border-border bg-card p-6 space-y-3">
          <h1 className="text-2xl font-bold">Nothing is due right now</h1>
          <p className="text-muted-foreground">You are all caught up. New reviews appear after your lessons.</p>
          <Link to="/" className="inline-block font-semibold text-primary">
            Back to Today
          </Link>
        </section>
      )}
    </div>
  );
}
