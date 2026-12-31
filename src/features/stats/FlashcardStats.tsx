import type { DeckStats, OverallStats } from '@/features/stats/lib/stats';
import { getDeckStats, getOverallStats } from '@/features/stats/lib/stats';
import { motion } from 'framer-motion';
import {
  ThaiManuscriptIcon as BookOpen,
  ThaiManuscriptIcon as Layers,
  ThaiLotusIcon as Star,
  ThaiFlameIcon as Zap,
} from '@/components/ThaiIcons';
import { lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConsistencyHeatmap } from './components/ConsistencyHeatmap';
import { PageBoundary } from '@/components/PageBoundary';
import { WeaknessDiagnostic } from './components/WeaknessDiagnostic';
import { tile } from '@/lib/ui';
const LearningCurve = lazy(() =>
  import('./components/LearningCurve').then(module => ({ default: module.LearningCurve })),
);

export function FlashcardStats() {
  const [overall, setOverall] = useState<OverallStats | null>(null);
  const [deckStats, setDeckStats] = useState<DeckStats[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [showRetention, setShowRetention] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getOverallStats(), getDeckStats()])
      .then(([o, ds]) => {
        if (!active) return;
        setOverall(o);
        setDeckStats(ds);
        setStatus('ready');
      })
      .catch(() => {
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };

  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <section aria-label="Flashcards" className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Flashcards</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your own decks run on their own schedule. These numbers count flashcard reviews only.{' '}
          <Link to="/decks" className="text-primary font-semibold">
            Open your flashcards
          </Link>
        </p>
      </div>
      {status === 'loading' && (
        <p role="status" className="text-sm text-muted-foreground">
          Loading flashcard activity…
        </p>
      )}
      {status === 'error' && (
        <p role="alert" className="text-sm text-destructive">
          Flashcard activity could not be loaded.
        </p>
      )}
      {overall && (
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-3 gap-3">
          <motion.div variants={item} className={`${tile} p-4`}>
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Layers className="w-4 h-4" />
              <span className="text-xs font-medium">Total cards</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{overall.totalCards}</p>
          </motion.div>

          <motion.div variants={item} className={`${tile} p-4`}>
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Star className="w-4 h-4" />
              <span className="text-xs font-medium">Reviews</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{overall.totalReviews}</p>
          </motion.div>

          <motion.div variants={item} className={`${tile} p-4`}>
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium">Today</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{overall.reviewsToday}</p>
          </motion.div>
        </motion.div>
      )}

      {overall && overall.totalCards > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`${tile} p-5`}
        >
          <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Card breakdown
          </h2>
          <div className="space-y-3">
            {(
              [
                { label: 'New', count: overall.cardBreakdown.new, color: 'bg-chart-1' },
                {
                  label: 'Learning',
                  count: overall.cardBreakdown.learning,
                  color: 'bg-chart-3',
                },
                { label: 'Review', count: overall.cardBreakdown.review, color: 'bg-primary' },
              ] as const
            ).map(s => (
              <div key={s.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{s.label}</span>
                  <span className="font-medium text-foreground">{s.count}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full ${s.color} rounded-full`}
                    initial={{ width: 0 }}
                    animate={{
                      width: `${String((s.count / overall.totalCards) * 100)}%`,
                    }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <ConsistencyHeatmap />
        <details
          className={`${tile} p-4 my-4`}
          onToggle={event => {
            setShowRetention(event.currentTarget.open);
          }}
        >
          <summary className="text-sm font-semibold cursor-pointer">Flashcard retention chart</summary>
          {showRetention && (
            <PageBoundary>
              <LearningCurve />
            </PageBoundary>
          )}
        </details>
        <WeaknessDiagnostic />
      </motion.div>

      {deckStats.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3 pb-6"
        >
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Per deck
          </h2>
          {deckStats.map(ds => (
            <div key={ds.deckId} className={`${tile} p-4 space-y-2`}>
              <h3 className="font-medium text-foreground truncate">{ds.deckName}</h3>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>
                  <span className="font-semibold text-foreground">{ds.totalCards}</span>{' '}
                  {ds.totalCards === 1 ? 'card' : 'cards'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-chart-1" />
                  {ds.newCards} new
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-chart-3" />
                  {ds.learningCards} learning
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  {ds.reviewCards} review
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Avg ease: {(ds.averageEase / 100).toFixed(2)}</span>
                {ds.totalCards > 0 && (
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{
                        width: `${String((ds.reviewCards / ds.totalCards) * 100)}%`,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
