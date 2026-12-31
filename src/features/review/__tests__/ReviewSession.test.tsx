import { StrictMode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createRun } from '@/features/guidedStudy/missionEngine';
import { saveMissionAction } from '@/features/guidedStudy/missionRepository';
import { buildReviewMission } from '@/features/guidedStudy/reviewMission';
import type { Mission, MissionProgress } from '@/features/guidedStudy/missionTypes';
import { ReviewSession } from '../ReviewSession';

vi.mock('@/features/guidedStudy/missionRepository', () => ({ saveMissionAction: vi.fn() }));
vi.mock('@/lib/db', () => ({ db: { userStats: { get: vi.fn() } } }));
vi.mock('@/hooks/useTTS', () => ({ useTTS: () => ({ speak: vi.fn(), isAvailable: false, isSpeaking: false }) }));

const now = new Date(2026, 11, 31, 9, 0);
const built = buildReviewMission([{ id: 'sym:ม' }, { id: 'phr:ใช่' }], now);
if (!built) throw new Error('Review mission missing');
const mission: Mission = built;

function saved(run = createRun(mission)): MissionProgress {
  return { id: mission.id, missionId: mission.id, run, updatedAt: 1, completedRuns: 0, bestIndependent: 0 };
}

describe('the review player', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('builds the mission once and records answers against that same mission', async () => {
    const load = vi.fn().mockResolvedValue(mission);
    vi.mocked(saveMissionAction).mockImplementation((_id, _mission, action) =>
      Promise.resolve({
        progress: saved(action.type === 'open' ? createRun(mission) : { ...createRun(mission), started: true }),
        stale: false,
      }),
    );
    render(
      <StrictMode>
        <MemoryRouter>
          <ReviewSession load={load} />
        </MemoryRouter>
      </StrictMode>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Let’s try it' }));
    await waitFor(() => {
      expect(vi.mocked(saveMissionAction).mock.calls.map(call => call[2].type)).toContain('start');
    });
    expect(load).toHaveBeenCalledOnce();
    for (const [id, played] of vi.mocked(saveMissionAction).mock.calls) {
      expect(id).toBe('review-2026-12-31');
      expect(played).toBe(mission);
    }
  });

  it('says when nothing is due', async () => {
    render(
      <MemoryRouter>
        <ReviewSession load={() => Promise.resolve(null)} />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'Nothing is due right now' })).toBeInTheDocument();
    expect(saveMissionAction).not.toHaveBeenCalled();
  });
});
