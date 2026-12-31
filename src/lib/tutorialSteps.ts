export interface TutorialStep {
  route: string;
  element: string;
  title: string;
  description: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    route: '/',
    element: '#today-primary',
    title: 'Today: one step at a time',
    description:
      'Today shows the one thing to do next. Reviews that are due come first, then your next lesson, then a done-for-today screen with what comes tomorrow.',
  },
  {
    route: '/course',
    element: '#nav-course',
    title: 'The whole course',
    description:
      'Course shows every day of your path, what you have finished and what is next. Any day stays open if you want to go back.',
  },
  {
    route: '/practice',
    element: '#nav-tab-practice',
    title: 'Extra practice',
    description:
      'Practise holds conversations, the tone trainer, reading and writing tools. Lessons link here when a tool fits what you just learned.',
  },
  {
    route: '/review',
    element: '#nav-tab-review',
    title: 'Review what you learned',
    description:
      'Review brings back letters, phrases and rules from your lessons just before you would forget them. Your flashcard decks live here too.',
  },
  {
    route: '/me',
    element: '#nav-tab-me',
    title: 'Your progress',
    description:
      'Me shows your course days, your streak, what you know and your offerings, with the reference, dictionary and settings close by.',
  },
  {
    route: '/settings',
    element: '#settings-backup',
    title: 'Keep a backup',
    description:
      'Export a .nong backup to keep your progress, or import one to restore it. You can replay this tour from Settings at any time.',
  },
];
