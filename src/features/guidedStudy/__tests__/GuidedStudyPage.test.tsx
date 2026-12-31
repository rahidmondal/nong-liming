import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { GuidedLesson, GuidedStudyPage } from '../GuidedStudyPage';
import { createRun, answerExercise } from '../missionEngine';
import { getDayMission } from '../courseMissions';
import { COURSE_DAYS, courseDayUrl } from '../coursePlan';
import { MISSIONS } from '../missionData';
import { saveMissionAction } from '../missionRepository';
import type { Mission, MissionProgress } from '../missionTypes';

vi.mock('../missionRepository', () => ({ saveMissionAction: vi.fn() }));
vi.mock('@/lib/db', () => ({ db: { userStats: { get: vi.fn() } } }));
vi.mock('@/hooks/useTTS', () => ({ useTTS: () => ({ speak: vi.fn(), isAvailable: false, isSpeaking: false }) }));

function open(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/learn/:missionId" element={<GuidedStudyPage />} />
      </Routes>
    </MemoryRouter>,
  );
}
function play(mission: Mission, mode: 'course' | 'review' = 'course') {
  return render(
    <MemoryRouter>
      <GuidedLesson mission={mission} progressId={`practice-${mission.id}`} mode={mode} />
    </MemoryRouter>,
  );
}
function progress(missionId: string): MissionProgress {
  const mission = MISSIONS.find(m => m.id === missionId);
  if (!mission) throw new Error('Test mission missing');
  return {
    id: `practice-${missionId}`,
    missionId,
    run: { ...createRun(mission), started: true },
    updatedAt: 0,
    completedRuns: 0,
    bestIndependent: 0,
  };
}

describe('lesson resume and save failures', () => {
  beforeEach(() => vi.resetAllMocks());

  it('restores the selected phrase and feedback after reopening', async () => {
    const saved = progress('coffee');
    saved.run = answerExercise(MISSIONS[1], { ...saved.run, index: 2 }, ['request', 'sweet', 'polite']);
    vi.mocked(saveMissionAction).mockResolvedValue({ progress: saved, stale: false });
    play(MISSIONS[1]);
    expect(await screen.findByText('You’ve got it.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove ขอ' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remove หวานน้อย' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remove ครับ' })).toBeDisabled();
  });

  it('does not reveal lesson notes when recording help fails', async () => {
    vi.mocked(saveMissionAction)
      .mockResolvedValueOnce({ progress: progress('first-words'), stale: false })
      .mockRejectedValueOnce(new Error('storage full'));
    play(MISSIONS[0]);
    fireEvent.click(await screen.findByRole('button', { name: 'Lesson notes' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Your progress could not be saved');
    expect(screen.queryByRole('link', { name: 'Explore the full reference' })).not.toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('hides a say-aloud answer until asked, then records the self-rating and moves on', async () => {
    const day = COURSE_DAYS[0];
    const mission = getDayMission(day);
    const index = mission.exercises.findIndex(exercise => exercise.kind === 'recall');
    const saved = { ...progress('first-words'), id: day.id, missionId: mission.id };
    saved.run = { ...saved.run, index };
    vi.mocked(saveMissionAction).mockResolvedValue({ progress: saved, stale: false });
    open(courseDayUrl(day));
    fireEvent.click(await screen.findByRole('button', { name: 'Show the answer' }));
    expect(screen.getByText(mission.exercises[index].reveal?.romanization ?? 'missing')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'I got it right' }));
    await waitFor(() => {
      expect(vi.mocked(saveMissionAction).mock.calls.map(call => call[2])).toEqual([
        { type: 'open' },
        { type: 'answer', selected: ['yes'] },
        { type: 'continue' },
      ]);
    });
  });

  it('focuses the new heading when a lesson starts and finishes', async () => {
    const mission = MISSIONS[0];
    const ready = { ...progress(mission.id), run: createRun(mission) };
    const last = mission.exercises.length - 1;
    const answered = answerExercise(mission, { ...ready.run, index: last }, mission.exercises[last].answer);
    const finished = { ...ready, run: { ...answered, completed: true, feedback: null } };
    vi.mocked(saveMissionAction)
      .mockResolvedValueOnce({ progress: ready, stale: false })
      .mockResolvedValueOnce({ progress: { ...ready, run: answered }, stale: false })
      .mockResolvedValueOnce({ progress: finished, stale: false });
    play(mission);
    fireEvent.click(await screen.findByRole('button', { name: 'Let’s try it' }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: mission.exercises[last].prompt })).toHaveFocus();
    });
    fireEvent.click(screen.getByRole('button', { name: 'See my progress' }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: `Lesson complete: ${mission.title}` })).toHaveFocus();
    });
  });

  it('moves focus to the feedback after checking an answer', async () => {
    const mission = MISSIONS[0];
    const index = mission.exercises.findIndex(exercise => exercise.kind === 'choice');
    const exercise = mission.exercises[index];
    const asked = { ...progress(mission.id), run: { ...progress(mission.id).run, index } };
    vi.mocked(saveMissionAction)
      .mockResolvedValueOnce({ progress: asked, stale: false })
      .mockResolvedValueOnce({
        progress: { ...asked, run: answerExercise(mission, asked.run, exercise.answer) },
        stale: false,
      });
    play(mission);
    const label = exercise.options.find(option => option.id === exercise.answer[0])?.label ?? 'missing';
    fireEvent.click(await screen.findByRole('button', { name: new RegExp(label) }));
    fireEvent.click(screen.getByRole('button', { name: 'Check my answer' }));
    await waitFor(() => {
      expect(screen.getByText('You’ve got it.').closest('[role="status"]')).toHaveFocus();
    });
  });

  it('shows the latest place instead of moving on when another tab changed the lesson', async () => {
    const day = COURSE_DAYS[0];
    const mission = getDayMission(day);
    const index = mission.exercises.findIndex(exercise => exercise.kind === 'recall');
    const shown = { ...progress('first-words'), id: day.id, missionId: mission.id, updatedAt: 5 };
    shown.run = { ...shown.run, index };
    const latest = { ...shown, updatedAt: 9, run: { ...shown.run, index: index + 1 } };
    vi.mocked(saveMissionAction)
      .mockResolvedValueOnce({ progress: shown, stale: false })
      .mockResolvedValueOnce({ progress: latest, stale: true });
    open(courseDayUrl(day));
    fireEvent.click(await screen.findByRole('button', { name: 'Show the answer' }));
    fireEvent.click(screen.getByRole('button', { name: 'I got it right' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('changed in another tab');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: mission.exercises[index + 1].prompt })).toHaveFocus();
    });
    expect(vi.mocked(saveMissionAction).mock.calls.map(call => call[3])).toEqual([undefined, 5]);
  });

  it('marks the wrong pick and the right answer', async () => {
    const mission = MISSIONS[0];
    const index = mission.exercises.findIndex(exercise => exercise.kind === 'choice');
    const exercise = mission.exercises[index];
    const picked = exercise.options.find(option => !exercise.answer.includes(option.id));
    const right = exercise.options.find(option => option.id === exercise.answer[0]);
    const saved = progress(mission.id);
    saved.run = answerExercise(mission, { ...saved.run, index }, [picked?.id ?? 'missing']);
    vi.mocked(saveMissionAction).mockResolvedValue({ progress: saved, stale: false });
    play(mission);
    const wrongIcon = await screen.findByRole('img', { name: 'Your pick, not correct' });
    expect(wrongIcon.closest('button')).toHaveTextContent(picked?.label ?? 'missing');
    expect(screen.getByRole('img', { name: 'Correct answer' }).closest('button')).toHaveTextContent(
      right?.label ?? 'missing',
    );
  });

  it('offers the next course day after a passed lesson', async () => {
    const day = COURSE_DAYS[0];
    const mission = getDayMission(day);
    const run = createRun(mission);
    const saved = {
      ...progress('first-words'),
      id: day.id,
      missionId: mission.id,
      run: { ...run, started: true, completed: true },
    };
    vi.mocked(saveMissionAction).mockResolvedValue({ progress: saved, stale: false });
    open(courseDayUrl(day));
    expect(await screen.findByRole('link', { name: 'Next: Day 2' })).toHaveAttribute(
      'href',
      courseDayUrl(COURSE_DAYS[1]),
    );
    expect(screen.getByRole('link', { name: 'Back to Today' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('region', { name: 'Practise this lesson' })).toBeInTheDocument();
  });

  it('makes retrying the primary action after a failed checkpoint', async () => {
    const day = COURSE_DAYS[29];
    const mission = getDayMission(day);
    const saved = {
      ...progress('first-words'),
      id: day.id,
      missionId: mission.id,
      run: { ...createRun(mission), started: true, completed: true },
    };
    vi.mocked(saveMissionAction).mockResolvedValue({ progress: saved, stale: false });
    open(courseDayUrl(day));
    fireEvent.click(await screen.findByRole('button', { name: 'Retry Day 30' }));
    await waitFor(() => {
      expect(vi.mocked(saveMissionAction).mock.calls.at(-1)?.[2]).toEqual({ type: 'restart' });
    });
    expect(screen.queryByRole('link', { name: /Next: Day/ })).not.toBeInTheDocument();
  });

  it('starts a fresh review run instead of showing an old result', async () => {
    const mission = MISSIONS[0];
    const done = { ...progress(mission.id), run: { ...createRun(mission), started: true, completed: true } };
    vi.mocked(saveMissionAction)
      .mockResolvedValueOnce({ progress: done, stale: false })
      .mockResolvedValueOnce({ progress: { ...done, run: createRun(mission), updatedAt: 1 }, stale: false });
    play(mission, 'review');
    expect(await screen.findByRole('button', { name: 'Let’s try it' })).toBeInTheDocument();
    expect(vi.mocked(saveMissionAction).mock.calls.map(call => call[2])).toEqual([
      { type: 'open' },
      { type: 'restart' },
    ]);
  });

  it('does not open legacy lessons by URL', async () => {
    open('/learn/coffee');
    expect(await screen.findByRole('heading', { name: 'Lesson not found' })).toBeInTheDocument();
    expect(saveMissionAction).not.toHaveBeenCalled();
  });
});
