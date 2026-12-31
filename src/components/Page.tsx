import type { ReactNode } from 'react';
import { BackButton } from '@/components/BackButton';
import { cn } from '@/lib/utils';

export function Page({
  wide = false,
  className,
  children,
}: {
  wide?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('mx-auto w-full px-4 sm:px-6 pb-10', wide ? 'max-w-5xl' : 'max-w-2xl', className)}>
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  back,
  actions,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  back?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('py-6', className)}>
      {back && <BackButton fallback={back} className="mb-2" />}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {description && <p className="text-muted-foreground mt-1">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2 pt-1">{actions}</div>}
      </div>
    </header>
  );
}
