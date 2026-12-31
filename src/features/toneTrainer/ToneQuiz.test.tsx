import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToneQuiz } from './ToneQuiz';
import { TONE_QUESTIONS } from './toneData';

const audio = vi.hoisted(() => ({ isAvailable: false, isSpeaking: false, speak: vi.fn() }));
vi.mock('@/hooks/useTTS', () => ({ useTTS: () => audio }));

describe('tone quiz audio and feedback', () => {
  it('offers written tone practice instead of a silent graded quiz', () => {
    audio.isAvailable = false;
    render(
      <MemoryRouter>
        <ToneQuiz question={TONE_QUESTIONS[0]} onNext={vi.fn()} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Thai audio is unavailable');
    expect(screen.getByRole('link')).toHaveAttribute('href', '/reference?tab=tones');
    expect(screen.queryByRole('button', { name: 'Play audio' })).not.toBeInTheDocument();
  });

  it('marks a wrong pick, reveals the syllable and the right tone, and waits for Next', () => {
    audio.isAvailable = true;
    const onNext = vi.fn();
    const question = TONE_QUESTIONS[0];
    render(
      <MemoryRouter>
        <ToneQuiz question={question} onNext={onNext} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /low/i }));
    expect(screen.getByRole('img', { name: 'Your pick, not correct' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /mid/i })).toContainElement(
      screen.getByRole('img', { name: 'Correct answer' }),
    );
    const feedback = screen.getByRole('status');
    expect(feedback).toHaveTextContent('Not quite.');
    expect(feedback).toHaveTextContent(question.syllable);
    expect(feedback).toHaveTextContent(question.romanization);
    expect(onNext).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onNext).toHaveBeenCalledExactlyOnceWith(false);
  });
});
