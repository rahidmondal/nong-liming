import { lessons } from '@/data/lessons';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { ThaiPavilionIcon as MessageCircle } from '@/components/ThaiIcons';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Page, PageHeader } from '@/components/Page';
import { tileLink } from '@/lib/ui';

export function LessonsOverview() {
  const progressList = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  const progressMap = new Map(progressList.map(p => [p.lessonId, p]));

  const isLessonUnlocked = (index: number) => {
    if (index === 0) return true;
    const prevLessonId = lessons[index - 1].id;
    return progressMap.get(prevLessonId)?.completed ?? false;
  };

  return (
    <Page>
      <PageHeader back="/practice" title="Conversations" description="Practise real everyday exchanges." />

      <main>
        <ol className="space-y-3">
          {lessons.map((lesson, idx) => {
            const unlocked = isLessonUnlocked(idx);
            const isCompleted = progressMap.get(lesson.id)?.completed ?? false;
            const content = (
              <>
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    isCompleted
                      ? 'bg-primary text-primary-foreground'
                      : unlocked
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" aria-label="Completed" />
                  ) : unlocked ? (
                    <MessageCircle className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" aria-label="Locked" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block font-semibold ${unlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {lesson.title}
                  </span>
                  <span className="block text-xs text-muted-foreground mt-0.5">{lesson.description}</span>
                  {!unlocked && idx > 0 && (
                    <span className="block text-xs font-medium text-muted-foreground mt-1">
                      Finish “{lessons[idx - 1].title}” to unlock
                    </span>
                  )}
                  <span className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    Difficulty
                    <span className="flex gap-1" aria-label={`${String(lesson.difficulty)} of 3`}>
                      {[1, 2, 3].map(level => (
                        <span
                          key={level}
                          className={`w-2.5 h-2.5 rounded-full ${
                            level <= lesson.difficulty
                              ? unlocked
                                ? 'bg-primary'
                                : 'bg-muted-foreground/30'
                              : 'bg-muted'
                          }`}
                        />
                      ))}
                    </span>
                  </span>
                </span>
                {unlocked && <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />}
              </>
            );
            return (
              <li key={lesson.id}>
                {unlocked ? (
                  <Link to={`/lessons/${lesson.id}`} className={`flex items-center gap-4 p-5 ${tileLink}`}>
                    {content}
                  </Link>
                ) : (
                  <div aria-disabled="true" className="flex items-center gap-4 p-5 rounded-2xl bg-muted/40">
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </main>
    </Page>
  );
}
