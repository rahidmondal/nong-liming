import { SignDialog } from '@/features/street/SignDialog';
import { StreetScene } from '@/features/street/StreetScene';
import type { Reading } from '@/features/street/thaiReading';
import { useSignStamps } from './useSignStamps';

export function StreetStop({
  readings,
  introduced,
}: {
  readings: ReadonlyMap<string, Reading>;
  introduced: ReadonlySet<string>;
}) {
  const { loadError, stamped, open, setOpen, stamping, stampError, stamp } = useSignStamps();

  return (
    <>
      {loadError && (
        <p role="alert" className="rounded-2xl border border-destructive/30 p-4 text-sm text-destructive">
          Your stamps could not be loaded. Reload the page to try again.
        </p>
      )}
      <StreetScene
        readings={readings}
        stamped={stamped}
        onSelect={sign => {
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
