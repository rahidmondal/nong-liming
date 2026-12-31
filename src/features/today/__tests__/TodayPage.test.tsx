import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { courseDayUrl, COURSE_DAYS } from '@/features/guidedStudy/coursePlan';
import { LEARNER_NAME_KEY } from '@/lib/onboarding';
import { TodayPage } from '../TodayPage';

const live = vi.hoisted(() => ({ value: undefined as unknown }));
vi.mock('dexie-react-hooks', () => ({ useLiveQuery: () => live.value }));
vi.mock('@/lib/db', () => ({ db: {} }));
vi.mock('@/features/guidedStudy/TempleArtifact', () => ({ TempleArtifact: () => null }));

describe('Today', () => {
  beforeEach(() => {
    localStorage.clear();
    live.value = {
      items: [],
      progress: [],
      duration: 45,
      streak: { current: 0, longest: 0, today: false },
      error: false,
    };
  });

  it('greets the learner by the name from onboarding and offers Day 1 on a fresh start', () => {
    localStorage.setItem(LEARNER_NAME_KEY, 'Ploy');
    render(
      <MemoryRouter>
        <TodayPage />
      </MemoryRouter>,
    );
    expect(screen.getByText('Sà-wàt-dii, Ploy!')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: `Day 1: ${COURSE_DAYS[0].title}` })).toHaveAttribute(
      'href',
      courseDayUrl(COURSE_DAYS[0]),
    );
    expect(screen.getByRole('progressbar', { name: 'Course progress' })).toHaveAttribute('aria-valuenow', '0');
  }, 15000);
});
