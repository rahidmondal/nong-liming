import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { replayTutorial, useTutorial } from '../useTutorial';

const showToast = vi.hoisted(() => vi.fn());
vi.mock('@/components/toast-provider', () => ({ useToast: () => ({ show: showToast }) }));
vi.mock('driver.js', () => {
  throw new Error('chunk failed');
});

function Page() {
  useTutorial();
  return <button onClick={replayTutorial}>Replay</button>;
}

describe('tutorial load failure', () => {
  it('tells the user when driver.js cannot be loaded', async () => {
    render(
      <MemoryRouter>
        <Page />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText('Replay'));
    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith("Couldn't start the tour. Try again.", { type: 'error' });
    });
  });
});
