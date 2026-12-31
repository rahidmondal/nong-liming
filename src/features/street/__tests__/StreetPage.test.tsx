import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ItemMemory } from '@/features/guidedStudy/missionTypes';
import { StreetPage } from '../StreetPage';

const state = vi.hoisted(() => ({ data: undefined as unknown }));
vi.mock('dexie-react-hooks', () => ({ useLiveQuery: () => state.data }));
vi.mock('@/lib/db', () => ({ db: {} }));
vi.mock('@/lib/practice-activity', () => ({ recordPractice: vi.fn(() => Promise.resolve(true)) }));

function answered(...thai: string[]): ItemMemory[] {
  return thai.map(letter => ({
    id: `sym:${letter}`,
    kind: 'consonant',
    introducedDay: 4,
    status: 'learning',
    easeFactor: 2.5,
    interval: 1,
    repetitions: 1,
    lapses: 0,
    learningStep: 0,
    due: 0,
    lastResult: 'good',
  }));
}

function show(items: ItemMemory[], stamps: { id: string; kind: string }[] = []) {
  state.data = { items, stamps, error: false };
  return render(
    <MemoryRouter>
      <StreetPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('Thai street', () => {
  it('shows a brand-new learner where to start, with every sign faded', () => {
    show([]);
    expect(screen.getByRole('heading', { name: 'Finish Day 4 to start reading the street' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go to Day 4/ })).toHaveAttribute('href', expect.stringContaining('thai-day-04'));
    expect(screen.getByRole('button', { name: 'ปิด, 0 of 3 letters known' })).toBeInTheDocument();
    expect(screen.getByText('0 of 13 signs readable')).toBeInTheDocument();
  });

  it('opens a readable sign and stamps it', async () => {
    show(answered('ป', '–ิ', 'ด'));
    expect(screen.queryByText(/Finish Day/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'ปิด, 3 of 3 letters known, readable' }));
    const dialog = screen.getByRole('dialog', { name: 'Closed' });
    expect(within(dialog).getByText('bpìt')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Stamp it' }));
    expect(await within(dialog).findByRole('button', { name: 'Stamped in your collection' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('shows an already stamped sign as stamped', () => {
    show(answered('ป', '–ิ', 'ด'), [{ id: 'street:closed', kind: 'street' }]);
    expect(screen.getByRole('button', { name: 'ปิด, 3 of 3 letters known, readable, stamped' })).toBeInTheDocument();
    expect(screen.getByText('1 / 13')).toBeInTheDocument();
  });

  it('lists the missing letters of a partly readable sign with the day that teaches them', () => {
    show(answered('ต', 'ล', 'ด'));
    fireEvent.click(screen.getByRole('button', { name: 'ตลาด, 3 of 4 letters known' }));
    const dialog = screen.getByRole('dialog', { name: 'Almost readable' });
    expect(within(dialog).getByRole('link', { name: 'Open Day 4, which teaches –า' })).toHaveAttribute(
      'href',
      expect.stringContaining('thai-day-04'),
    );
  });

  it('only completes an errand on the right readable sign', () => {
    show(answered('ป', '–ิ', 'ด', 'ก', '–า', 'แ–', 'ฟ'));
    const errands = screen.getByRole('region', { name: 'Errands' });
    fireEvent.click(within(errands).getAllByRole('button', { name: 'Start' })[0]);
    fireEvent.click(screen.getByRole('button', { name: /^ปิด,/ }));
    expect(screen.getByText(/That sign says ปิด/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^ร้านค้า,/ }));
    expect(screen.getByText(/can’t read that sign yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^กาแฟ,/ }));
    expect(screen.getByText(/Found it! กาแฟ/)).toBeInTheDocument();
    expect(within(errands).getByText('1 of 3 done')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
