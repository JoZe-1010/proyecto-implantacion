import { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Laptop, Wrench, X, XCircle } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import StatusBadge from '@/Components/StatusBadge';

function formatFecha(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-VE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function MantenimientoIndex({ unidades, resumen, filters }) {
    const { auth } = usePage().props;
    const can = (perm) => (auth?.user?.permisos || []).includes(perm);

    const [resolving, setResolving] = useState(null);
    const form = useForm({
        resultado: 'Disponible',
        observaciones: '',
    });

    const handleEstadoFilter = (estado) => {
        router.get('/mantenimiento', { estado }, { preserveState: true, replace: true });
    };

    const openResolver = (unidad, resultadoInicial = 'Disponible') => {
        form.clearErrors();
        form.setData({
            resultado: resultadoInicial,
            observaciones: '',
        });
        setResolving(unidad);
    };

    const submitResolver = (e) => {
        e.preventDefault();
        if (!resolving) return;
        form.post(`/mantenimiento/${resolving.id_equipo_det}/resolver`, {
            onSuccess: () => {
                setResolving(null);
                form.reset();
            },
        });
    };

    const tabs = [
        { key: 'En mantenimiento', label: `En mantenimiento (${resumen.en_mantenimiento})` },
        { key: 'De baja', label: `De baja (${resumen.de_baja})` },
        { key: 'todos', label: 'Todos' },
    ];

    return (
        <AuthenticatedLayout title="Mantenimiento">
            <Head title="Mantenimiento" />

            <div className="mb-6">
                <h2 className="text-lg font-semibold tracking-tight">Gestión de mantenimiento</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Revisa las unidades con daños reportados, registra su reparación o baja definitiva y actualiza automáticamente los préstamos en revisión.
                </p>
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-3">
                <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Unidades en mantenimiento</p>
                    <p className="mt-1 text-2xl font-semibold text-rose-600 dark:text-rose-400">
                        {resumen.en_mantenimiento}
                    </p>
                </article>
                <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Unidades de baja</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-700 dark:text-slate-200">
                        {resumen.de_baja}
                    </p>
                </article>
                <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Préstamos en revisión</p>
                    <p className="mt-1 text-2xl font-semibold text-amber-600 dark:text-amber-400">
                        {resumen.prestamos_en_revision}
                    </p>
                </article>
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => handleEstadoFilter(tab.key)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                            filters?.estado === tab.key
                                ? 'border-[#0f4c5c] bg-[#0f4c5c] text-white'
                                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="space-y-3">
                {unidades.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                        No hay unidades registradas en este estado.
                    </div>
                ) : (
                    unidades.map((u) => (
                        <article
                            key={u.id_equipo_det}
                            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div className="flex items-start gap-4">
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                                        {u.foto_equipo ? (
                                            <img
                                                src={`/storage/${u.foto_equipo}`}
                                                alt={u.equipo_nombre}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <Laptop className="h-6 w-6 text-slate-400" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-xs font-semibold text-[#0f4c5c] dark:text-teal-300">
                                                {u.codigo}
                                            </span>
                                            <StatusBadge status={u.est_disponib} />
                                        </div>
                                        <p className="mt-0.5 text-sm font-medium">{u.equipo_nombre}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {u.categoria} · {u.marca} {u.modelo} · S/N{' '}
                                            <span className="font-mono">{u.num_serie}</span>
                                        </p>
                                        {u.prestamo_id && (
                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                Último préstamo:{' '}
                                                <Link
                                                    href={`/prestamos/${u.prestamo_id}`}
                                                    className="font-medium text-[#0f4c5c] hover:underline dark:text-teal-300"
                                                >
                                                    #{u.prestamo_id}
                                                </Link>{' '}
                                                ({u.prestamo_estado}) · {u.solicitante}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {u.est_disponib === 'En mantenimiento' && can('mantenimiento.resolver') && (
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openResolver(u, 'Disponible')}
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-emerald-700"
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            <span>Marcar reparada</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openResolver(u, 'De baja')}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                        >
                                            <XCircle className="h-3.5 w-3.5" />
                                            <span>Dar de baja</span>
                                        </button>
                                    </div>
                                )}
                            </div>

                            {u.auditoria && (
                                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/60">
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                        <span className="flex items-center gap-1.5">
                                            <strong>Reporte:</strong> <StatusBadge status={u.auditoria.est_recepcion} />
                                        </span>
                                        <span>
                                            <strong>Ubicación:</strong> {u.auditoria.ubicacion}
                                        </span>
                                        <span>
                                            <strong>Fecha:</strong> {formatFecha(u.auditoria.fecha_dev)}
                                        </span>
                                    </div>
                                    {u.auditoria.observaciones && (
                                        <p className="mt-1.5 text-slate-600 dark:text-slate-300">
                                            <strong>Detalle:</strong> {u.auditoria.observaciones}
                                        </p>
                                    )}
                                </div>
                            )}
                        </article>
                    ))
                )}
            </div>

            {/* 3-zone responsive resolve modal */}
            {resolving && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    <form
                        onSubmit={submitResolver}
                        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:max-h-[90dvh] dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f4c5c]/10 text-[#0f4c5c] dark:bg-teal-400/10 dark:text-teal-300">
                                    <Wrench className="h-4 w-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold">Resolver mantenimiento</h3>
                                    <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                                        {resolving.codigo}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setResolving(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium">Resultado de la revisión</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => form.setData('resultado', 'Disponible')}
                                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                                            form.data.resultado === 'Disponible'
                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                                : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                                        }`}
                                    >
                                        Reparada (Disponible)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => form.setData('resultado', 'De baja')}
                                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                                            form.data.resultado === 'De baja'
                                                ? 'border-slate-600 bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white'
                                                : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                                        }`}
                                    >
                                        Baja definitiva
                                    </button>
                                </div>
                                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                    Si esta era la única unidad pendiente de un préstamo en revisión, se cerrará automáticamente como Finalizado.
                                </p>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium">
                                    Observaciones / diagnóstico (obligatorio)
                                </label>
                                <textarea
                                    rows={4}
                                    value={form.data.observaciones}
                                    onChange={(e) => form.setData('observaciones', e.target.value)}
                                    placeholder="Describe el trabajo realizado o el motivo de baja definitiva..."
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                />
                                {form.errors.observaciones && (
                                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                                        {form.errors.observaciones}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setResolving(null)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b3a47] disabled:opacity-60"
                            >
                                Confirmar
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
