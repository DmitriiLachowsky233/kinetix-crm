import { CheckCircle2, Info, X } from 'lucide-react';
import { useCrmStore } from '../../store/useCrmStore';

export function ToastContainer() {
  const toasts = useCrmStore((s) => s.toasts);
  const dismissToast = useCrmStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-lg transition-all"
        >
          {toast.variant === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
          ) : (
            <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 text-sm">
            <div className="font-semibold text-slate-900 dark:text-slate-100">
              {toast.title}
            </div>
            {toast.description && (
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                {toast.description}
              </div>
            )}
          </div>
          <button
            onClick={() => dismissToast(toast.id)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}