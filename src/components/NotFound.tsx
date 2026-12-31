import { Link } from 'react-router-dom';

interface NotFoundProps {
  title?: string;
  to?: string;
  linkLabel?: string;
}

export function NotFound({ title = 'Page not found', to = '/', linkLabel = 'Back to Home' }: NotFoundProps) {
  return (
    <main className="min-h-[60dvh] flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>
      <Link to={to} className="rounded-2xl bg-primary px-5 py-3 font-bold text-primary-foreground">
        {linkLabel}
      </Link>
    </main>
  );
}
