import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useRef, useState } from 'react';
import type { StreetSign } from '@/features/street/streetContent';
import { stampedSignIds, stampSign } from '@/features/street/streetProgress';
import { db } from '@/lib/db';

export function useSignStamps() {
  const stamps = useLiveQuery(async () => {
    try {
      return { rows: await db.practiceActivities.where('kind').equals('street').toArray(), error: false };
    } catch {
      return { rows: [], error: true };
    }
  });
  const saved = useMemo(() => stampedSignIds(stamps?.rows ?? []), [stamps]);
  const [justStamped, setJustStamped] = useState<ReadonlySet<string>>(new Set());
  const [open, setOpenSign] = useState<StreetSign | null>(null);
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

  const setOpen = (sign: StreetSign | null) => {
    if (sign) setStampError(false);
    setOpenSign(sign);
  };

  return { loadError: stamps?.error === true, stamped, open, setOpen, stamping, stampError, stamp };
}
