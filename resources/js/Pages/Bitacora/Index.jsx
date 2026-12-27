import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { RotateCcw, Search } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

function formatFecha(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-VE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

export default function BitacoraIndex({ movimientos, usuarios, modulos, acciones, filters }) {
    const [form, setForm] = useState({
        id_usuario: filters?.id_usuario || '',
        modulo: filters?.modulo || '',
        accion: filters?.accion || '',
        desde: filters?.desde || '',
        hasta: filters?.hasta || '',
    });

    const applyFilters = (e) => {
        e.preventDefault();
        router.get(
            '/bitacora',
            Object.fromEntries(Object.entries(form).filter(([, v]) => v !== '')),
            { preserveState: true, replace: true },
        );
    };

    const resetFilters = () => {
        const empty = { id_usuario: '', modulo: '', accion: '', desde: '', hasta: '' };
        setForm(empty);
        router.get('/bitacora', {}, { preserveState: true, replace: true });
    };

    return (
        <AuthenticatedLayout title="Bitácora de movimientos">
            <Head title="Bitácora de movimientos" />

            <div className="mb-6">
                <h2 className="text-lg font-semibold tracking-tight">Auditoría global del sistema</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Registro completo de accesos, operaciones de inventario, préstamos, auditorías, permisos y respaldos SQL.
                </p>
            </div>

            <form
                onSubmit={applyFilters}
                className="mb-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-6 dark:border-slate-800 dark:bg-slate-900"
            >
                <select
                    value={form.id_usuario}
                    onChange={(e) => setForm({ ...form, id_usuario: e.target.value })}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                    <option value="">Todos los usuarios</option>
                    {usuarios.map((u) => (
                        <option key={u.id_usuario} value={u.id_usuario}>
                            {u.codigo} · {u.nombre} {u.apellido}
                        </option>
                    ))}
                </select>

                <select
                    value={form.modulo}
                    onChange={(e) => setForm({ ...form, modulo: e.target.value })}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                    <option value="">Todos los módulos</option>
                    {modulos.map((m) => (
                        <option key={m} value={m}>
                            {m}
                        </option>
                    ))}
                </select>

                <select
                    value={form.accion}
                    onChange={(e) => setForm({ ...form, accion: e.target.value })}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                    <option value="">Todas las acciones</option>
                    {acciones.map((a) => (
                        <option key={a} value={a}>
                            {a}
                        </option>
                    ))}
                </select>

                <input
                    type="date"
                    value={form.desde}
                    onChange={(e) => setForm({ ...form, desde: e.target.value })}
                    aria-label="Fecha desde"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />

                <input
                    type="date"
                    value={form.hasta}
                    onChange={(e) => setForm({ ...form, hasta: e.target.value })}
                    aria-label="Fecha hasta"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                />

                <div className="flex gap-2">
                    <button
                        type="submit"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0f4c5c] px-3 py-2 text-xs font-medium text-white hover:bg-[#0b3a47]"
                    >
                        <Search className="h-3.5 w-3.5" />
                        <span>Filtrar</span>
                    </button>
                    <button
                        type="button"
                        onClick={resetFilters}
                        title="Limpiar filtros"
                        className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                </div>
            </form>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                            <tr>
                                <th className="px-4 py-3">Fecha y hora</th>
                                <th className="px-4 py-3">Usuario</th>
                                <th className="px-4 py-3">Módulo / Acción</th>
                                <th className="px-4 py-3">Descripción</th>
                                <th className="px-4 py-3">IP</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {movimientos.data.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                                        No se encontraron registros para los filtros seleccionados.
                                    </td>
                                </tr>
                            ) : (
                                movimientos.data.map((m) => (
                                    <tr key={m.id_bitacora} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td className="px-4 py-3 text-xs whitespace-nowrap text-slate-600 dark:text-slate-400">
                                            {formatFecha(m.created_at)}
                                        </td>
                                        <td className="px-4 py-3 text-xs">
                                            <p className="font-medium">{m.usuario}</p>
                                            {m.usuario_codigo && (
                                                <p className="font-mono text-[11px] text-slate-500">{m.usuario_codigo}</p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                                            <span className="rounded bg-[#0f4c5c]/10 px-2 py-0.5 font-medium text-[#0f4c5c] dark:bg-teal-400/10 dark:text-teal-300">
                                                {m.modulo}
                                            </span>
                                            <span className="ml-1.5 font-mono text-slate-500 dark:text-slate-400">
                                                {m.accion}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                                            {m.descripcion_resumen}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                                            {m.ip_address || '—'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {movimientos.links?.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 text-xs dark:border-slate-800">
                        <span className="text-slate-500 dark:text-slate-400">
                            Mostrando {movimientos.from ?? 0}–{movimientos.to ?? 0} de {movimientos.total} registros
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {movimientos.links.map((link, idx) =>
                                link.url ? (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        preserveState
                                        className={`rounded-md border px-2.5 py-1 transition ${
                                            link.active
                                                ? 'border-[#0f4c5c] bg-[#0f4c5c] text-white'
                                                : 'border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ) : (
                                    <span
                                        key={idx}
                                        className="rounded-md border border-slate-200 px-2.5 py-1 text-slate-400 dark:border-slate-800"
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ),
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
