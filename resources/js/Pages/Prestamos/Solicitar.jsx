import { useMemo, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CalendarClock, Check, Laptop, Search, AlertCircle } from 'lucide-react';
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

function defaultReturnDate() {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
}

export default function PrestamosSolicitar({ unidades, categorias, ocupaciones }) {
    const [search, setSearch] = useState('');
    const [categoriaId, setCategoriaId] = useState('');
    const [confirmOpen, setConfirmOpen] = useState(false);

    const form = useForm({
        fecha_estimada_dev: defaultReturnDate(),
        unidades: [],
    });

    const filteredUnidades = useMemo(() => {
        const term = search.trim().toLowerCase();
        return unidades.filter((u) => {
            if (categoriaId && String(u.id_categ) !== String(categoriaId)) return false;
            if (!term) return true;
            return (
                u.codigo.toLowerCase().includes(term) ||
                u.num_serie.toLowerCase().includes(term) ||
                (u.equipo_nombre || '').toLowerCase().includes(term) ||
                (u.marca || '').toLowerCase().includes(term) ||
                (u.modelo || '').toLowerCase().includes(term)
            );
        });
    }, [unidades, search, categoriaId]);

    const toggleUnidad = (id) => {
        const exists = form.data.unidades.includes(id);
        form.setData(
            'unidades',
            exists
                ? form.data.unidades.filter((item) => item !== id)
                : [...form.data.unidades, id],
        );
    };

    const selectedUnits = useMemo(
        () => unidades.filter((u) => form.data.unidades.includes(u.id_equipo_det)),
        [unidades, form.data.unidades],
    );

    const hasLocalOverlap = (unitId) => {
        if (!form.data.fecha_estimada_dev) return null;
        const start = Date.now();
        const end = new Date(form.data.fecha_estimada_dev).getTime();
        if (Number.isNaN(end) || end <= start) return null;
        const list = ocupaciones?.[unitId] || [];
        return (
            list.find((o) => {
                const oStart = new Date(o.desde).getTime();
                const oEnd = new Date(o.hasta).getTime();
                return oStart < end && oEnd > start;
            }) || null
        );
    };

    const submitConfirmed = () => {
        setConfirmOpen(false);
        form.post('/prestamos');
    };

    const handleRequestConfirm = (e) => {
        e.preventDefault();
        form.clearErrors();
        if (form.data.unidades.length === 0) {
            form.setError('unidades', 'Selecciona al menos una unidad física disponible.');
            return;
        }
        if (!form.data.fecha_estimada_dev || new Date(form.data.fecha_estimada_dev) <= new Date()) {
            form.setError(
                'fecha_estimada_dev',
                'La fecha estimada de devolución debe ser posterior a la fecha y hora actual.',
            );
            return;
        }
        setConfirmOpen(true);
    };

    return (
        <AuthenticatedLayout title="Solicitar préstamo">
            <Head title="Solicitar préstamo" />

            <Link
                href="/prestamos/mis-solicitudes"
                className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>Volver a mis solicitudes</span>
            </Link>

            <form onSubmit={handleRequestConfirm} className="grid gap-6 lg:grid-cols-3">
                {/* Catalog selection */}
                <section className="lg:col-span-2">
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold tracking-tight">
                            Unidades físicas disponibles
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Selecciona una o varias unidades. El sistema valida disponibilidad y solapamiento de fechas al enviar.
                        </p>
                    </div>

                    <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar por código EQP-, serie, marca o equipo..."
                                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                            />
                        </div>
                        <select
                            value={categoriaId}
                            onChange={(e) => setCategoriaId(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                        >
                            <option value="">Todas las categorías</option>
                            {categorias.map((c) => (
                                <option key={c.id_categ} value={c.id_categ}>
                                    {c.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    {form.errors.unidades && (
                        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{form.errors.unidades}</span>
                        </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                        {filteredUnidades.length === 0 ? (
                            <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                                No hay unidades disponibles que coincidan con el filtro.
                            </div>
                        ) : (
                            filteredUnidades.map((u) => {
                                const selected = form.data.unidades.includes(u.id_equipo_det);
                                const overlap = hasLocalOverlap(u.id_equipo_det);

                                return (
                                    <button
                                        key={u.id_equipo_det}
                                        type="button"
                                        onClick={() => toggleUnidad(u.id_equipo_det)}
                                        className={`flex flex-col rounded-xl border p-4 text-left transition ${
                                            selected
                                                ? 'border-[#0f4c5c] bg-[#0f4c5c]/5 ring-1 ring-[#0f4c5c]/30 dark:border-teal-400 dark:bg-teal-500/10'
                                                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                                        }`}
                                    >
                                        <div className="flex w-full items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                                                    {u.foto_equipo ? (
                                                        <img
                                                            src={`/storage/${u.foto_equipo}`}
                                                            alt={u.equipo_nombre}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <Laptop className="h-5 w-5 text-slate-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-mono text-xs font-semibold text-[#0f4c5c] dark:text-teal-300">
                                                        {u.codigo}
                                                    </p>
                                                    <p className="text-sm font-medium leading-tight">
                                                        {u.equipo_nombre}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                        {u.marca} · {u.modelo}
                                                    </p>
                                                </div>
                                            </div>
                                            <div
                                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                                    selected
                                                        ? 'border-[#0f4c5c] bg-[#0f4c5c] text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950'
                                                        : 'border-slate-300 dark:border-slate-600'
                                                }`}
                                            >
                                                {selected && <Check className="h-3.5 w-3.5" />}
                                            </div>
                                        </div>

                                        <div className="mt-3 flex w-full items-center justify-between gap-2 text-xs">
                                            <span className="font-mono text-slate-500 dark:text-slate-400">
                                                S/N {u.num_serie}
                                            </span>
                                            <StatusBadge status={u.est_disponib} />
                                        </div>

                                        {overlap && (
                                            <p className="mt-2 w-full rounded bg-amber-50 px-2 py-1 text-[11px] text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                                                Solicitud previa ({overlap.estado}) hasta {formatFecha(overlap.hasta)}
                                            </p>
                                        )}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </section>

                {/* Request summary */}
                <aside className="lg:sticky lg:top-24 lg:self-start">
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-2">
                            <CalendarClock className="h-4 w-4 text-[#0f4c5c] dark:text-teal-300" />
                            <h3 className="text-sm font-semibold">Resumen de la solicitud</h3>
                        </div>

                        <div className="mt-4">
                            <label
                                htmlFor="fecha_estimada_dev"
                                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                            >
                                Fecha estimada de devolución
                            </label>
                            <input
                                id="fecha_estimada_dev"
                                type="datetime-local"
                                value={form.data.fecha_estimada_dev}
                                onChange={(e) => form.setData('fecha_estimada_dev', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                            />
                            {form.errors.fecha_estimada_dev && (
                                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                                    {form.errors.fecha_estimada_dev}
                                </p>
                            )}
                            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                La fecha y hora de solicitud se asigna automáticamente en el servidor.
                            </p>
                        </div>

                        <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Unidades seleccionadas ({selectedUnits.length})
                            </p>
                            {selectedUnits.length === 0 ? (
                                <p className="mt-2 text-xs text-slate-400">
                                    Aún no has seleccionado unidades.
                                </p>
                            ) : (
                                <ul className="mt-2 max-h-48 space-y-1.5 overflow-y-auto pr-1 text-xs">
                                    {selectedUnits.map((u) => (
                                        <li
                                            key={u.id_equipo_det}
                                            className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800/70"
                                        >
                                            <span className="truncate">
                                                <span className="font-mono font-semibold text-[#0f4c5c] dark:text-teal-300">
                                                    {u.codigo}
                                                </span>{' '}
                                                · {u.equipo_nombre}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => toggleUnidad(u.id_equipo_det)}
                                                className="ml-2 text-slate-400 hover:text-red-600"
                                            >
                                                ×
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="mt-5 w-full rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#0b3a47] disabled:opacity-60"
                        >
                            {form.processing ? 'Guardando...' : 'Confirmar'}
                        </button>
                    </div>
                </aside>
            </form>

            <ConfirmModal
                open={confirmOpen}
                title="¿Confirmar solicitud de préstamo?"
                message={`Se enviará una solicitud con ${selectedUnits.length} unidad(es) para devolución estimada el ${formatFecha(form.data.fecha_estimada_dev)}. Quedará en estado Pendiente hasta revisión del administrador.`}
                confirmLabel="Confirmar"
                variant="primary"
                processing={form.processing}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={submitConfirmed}
            />
        </AuthenticatedLayout>
    );
}
