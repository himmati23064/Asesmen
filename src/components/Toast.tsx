import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const Icon =
          t.type === 'success'
            ? CheckCircle2
            : t.type === 'warning'
            ? AlertTriangle
            : t.type === 'error'
            ? XCircle
            : Info;
        const tone =
          t.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
            : t.type === 'warning'
            ? 'bg-amber-50 border-amber-200 text-amber-950'
            : t.type === 'error'
            ? 'bg-red-50 border-red-200 text-red-950'
            : 'bg-white border-slate-200 text-slate-900';
        const iconTone =
          t.type === 'success'
            ? 'text-emerald-700'
            : t.type === 'warning'
            ? 'text-amber-700'
            : t.type === 'error'
            ? 'text-red-700'
            : 'text-blue-700';

        return (
          <div
            key={t.id}
            role="status"
            className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-sm transition-all duration-200 ${tone}`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconTone}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{t.title}</p>
              {t.message && <p className="text-xs opacity-80 mt-0.5 leading-relaxed">{t.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Tutup notifikasi"
              className="p-0.5 rounded hover:bg-black/5 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
