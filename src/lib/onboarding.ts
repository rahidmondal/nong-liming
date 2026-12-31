export const ONBOARDING_KEY = 'nong-liming-onboarding-complete';
export const LEARNER_NAME_KEY = 'nong-liming-learner-name';

export function isOnboardingComplete(): boolean {
  return localStorage.getItem(ONBOARDING_KEY) === 'true';
}

export function setOnboardingComplete(): void {
  localStorage.setItem(ONBOARDING_KEY, 'true');
}

export function getLearnerName(): string {
  try {
    return localStorage.getItem(LEARNER_NAME_KEY)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function setLearnerName(name: string): void {
  localStorage.setItem(LEARNER_NAME_KEY, name.trim());
}
