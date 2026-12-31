import { useEffect, useState } from 'react';
import { localDateKey } from '@/lib/local-date';

export function useLocalDateKey(): string {
  const [key, setKey] = useState(() => localDateKey());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      setKey(localDateKey());
    };
    const schedule = () => {
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      timer = setTimeout(
        () => {
          refresh();
          schedule();
        },
        midnight.getTime() - Date.now() + 1000,
      );
    };
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      refresh();
      clearTimeout(timer);
      schedule();
    };
    schedule();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return key;
}
