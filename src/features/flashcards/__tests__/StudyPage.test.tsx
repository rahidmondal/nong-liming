import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { StudyPage } from '../StudyPage';

vi.mock('@/lib/db', () => ({ db: { decks: { get: vi.fn() } }, getOrCreateUserStats: vi.fn() }));
vi.mock('dexie-react-hooks', async () => {
  const { useEffect, useState } = await import('react');
  return {
    useLiveQuery: (querier: () => Promise<unknown>) => {
      const [value, setValue] = useState<unknown>();
      useEffect(() => {
        void querier().then(setValue);
      }, []);
      return value;
    },
  };
});

describe('StudyPage', () => {
  it('shows a not-found state for a missing deck', async () => {
    render(
      <MemoryRouter initialEntries={['/decks/999/study']}>
        <Routes>
          <Route path="/decks/:id/study" element={<StudyPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'Deck not found' })).toBeInTheDocument();
  });
});
