import { render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppScreens } from './App';

vi.mock('@/components/UpdatePrompt', () => ({ UpdatePrompt: () => null }));
vi.mock('@/features/guidedStudy/CoursePage', () => ({ CoursePage: () => <h1>Course stub</h1> }));
vi.mock('@/features/me/MePage', () => ({ MePage: () => <h1>Me stub</h1> }));

function Where() {
  return <output data-testid="where">{useLocation().pathname}</output>;
}

describe('retired routes', () => {
  it.each([
    ['/unalome', '/course', 'Course stub'],
    ['/stats', '/me', 'Me stub'],
  ])('sends %s to %s', async (from, to, heading) => {
    render(
      <MemoryRouter initialEntries={[from]}>
        <AppScreens />
        <Where />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
    expect(screen.getByTestId('where')).toHaveTextContent(to);
  });
});
