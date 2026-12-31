import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLocalDateKey } from '../useLocalDateKey';

describe('useLocalDateKey', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('moves to the new day at local midnight and when the page is shown again', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 31, 23, 59) });
    const { result, unmount } = renderHook(() => useLocalDateKey());
    expect(result.current).toBe('2026-12-31');
    act(() => {
      vi.advanceTimersByTime(2 * 60 * 1000);
    });
    expect(result.current).toBe('2027-01-01');
    vi.setSystemTime(new Date(2027, 0, 3, 8));
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current).toBe('2027-01-03');
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
