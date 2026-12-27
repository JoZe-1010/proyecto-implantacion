import { Head, Link, router, usePage } from '@inertiajs/react';
import { Eye, Plus } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import StatusBadge from '@/Components/StatusBadge';

const ESTADOS = ['Pendiente', 'Aprobado', 'Rechazado', 'En curso', 'En revisión', 'Finalizado'];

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

export default function MisSolicitudes({ prestamos, filters }) {
    const { auth } = usePage().props;
    const canSolicitar = (auth?.user?.permisos || []).includes('prestamos.solicitar');

    const handleEstado = (estado) => {
        router.get(
            '/prestamos/mis-solicitudes',
            { estado: estado || undefined },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AuthenticatedLayout title="Mis solicitudes">
            <Head title="Mis solicitudes" />

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">Historial de mis préstamos</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Consulta el estado de tus solicitudes, entregas y auditorías de devolución.
                    </p>
                </div>
                {canSolicitar && (
                    <Link
                        href="/prestamos/solicitar"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0b3a47]"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Crear</span>
                    </Link>
                )}
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => handleEstado('')}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        !filters?.estado
                            ? 'border-[#0f4c5c] bg-[#0f4c5c] text-white'
                            : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                >
                    Todos
                </button>
                {ESTADOS.map((est) => (
                    <button
                        key={est}
                        type="button"
                        onClick={() => handleEstado(est)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                            filters?.estado === est
                                ? 'border-[#0f4c5c] bg-[#0f4c5c] text-white'
                                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                    >
                        {est}
                    </button>
                ))}
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                            <tr>
                                <th className="px-4 py-3">#</th>
                                <th className="px-4 py-3">Unidades</th>
                                <th className="px-4 py-3">Solicitud</th>
                                <th className="px-4 py-3">Devolución estimada</th>
                                <th className="px-4 py-3">Estado</th>
                                <th className="px-4 py-3 text-right">Detalle</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {prestamos.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                                        No tienes solicitudes registradas en este estado.
                                    </td>
                                </tr>
                            ) : (
                                prestamos.map((p) => (
                                    <tr key={p.id_prestamo} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td className="px-4 py-3 font-mono text-xs font-semibold">
                                            #{p.id_prestamo}
                                        </td>
                                        <td className="px-4 py-3 text-xs">
                                            <span className="font-medium">{p.total_unidades}</span>{' '}
                                            <span className="font-mono text-slate-500 dark:text-slate-400">
                                                ({p.codigos_unidades.join(', ')})
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                            {formatFecha(p.fecha_solic)}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                            {formatFecha(p.fecha_estimada_dev)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={p.estado} />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link
                                                href={`/prestamos/${p.id_prestamo}`}
                                                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#0f4c5c] hover:bg-[#0f4c5c]/10 dark:text-teal-300 dark:hover:bg-teal-500/10"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                <span>Ver</span>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
