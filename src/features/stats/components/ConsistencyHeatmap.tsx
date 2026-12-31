import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
function getLast30Days() {
  const dates = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(d);
  }
  return dates;
}

export function ConsistencyHeatmap() {
  const sessions = useLiveQuery(() => {
    const since = getLast30Days()[0];
    return db.studySessions.where('startedAt').aboveOrEqual(since).toArray();
  }, []);

  const heatmapData = useMemo(() => {
    const dates = getLast30Days();
    const sessionMap = new Map<string, number>();
    sessions?.forEach(session => {
      const d = new Date(session.startedAt);
      const key = `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const existing = sessionMap.get(key) ?? 0;
      sessionMap.set(key, existing + session.totalReviewed);
    });

    return dates.map(date => {
      const key = `${String(date.getFullYear())}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      return {
        date,
        key,
        count: sessionMap.get(key) ?? 0,
      };
    });
  }, [sessions]);

  if (!sessions) return null;

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground mb-4">Flashcard reviews, last 30 days</h3>
      <div className="grid grid-cols-10 gap-1.5 max-w-xs mx-auto">
        {heatmapData.map(day => {
          let colorClass = 'bg-muted';
          if (day.count > 0 && day.count <= 10) colorClass = 'bg-primary/30';
          else if (day.count > 10 && day.count <= 30) colorClass = 'bg-primary/60';
          else if (day.count > 30) colorClass = 'bg-primary';

          return (
            <div
              key={day.key}
              className={`aspect-square rounded-sm ${colorClass}`}
              title={`${day.date.toDateString()}: ${String(day.count)} ${day.count === 1 ? 'card' : 'cards'} reviewed`}
            />
          );
        })}
      </div>
      <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground justify-end pr-2">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 rounded-sm bg-muted" />
          <div className="w-3 h-3 rounded-sm bg-primary/30" />
          <div className="w-3 h-3 rounded-sm bg-primary/60" />
          <div className="w-3 h-3 rounded-sm bg-primary" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
}
