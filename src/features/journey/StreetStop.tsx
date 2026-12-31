import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useRef, useState } from 'react';
import { SignDialog } from '@/features/street/SignDialog';
import type { StreetSign } from '@/features/street/streetContent';
import { stampedSignIds, stampSign } from '@/features/street/streetProgress';
import { StreetScene } from '@/features/street/StreetScene';
import type { Reading } from '@/features/street/thaiReading';
import { db } from '@/lib/db';

export function StreetStop({
  readings,
  introduced,
}: {
  readings: ReadonlyMap<string, Reading>;
  introduced: ReadonlySet<string>;
}) {
  const stamps = useLiveQuery(async () => {
    try {
      return { rows: await db.practiceActivities.where('kind').equals('street').toArray(), error: false };
    } catch {
      return { rows: [], error: true };
    }
  });
  const saved = useMemo(() => stampedSignIds(stamps?.rows ?? []), [stamps]);
  const [justStamped, setJustStamped] = useState<ReadonlySet<string>>(new Set());
  const [open, setOpen] = useState<StreetSign | null>(null);
  const [stamping, setStamping] = useState(false);
  const [stampError, setStampError] = useState(false);
  const lock = useRef(false);
  const stamped = new Set([...saved, ...justStamped]);

  const stamp = async () => {
    if (!open || lock.current) return;
    lock.current = true;
    setStamping(true);
    setStampError(false);
    try {
      await stampSign(open);
      setJustStamped(current => new Set([...current, open.id]));
    } catch {
      setStampError(true);
    } finally {
      lock.current = false;
      setStamping(false);
    }
  };

  return (
    <>
      {stamps?.error && (
        <p role="alert" className="rounded-2xl border border-destructive/30 p-4 text-sm text-destructive">
          Your stamps could not be loaded. Reload the page to try again.
        </p>
      )}
      <StreetScene
        readings={readings}
        stamped={stamped}
        onSelect={sign => {
          setStampError(false);
          setOpen(sign);
        }}
      />
      <p className="text-xs text-muted-foreground sm:hidden">Swipe sideways to walk along the street.</p>
      <SignDialog
        sign={open}
        reading={open ? (readings.get(open.id) ?? null) : null}
        stamped={open ? stamped.has(open.id) : false}
        introduced={introduced}
        stamping={stamping}
        stampError={stampError}
        onStamp={() => void stamp()}
        onClose={() => {
          setOpen(null);
        }}
      />
    </>
  );
}
