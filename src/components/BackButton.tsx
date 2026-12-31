import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function canGoBack(): boolean {
  const state = window.history.state as { idx?: unknown } | null;
  return typeof state?.idx === 'number' && state.idx > 0;
}

export function BackButton({ fallback, className = '' }: { fallback: string; className?: string }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => {
        if (canGoBack()) void navigate(-1);
        else void navigate(fallback);
      }}
      className={`inline-flex items-center gap-2 p-2 -ml-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors ${className}`}
    >
      <ArrowLeft className="w-5 h-5" />
      Back
    </button>
  );
}
