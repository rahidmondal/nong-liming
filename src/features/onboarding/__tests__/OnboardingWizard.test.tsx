import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getLearnerName, isOnboardingComplete } from '@/lib/onboarding';
import { seedDatabaseForBeginner } from '@/lib/seedDatabase';
import { OnboardingWizard } from '../OnboardingWizard';

const update = vi.hoisted(() => vi.fn().mockResolvedValue(1));
vi.mock('@/lib/db', () => ({ db: { userStats: { update } }, getOrCreateUserStats: vi.fn().mockResolvedValue({}) }));
vi.mock('@/lib/seedDatabase', () => ({ seedDatabaseForBeginner: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/components/toast-provider', () => ({ useToast: () => ({ show: vi.fn() }) }));

describe('onboarding', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('submits the name with Enter, goes back, and saves the name and pace', async () => {
    const onComplete = vi.fn();
    render(<OnboardingWizard onComplete={onComplete} />);
    const input = screen.getByRole('textbox', { name: 'Your name' });
    fireEvent.change(input, { target: { value: ' Ploy ' } });
    fireEvent.submit(input);
    expect(await screen.findByText('Nice to meet you, Ploy!')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByRole('textbox', { name: 'Your name' })).toHaveValue(' Ploy ');
    fireEvent.submit(screen.getByRole('textbox', { name: 'Your name' }));
    fireEvent.click(await screen.findByRole('button', { name: /30 days/ }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Beginner/ }));
    fireEvent.click(screen.getByRole('button', { name: /Let's Go!/ }));
    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledOnce();
    });
    expect(getLearnerName()).toBe('Ploy');
    expect(update).toHaveBeenCalledWith(1, { courseDuration: 30 });
    expect(seedDatabaseForBeginner).toHaveBeenCalledOnce();
    expect(isOnboardingComplete()).toBe(true);
  });
});
