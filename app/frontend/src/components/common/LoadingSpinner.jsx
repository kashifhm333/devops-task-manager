import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ size = 'md', label = '', fullScreen = false }) {
  const sizeClass = {
    sm: 'h-4 w-4',
    md: 'h-7 w-7',
    lg: 'h-10 w-10',
  }[size];

  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <Loader2 className={`${sizeClass} animate-spin text-indigo-600`} />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-slate-50">
        {content}
      </div>
    );
  }

  return <div className="flex w-full items-center justify-center py-12">{content}</div>;
}

