import { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    ClipboardCheck,
    Laptop,
    PackageCheck,
    X,
    XCircle,
} from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import StatusBadge from '@/Components/StatusBadge';
import ConfirmModal from '@/Components/ConfirmModal';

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

const ROLE_LABELS = {
    administrador_almacen: 'Administrador de almacén',
    profesor: 'Profesor',
    estudiante: 'Estudiante',
};

export default function PrestamoShow({ prestamo }) {
    const { auth, errors: pageErrors } = usePage().props;
    const can = (perm) => (auth?.user?.permisos || []).includes(perm);

    const [confirmAprobar, setConfirmAprobar] = useState(false);
    const [confirmEntregar, setConfirmEntregar] = useState(false);
    const [rejectOpen, setRejectOpen] = useState(false);
    const [auditingDetalle, setAuditingDetalle] = useState(null);

    const rejectForm = useForm({ motivo_rechazo: '' });
    const auditForm = useForm({
        ubicacion: 'Almacén principal - Laboratorio',
        est_recepcion: 'Óptimo',
        observaciones: '',
    });

    const backHref = can('prestamos.ver_todos') ? '/prestamos' : '/prestamos/mis-solicitudes';

    const totalUnidades = prestamo.detalles.length;
    const auditadas = prestamo.detalles.filter((d) => d.auditoria !== null).length;

    const handleAprobar = () => {
        setConfirmAprobar(false);
        router.post(`/prestamos/${prestamo.id_prestamo}/aprobar`);
    };

    const handleEntregar = () => {
        setConfirmEntregar(false);
        router.post(`/prestamos/${prestamo.id_prestamo}/entregar`);
    };

    const submitRechazo = (e) => {
        e.preventDefault();
        rejectForm.post(`/prestamos/${prestamo.id_prestamo}/rechazar`, {
            onSuccess: () => {
                setRejectOpen(false);
                rejectForm.reset();
            },
        });
    };

    const openAuditoria = (detalle) => {
        auditForm.clearErrors();
        auditForm.setData({
            ubicacion: 'Almacén principal - Laboratorio',
            est_recepcion: 'Óptimo',
            observaciones: '',
        });
        setAuditingDetalle(detalle);
    };

    const submitAuditoria = (e) => {
        e.preventDefault();
        if (!auditingDetalle) return;
        auditForm.post(`/detalle-prestamos/${auditingDetalle.id_detalle}/auditar`, {
            onSuccess: () => {
                setAuditingDetalle(null);
                auditForm.reset();
            },
        });
    };

    return (
        <AuthenticatedLayout title={`Préstamo #${prestamo.id_prestamo}`}>
            <Head title={`Préstamo #${prestamo.id_prestamo}`} />

            <Link
                href={backHref}
                className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>Volver a préstamos</span>
            </Link>

            {pageErrors?.estado && (
                <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{pageErrors.estado}</span>
                </div>
            )}

            {/* Header summary card */}
            <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="text-xl font-semibold tracking-tight">
                                Préstamo #{prestamo.id_prestamo}
                            </h2>
                            <StatusBadge status={prestamo.estado} />
                        </div>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Solicitado por{' '}
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                                {prestamo.solicitante?.nombre} {prestamo.solicitante?.apellido}
                            </span>{' '}
                            ({prestamo.solicitante?.codigo} · CI {prestamo.solicitante?.cedula} ·{' '}
                            {ROLE_LABELS[prestamo.solicitante?.rol] || prestamo.solicitante?.rol})
                        </p>
                    </div>

                    {/* Action buttons strictly governed by Spatie permissions and state */}
                    <div className="flex flex-wrap gap-2">
                        {prestamo.estado === 'Pendiente' && can('prestamos.aprobar') && (
                            <button
                                type="button"
                                onClick={() => setConfirmAprobar(true)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                <span>Aprobar</span>
                            </button>
                        )}
                        {prestamo.estado === 'Pendiente' && can('prestamos.rechazar') && (
                            <button
                                type="button"
                                onClick={() => {
                                    rejectForm.clearErrors();
                                    setRejectOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700"
                            >
                                <XCircle className="h-4 w-4" />
                                <span>Rechazar</span>
                            </button>
                        )}
                        {prestamo.estado === 'Aprobado' && can('prestamos.entregar') && (
                            <button
                                type="button"
                                onClick={() => setConfirmEntregar(true)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0b3a47]"
                            >
                                <PackageCheck className="h-4 w-4" />
                                <span>Entregar</span>
                            </button>
                        )}
                    </div>
                </div>

                <dl className="mt-6 grid gap-4 border-t border-slate-200 pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
                    <div>
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Fecha de solicitud</dt>
                        <dd className="mt-0.5 font-medium">{formatFecha(prestamo.fecha_solic)}</dd>
                    </div>
                    <div>
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Fecha de entrega</dt>
                        <dd className="mt-0.5 font-medium">{formatFecha(prestamo.fecha_inic)}</dd>
                    </div>
                    <div>
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Devolución estimada</dt>
                        <dd className="mt-0.5 font-medium">{formatFecha(prestamo.fecha_estimada_dev)}</dd>
                    </div>
                    <div>
                        <dt className="text-xs text-slate-500 dark:text-slate-400">
                            {prestamo.estado === 'Rechazado' ? 'Revisado por' : 'Aprobado por'}
                        </dt>
                        <dd className="mt-0.5 font-medium">
                            {prestamo.aprobador
                                ? `${prestamo.aprobador.nombre} ${prestamo.aprobador.apellido}`
                                : 'Pendiente de revisión'}
                        </dd>
                    </div>
                </dl>

                {prestamo.motivo_rechazo && (
                    <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300">
                        <p className="text-xs font-semibold uppercase">Motivo de rechazo</p>
                        <p className="mt-1">{prestamo.motivo_rechazo}</p>
                    </div>
                )}
            </section>

            {/* Individual units & audit section */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="text-base font-semibold">
                            Unidades del préstamo ({totalUnidades})
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Auditoría individual completada: {auditadas} de {totalUnidades} unidad(es).
                        </p>
                    </div>
                </div>

                <div className="space-y-3">
                    {prestamo.detalles.map((d) => {
                        const canAuditar =
                            can('auditorias.registrar') &&
                            ['En curso', 'En revisión'].includes(prestamo.estado) &&
                            d.auditoria === null;

                        return (
                            <article
                                key={d.id_detalle}
                                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                                            {d.unidad?.foto_equipo ? (
                                                <img
                                                    src={`/storage/${d.unidad.foto_equipo}`}
                                                    alt={d.equipo_nombre}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <Laptop className="h-6 w-6 text-slate-400" />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-xs font-semibold text-[#0f4c5c] dark:text-teal-300">
                                                    {d.unidad?.codigo}
                                                </span>
                                                <StatusBadge status={d.unidad?.est_disponib} />
                                            </div>
                                            <p className="mt-0.5 text-sm font-medium">{d.equipo_nombre}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                {d.categoria} · {d.unidad?.marca} {d.unidad?.modelo} · S/N{' '}
                                                <span className="font-mono">{d.unidad?.num_serie}</span>
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        {d.auditoria ? (
                                            <div className="flex flex-col items-start gap-1 sm:items-end">
                                                <StatusBadge status={d.auditoria.est_recepcion} />
                                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                                    {formatFecha(d.auditoria.fecha_dev)}
                                                </span>
                                            </div>
                                        ) : canAuditar ? (
                                            <button
                                                type="button"
                                                onClick={() => openAuditoria(d)}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f4c5c] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0b3a47]"
                                            >
                                                <ClipboardCheck className="h-4 w-4" />
                                                <span>Auditar</span>
                                            </button>
                                        ) : (
                                            <span className="text-xs text-slate-400 dark:text-slate-500">
                                                Sin auditoría registrada
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {d.auditoria && (
                                    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/60">
                                        <div className="flex flex-wrap gap-x-6 gap-y-1">
                                            <span>
                                                <strong className="text-slate-600 dark:text-slate-300">
                                                    Ubicación:
                                                </strong>{' '}
                                                {d.auditoria.ubicacion}
                                            </span>
                                            <span>
                                                <strong className="text-slate-600 dark:text-slate-300">
                                                    Auditado por:
                                                </strong>{' '}
                                                {d.auditoria.auditor}
                                            </span>
                                        </div>
                                        {d.auditoria.observaciones && (
                                            <p className="mt-1.5 text-slate-600 dark:text-slate-300">
                                                <strong>Observaciones:</strong> {d.auditoria.observaciones}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Confirm aprobar */}
            <ConfirmModal
                open={confirmAprobar}
                title="¿Aprobar préstamo?"
                message={`El préstamo #${prestamo.id_prestamo} pasará a estado Aprobado y sus ${totalUnidades} unidad(es) pasarán a Reservado.`}
                confirmLabel="Aprobar"
                variant="primary"
                onCancel={() => setConfirmAprobar(false)}
                onConfirm={handleAprobar}
            />

            {/* Confirm entregar */}
            <ConfirmModal
                open={confirmEntregar}
                title="¿Entregar equipos físicamente?"
                message={`El préstamo #${prestamo.id_prestamo} pasará a En curso con fecha y hora actual, y sus ${totalUnidades} unidad(es) pasarán a En uso.`}
                confirmLabel="Entregar"
                variant="primary"
                onCancel={() => setConfirmEntregar(false)}
                onConfirm={handleEntregar}
            />

            {/* Reject modal (motivo obligatorio, 3-zone responsive) */}
            {rejectOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    <form
                        onSubmit={submitRechazo}
                        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:max-h-[90dvh] dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                            <h3 className="text-base font-semibold">
                                Rechazar préstamo #{prestamo.id_prestamo}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setRejectOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium">
                                    Motivo de rechazo (obligatorio)
                                </label>
                                <textarea
                                    rows={4}
                                    value={rejectForm.data.motivo_rechazo}
                                    onChange={(e) => rejectForm.setData('motivo_rechazo', e.target.value)}
                                    placeholder="Describe el motivo por el cual se rechaza la solicitud..."
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                />
                                {rejectForm.errors.motivo_rechazo && (
                                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                                        {rejectForm.errors.motivo_rechazo}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setRejectOpen(false)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={rejectForm.processing}
                                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
                            >
                                Rechazar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Audit modal (individual per unit, 3-zone responsive) */}
            {auditingDetalle && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    <form
                        onSubmit={submitAuditoria}
                        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:max-h-[90dvh] dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                            <div>
                                <h3 className="text-base font-semibold">
                                    Auditar unidad {auditingDetalle.unidad?.codigo}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {auditingDetalle.equipo_nombre} · S/N {auditingDetalle.unidad?.num_serie}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAuditingDetalle(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium">
                                    Estado de recepción
                                </label>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                    {['Óptimo', 'Con daños leves', 'Dañado'].map((opcion) => (
                                        <button
                                            key={opcion}
                                            type="button"
                                            onClick={() => auditForm.setData('est_recepcion', opcion)}
                                            className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                                                auditForm.data.est_recepcion === opcion
                                                    ? opcion === 'Óptimo'
                                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                                        : opcion === 'Con daños leves'
                                                          ? 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                                                          : 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                                                    : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                                            }`}
                                        >
                                            {opcion}
                                        </button>
                                    ))}
                                </div>
                                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                    {auditForm.data.est_recepcion === 'Óptimo'
                                        ? 'La unidad volverá automáticamente a Disponible.'
                                        : 'La unidad pasará a En mantenimiento y el préstamo quedará En revisión.'}
                                </p>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium">
                                    Ubicación de resguardo
                                </label>
                                <input
                                    type="text"
                                    value={auditForm.data.ubicacion}
                                    onChange={(e) => auditForm.setData('ubicacion', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                />
                                {auditForm.errors.ubicacion && (
                                    <p className="mt-1 text-xs text-red-600">{auditForm.errors.ubicacion}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium">
                                    Observaciones (opcional)
                                </label>
                                <textarea
                                    rows={3}
                                    value={auditForm.data.observaciones}
                                    onChange={(e) => auditForm.setData('observaciones', e.target.value)}
                                    placeholder="Ej. Cargador completo, pantalla sin rayones..."
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                />
                            </div>
                        </div>

                        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setAuditingDetalle(null)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={auditForm.processing}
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
