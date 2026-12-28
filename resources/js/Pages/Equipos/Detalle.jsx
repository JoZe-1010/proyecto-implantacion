import { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Laptop, Pencil, Plus, Trash2, X } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import ImageUploadField from '@/Components/ImageUploadField';
import StatusBadge from '@/Components/StatusBadge';

const ESTADOS = ['Disponible', 'Reservado', 'En uso', 'En mantenimiento', 'De baja'];

export default function EquipoDetalle({ equipo, modelos }) {
    const { auth } = usePage().props;
    const can = (perm) => (auth?.user?.permisos || []).includes(perm);

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);

    const form = useForm({
        id_equipo: equipo.id_equipo,
        id_modelo: modelos[0]?.id_modelo || '',
        num_serie: '',
        est_disponib: 'Disponible',
        foto_equipo: null,
    });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            id_equipo: equipo.id_equipo,
            id_modelo: modelos[0]?.id_modelo || '',
            num_serie: '',
            est_disponib: 'Disponible',
            foto_equipo: null,
        });
        setOpen(true);
    };

    const openEdit = (u) => {
        setEditing(u);
        form.clearErrors();
        form.setData({
            id_equipo: equipo.id_equipo,
            id_modelo: u.id_modelo,
            num_serie: u.num_serie,
            est_disponib: u.est_disponib,
            foto_equipo: null,
        });
        setOpen(true);
    };

    const submit = (e) => {
        e.preventDefault();
        if (editing) {
            router.post(
                `/equipos-detallados/${editing.id_equipo_det}`,
                { ...form.data, _method: 'put' },
                {
                    forceFormData: true,
                    onSuccess: () => setOpen(false),
                    onError: (errors) => form.setError(errors),
                },
            );
        } else {
            form.post('/equipos-detallados', {
                forceFormData: true,
                onSuccess: () => setOpen(false),
            });
        }
    };

    return (
        <AuthenticatedLayout title={`${equipo.codigo} · ${equipo.nombre}`}>
            <Head title={`${equipo.codigo} · ${equipo.nombre}`} />

            <Link
                href="/equipos"
                className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>Volver al inventario</span>
            </Link>

            <div className="mb-6 flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
                <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 sm:w-40 dark:bg-slate-800">
                    {equipo.foto_equipo ? (
                        <img
                            src={`/storage/${equipo.foto_equipo}`}
                            alt={equipo.nombre}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <Laptop className="h-10 w-10 text-slate-400" />
                    )}
                </div>
                <div className="flex-1">
                    <span className="rounded bg-[#0f4c5c]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#0f4c5c] dark:bg-teal-400/10 dark:text-teal-300">
                        {equipo.codigo}
                    </span>
                    <h2 className="mt-2 text-xl font-semibold tracking-tight">{equipo.nombre}</h2>
                    <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        Categoría: {equipo.categoria?.nombre}
                    </p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {equipo.descripcion || 'Sin descripción registrada.'}
                    </p>
                </div>
                {can('equipos.crear') && (
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b3a47]"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Crear</span>
                    </button>
                )}
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                            <tr>
                                <th className="px-4 py-3">Código</th>
                                <th className="px-4 py-3">Serie</th>
                                <th className="px-4 py-3">Marca / Modelo</th>
                                <th className="px-4 py-3">Estado</th>
                                <th className="px-4 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {equipo.unidades.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                                        Aún no hay unidades físicas registradas para este equipo.
                                    </td>
                                </tr>
                            ) : (
                                equipo.unidades.map((u) => (
                                    <tr key={u.id_equipo_det} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0f4c5c] dark:text-teal-300">
                                            {u.codigo}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs">{u.num_serie}</td>
                                        <td className="px-4 py-3 text-xs">
                                            {u.modelo?.marca?.nombre} · {u.modelo?.nombre}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={u.est_disponib} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                {can('equipos.editar') && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(u)}
                                                        title="Editar"
                                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                )}
                                                {can('equipos.eliminar') && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setConfirmDelete(u)}
                                                        title="Eliminar"
                                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4">
                    <form
                        onSubmit={submit}
                        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:max-h-[90dvh] dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                            <h3 className="text-base font-semibold">
                                {editing ? `Editar ${editing.codigo}` : `Crear unidad para ${equipo.codigo}`}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium">Modelo</label>
                                <select
                                    value={form.data.id_modelo}
                                    onChange={(e) => form.setData('id_modelo', Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                >
                                    {modelos.map((m) => (
                                        <option key={m.id_modelo} value={m.id_modelo}>
                                            {m.marca?.nombre} — {m.nombre}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.id_modelo && <p className="mt-1 text-xs text-red-600">{form.errors.id_modelo}</p>}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Número de serie</label>
                                    <input
                                        type="text"
                                        value={form.data.num_serie}
                                        onChange={(e) => form.setData('num_serie', e.target.value)}
                                        placeholder="Ej. LEN-E14-2026-0099"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                    />
                                    {form.errors.num_serie && <p className="mt-1 text-xs text-red-600">{form.errors.num_serie}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Estado</label>
                                    <select
                                        value={form.data.est_disponib}
                                        onChange={(e) => form.setData('est_disponib', e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                    >
                                        {ESTADOS.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <ImageUploadField
                                label="Fotografía de la unidad (opcional)"
                                existingPath={editing?.foto_equipo}
                                onChange={(file) => form.setData('foto_equipo', file)}
                                error={form.errors.foto_equipo}
                            />
                        </div>

                        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b3a47]"
                            >
                                Guardar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <ConfirmModal
                open={Boolean(confirmDelete)}
                title="¿Eliminar unidad física?"
                message={`¿Estás seguro de que deseas eliminar la unidad ${confirmDelete?.codigo} (S/N ${confirmDelete?.num_serie})?`}
                confirmLabel="Eliminar"
                onCancel={() => setConfirmDelete(null)}
                onConfirm={() => {
                    const target = confirmDelete;
                    setConfirmDelete(null);
                    router.delete(`/equipos-detallados/${target.id_equipo_det}`);
                }}
            />
        </AuthenticatedLayout>
    );
}
