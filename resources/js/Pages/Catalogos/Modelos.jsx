import { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';

export default function ModelosIndex({ modelos, marcas }) {
    const { auth } = usePage().props;
    const can = (perm) => (auth?.user?.permisos || []).includes(perm);

    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);

    const form = useForm({
        nombre: '',
        especificac: '',
        id_marca: marcas[0]?.id_marca || '',
    });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({ nombre: '', especificac: '', id_marca: marcas[0]?.id_marca || '' });
        setOpen(true);
    };

    const openEdit = (modelo) => {
        setEditing(modelo);
        form.clearErrors();
        form.setData({
            nombre: modelo.nombre,
            especificac: modelo.especificac || '',
            id_marca: modelo.id_marca,
        });
        setOpen(true);
    };

    const submit = (e) => {
        e.preventDefault();
        if (editing) {
            form.put(`/modelos/${editing.id_modelo}`, { onSuccess: () => setOpen(false) });
        } else {
            form.post('/modelos', { onSuccess: () => setOpen(false) });
        }
    };

    return (
        <AuthenticatedLayout title="Modelos">
            <Head title="Modelos" />

            <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">Catálogo de modelos</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Especificaciones técnicas vinculadas a cada marca.
                    </p>
                </div>
                {can('modelos.crear') && (
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b3a47]"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Crear</span>
                    </button>
                )}
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                        <tr>
                            <th className="px-4 py-3">Modelo</th>
                            <th className="px-4 py-3">Marca</th>
                            <th className="px-4 py-3">Especificaciones</th>
                            <th className="px-4 py-3">Unidades</th>
                            <th className="px-4 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {modelos.map((m) => (
                            <tr key={m.id_modelo} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                <td className="px-4 py-3 font-medium">{m.nombre}</td>
                                <td className="px-4 py-3">{m.marca?.nombre || '—'}</td>
                                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                    {m.especificac || '—'}
                                </td>
                                <td className="px-4 py-3">{m.equipos_detallados_count}</td>
                                <td className="px-4 py-3">
                                    <div className="flex justify-end gap-1">
                                        {can('modelos.editar') && (
                                            <button
                                                type="button"
                                                onClick={() => openEdit(m)}
                                                title="Editar"
                                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                        )}
                                        {can('modelos.eliminar') && (
                                            <button
                                                type="button"
                                                onClick={() => setConfirmDelete(m)}
                                                title="Eliminar"
                                                className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold">
                                {editing ? 'Editar modelo' : 'Crear modelo'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <form onSubmit={submit} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium">Marca</label>
                                <select
                                    value={form.data.id_marca}
                                    onChange={(e) => form.setData('id_marca', Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                >
                                    {marcas.map((b) => (
                                        <option key={b.id_marca} value={b.id_marca}>
                                            {b.nombre}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.id_marca && <p className="mt-1 text-xs text-red-600">{form.errors.id_marca}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium">Nombre del modelo</label>
                                <input
                                    type="text"
                                    value={form.data.nombre}
                                    onChange={(e) => form.setData('nombre', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                />
                                {form.errors.nombre && <p className="mt-1 text-xs text-red-600">{form.errors.nombre}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium">Especificaciones</label>
                                <textarea
                                    rows={3}
                                    value={form.data.especificac}
                                    onChange={(e) => form.setData('especificac', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                />
                            </div>
                            <div className="flex justify-end gap-3">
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
                </div>
            )}

            <ConfirmModal
                open={Boolean(confirmDelete)}
                title="¿Eliminar modelo?"
                message={`¿Estás seguro de que deseas eliminar el modelo "${confirmDelete?.nombre}"?`}
                confirmLabel="Eliminar"
                onCancel={() => setConfirmDelete(null)}
                onConfirm={() => {
                    const target = confirmDelete;
                    setConfirmDelete(null);
                    router.delete(`/modelos/${target.id_modelo}`);
                }}
            />
        </AuthenticatedLayout>
    );
}
