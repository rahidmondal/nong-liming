import type { ReactNode } from 'react';
import { NongLiMing } from '@/features/journey/NongLiMing';
import { cn } from '@/lib/utils';

export function LiMingNote({
  children,
  className,
  size = 'h-12 w-12',
}: {
  children: ReactNode;
  className?: string;
  size?: string;
}) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <NongLiMing outfit="guide" className={cn('shrink-0', size)} />
      <p className="min-w-0 flex-1 text-sm leading-snug">
        <span className="sr-only">Nong LiMing: </span>
        {children}
      </p>
    </div>
  );
}
