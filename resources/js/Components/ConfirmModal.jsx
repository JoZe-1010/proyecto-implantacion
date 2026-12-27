import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
    open,
    title,
    message,
    confirmLabel = 'Confirmar',
    cancelLabel = 'Cancelar',
    variant = 'danger',
    processing = false,
    onConfirm,
    onCancel,
}) {
    if (!open) return null;

    const confirmColors =
        variant === 'danger'
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : variant === 'warning'
              ? 'bg-amber-600 hover:bg-amber-700 text-white'
              : 'bg-[#0f4c5c] hover:bg-[#0b3a47] text-white';

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
        >
            <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <h3 id="confirm-modal-title" className="text-base font-semibold text-slate-900 dark:text-white">
                            {title}
                        </h3>
                    </div>
                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            aria-label="Cerrar diálogo"
                            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {message}
                </p>

                <div className="mt-6 flex items-center justify-end gap-3">
                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={processing}
                            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                            {cancelLabel}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${confirmColors}`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
