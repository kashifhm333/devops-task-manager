import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-900',
    icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />,
  },
  error: {
    container: 'border-rose-200 bg-white text-slate-900',
    icon: <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />,
  },
  info: {
    container: 'border-indigo-200 bg-white text-slate-900',
    icon: <Info className="h-5 w-5 shrink-0 text-indigo-500" />,
  },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      aria-live="polite"
    >
      {toasts.map((item) => {
        const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
        return (
          <div
            key={item.id}
            className={`pointer-events-auto animate-slide-in-right flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${style.container}`}
          >
            {style.icon}
            <p className="flex-1 text-sm font-medium leading-snug text-slate-700">
              {item.message}
            </p>
            <button
              type="button"
              onClick={() => removeToast(item.id)}
              className="rounded-md p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

