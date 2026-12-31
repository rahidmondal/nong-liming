import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { practiceLinksFor } from './coursePractice';
import type { Mission } from './missionTypes';

export function PracticeLinks({ mission }: { mission: Pick<Mission, 'course'> }) {
  const links = mission.course ? practiceLinksFor(mission.course) : [];
  if (links.length === 0) return null;
  return (
    <section aria-label="Practise this lesson" className="rounded-2xl border border-border bg-card p-5 space-y-3">
      <h2 className="font-bold">Practise this</h2>
      <ul className="space-y-2">
        {links.map(link => (
          <li key={link.to}>
            <Link
              to={link.to}
              className="flex items-center gap-3 rounded-xl bg-muted/50 p-3 hover:bg-muted transition-colors"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-sm">{link.title}</span>
                <span className="block text-xs text-muted-foreground mt-0.5">{link.detail}</span>
              </span>
              <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
