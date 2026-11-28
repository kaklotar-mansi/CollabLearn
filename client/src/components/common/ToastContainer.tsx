import React from 'react';
import { useToastStore } from '../../store/useToastStore.js';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let borderClass = 'border-primary/40 bg-surface-light dark:bg-surface-dark text-ink-light dark:text-ink-dark';
        let icon = <Info className="w-5 h-5 text-primary flex-shrink-0" />;

        if (toast.type === 'success') {
          borderClass = 'border-primary/40 bg-surface-light dark:bg-surface-dark text-ink-light dark:text-ink-dark';
          icon = <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />;
        } else if (toast.type === 'error') {
          borderClass = 'border-danger/40 bg-surface-light dark:bg-surface-dark text-ink-light dark:text-ink-dark';
          icon = <AlertCircle className="w-5 h-5 text-danger flex-shrink-0" />;
        } else if (toast.type === 'warning') {
          borderClass = 'border-accent/40 bg-surface-light dark:bg-surface-dark text-ink-light dark:text-ink-dark';
          icon = <AlertTriangle className="w-5 h-5 text-accent flex-shrink-0" />;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-lg shadow-card border flex items-start gap-3 transition-all duration-200 animate-in fade-in slide-in-from-bottom-2 ${borderClass}`}
          >
            {icon}
            <div className="flex-1 text-xs">
              {toast.title && <h5 className="font-semibold mb-0.5">{toast.title}</h5>}
              <p className="text-muted-light dark:text-muted-dark leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-muted-light hover:text-ink-light dark:hover:text-ink-dark transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
