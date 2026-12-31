import type { ComponentType } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ThaiFlameIcon, ThaiLotusIcon, ThaiManuscriptIcon, ThaiPavilionIcon, ThaiTempleIcon } from './ThaiIcons';

interface Tab {
  id: string;
  to: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
  sections: string[];
}

export const TABS: Tab[] = [
  { id: 'nav-tab-today', to: '/', label: 'Today', Icon: ThaiFlameIcon, sections: ['/'] },
  { id: 'nav-tab-course', to: '/course', label: 'Course', Icon: ThaiTempleIcon, sections: ['/course', '/learn'] },
  {
    id: 'nav-tab-practice',
    to: '/practice',
    label: 'Practise',
    Icon: ThaiPavilionIcon,
    sections: ['/practice', '/tone-trainer', '/reading', '/lessons', '/builder', '/sentence-practice', '/street', '/journey'],
  },
  { id: 'nav-tab-review', to: '/review', label: 'Review', Icon: ThaiManuscriptIcon, sections: ['/review', '/decks'] },
  {
    id: 'nav-tab-me',
    to: '/me',
    label: 'Me',
    Icon: ThaiLotusIcon,
    sections: ['/me', '/reference', '/dictionary', '/settings'],
  },
];

export function activeTab(pathname: string): Tab | undefined {
  return TABS.find(tab => tab.sections.some(section => pathname === section || pathname.startsWith(`${section}/`)));
}

export function Navigation() {
  const { pathname } = useLocation();
  const active = activeTab(pathname);
  return (
    <nav
      aria-label="Main"
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t border-border pb-safe md:top-0 md:bottom-0 md:right-auto md:w-24 md:border-t-0 md:border-r md:flex md:flex-col md:justify-center"
    >
      <div className="max-w-md mx-auto flex justify-around p-2 md:flex-col md:space-y-6 md:p-4">
        {TABS.map(({ id, to, label, Icon }) => {
          const isActive = active?.id === id;
          return (
            <Link
              key={id}
              to={to}
              id={id}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center p-2 rounded-xl transition-colors min-w-[60px] ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Icon className="w-7 h-7" />
              <span className="text-xs mt-1 font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
