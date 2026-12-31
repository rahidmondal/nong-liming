import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { Navigation } from './Navigation';

function navAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Navigation />
    </MemoryRouter>,
  );
  return within(screen.getByRole('navigation', { name: 'Main' }));
}

describe('main navigation', () => {
  it('lists five tabs in learning order', () => {
    const links = navAt('/').getAllByRole('link');
    expect(links.map(link => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Today', '/'],
      ['Course', '/course'],
      ['Practise', '/practice'],
      ['Review', '/review'],
      ['Me', '/me'],
    ]);
  });

  it.each([
    ['/learn/thai-day-01', 'Course'],
    ['/tone-trainer', 'Practise'],
    ['/decks/1/study', 'Review'],
    ['/review/today', 'Review'],
    ['/reference', 'Me'],
    ['/', 'Today'],
  ])('marks the parent tab of %s', (path, tab) => {
    expect(navAt(path).getByRole('link', { current: 'page' })).toHaveTextContent(tab);
  });

  it('marks no tab on a page outside the tabs', () => {
    expect(navAt('/no-such-page').queryByRole('link', { current: 'page' })).toBeNull();
  });
});
