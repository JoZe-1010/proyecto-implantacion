import { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Eye, Plus, Search } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import StatusBadge from '@/Components/StatusBadge';

const ESTADOS = ['Pendiente', 'Aprobado', 'En curso', 'En revisión', 'Finalizado', 'Rechazado'];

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

export default function PrestamosIndex({ prestamos, resumen, filters }) {
    const { auth } = usePage().props;
    const canSolicitar = (auth?.user?.permisos || []).includes('prestamos.solicitar');
    const [search, setSearch] = useState(filters?.search || '');
    const [estado, setEstado] = useState(filters?.estado || '');

    const applyFilters = (nextSearch = search, nextEstado = estado) => {
        router.get(
            '/prestamos',
            { search: nextSearch || undefined, estado: nextEstado || undefined },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AuthenticatedLayout title="Gestión de préstamos">
            <Head title="Gestión de préstamos" />

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">Control de préstamos y devoluciones</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Revisa solicitudes pendientes, registra entregas físicas y audita cada unidad devuelta.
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

            {/* Summary cards */}
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {ESTADOS.map((est) => (
                    <button
                        key={est}
                        type="button"
                        onClick={() => {
                            const next = estado === est ? '' : est;
                            setEstado(next);
                            applyFilters(search, next);
                        }}
                        className={`rounded-xl border p-3 text-left transition ${
                            estado === est
                                ? 'border-[#0f4c5c] bg-[#0f4c5c]/5 dark:border-teal-400 dark:bg-teal-500/10'
                                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                        }`}
                    >
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{est}</p>
                        <p className="mt-1 text-2xl font-semibold tracking-tight">{resumen?.[est] ?? 0}</p>
                    </button>
                ))}
            </div>

            {/* Search bar */}
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            applyFilters(e.target.value, estado);
                        }}
                        placeholder="Buscar por #, cédula, código USR-, nombre o unidad EQP-..."
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                    />
                </div>
                <select
                    value={estado}
                    onChange={(e) => {
                        setEstado(e.target.value);
                        applyFilters(search, e.target.value);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                >
                    <option value="">Todos los estados</option>
                    {ESTADOS.map((est) => (
                        <option key={est} value={est}>
                            {est}
                        </option>
                    ))}
                </select>
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                            <tr>
                                <th className="px-4 py-3">#</th>
                                <th className="px-4 py-3">Solicitante</th>
                                <th className="px-4 py-3">Unidades / Auditoría</th>
                                <th className="px-4 py-3">Devolución estimada</th>
                                <th className="px-4 py-3">Estado</th>
                                <th className="px-4 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {prestamos.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                                        No se encontraron préstamos con los filtros actuales.
                                    </td>
                                </tr>
                            ) : (
                                prestamos.map((p) => (
                                    <tr key={p.id_prestamo} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td className="px-4 py-3 font-mono text-xs font-semibold">
                                            #{p.id_prestamo}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium">{p.solicitante}</p>
                                            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                                                {p.solicitante_codigo} · CI {p.solicitante_cedula}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 text-xs">
                                            <p className="font-mono font-medium text-[#0f4c5c] dark:text-teal-300">
                                                {p.codigos_unidades.join(', ')}
                                            </p>
                                            <p className="text-slate-500 dark:text-slate-400">
                                                Auditadas: {p.unidades_auditadas}/{p.total_unidades}
                                            </p>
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
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                <span>Gestionar</span>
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
