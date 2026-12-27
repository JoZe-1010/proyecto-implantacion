import { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Eye, Laptop, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import ImageUploadField from '@/Components/ImageUploadField';

export default function EquiposIndex({ equipos, categorias, filters }) {
    const { auth } = usePage().props;
    const can = (perm) => (auth?.user?.permisos || []).includes(perm);

    const [search, setSearch] = useState(filters?.search || '');
    const [categoriaFilter, setCategoriaFilter] = useState(filters?.id_categ || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);

    const form = useForm({
        nombre: '',
        descripcion: '',
        id_categ: categorias[0]?.id_categ || '',
        foto_equipo: null,
    });

    const applyFilters = (nextSearch = search, nextCat = categoriaFilter) => {
        router.get(
            '/equipos',
            { search: nextSearch || undefined, id_categ: nextCat || undefined },
            { preserveState: true, replace: true },
        );
    };

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            nombre: '',
            descripcion: '',
            id_categ: categorias[0]?.id_categ || '',
            foto_equipo: null,
        });
        setOpen(true);
    };

    const openEdit = (eq) => {
        setEditing(eq);
        form.clearErrors();
        form.setData({
            nombre: eq.nombre,
            descripcion: eq.descripcion || '',
            id_categ: eq.id_categ,
            foto_equipo: null,
        });
        setOpen(true);
    };

    const submit = (e) => {
        e.preventDefault();
        if (editing) {
            router.post(
                `/equipos/${editing.id_equipo}`,
                { ...form.data, _method: 'put' },
                {
                    forceFormData: true,
                    onSuccess: () => setOpen(false),
                    onError: (errors) => form.setError(errors),
                },
            );
        } else {
            form.post('/equipos', {
                forceFormData: true,
                onSuccess: () => setOpen(false),
            });
        }
    };

    return (
        <AuthenticatedLayout title="Equipos y unidades">
            <Head title="Equipos y unidades" />

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">Inventario de equipos</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Cada ficha general recibe código automático <code className="font-mono text-xs">EQP-</code> y agrupa sus unidades físicas individuales.
                    </p>
                </div>
                {can('equipos.crear') && (
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b3a47]"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Crear</span>
                    </button>
                )}
            </div>

            <div className="mb-6 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            applyFilters(e.target.value, categoriaFilter);
                        }}
                        placeholder="Buscar por código EQP- o nombre..."
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                    />
                </div>
                <select
                    value={categoriaFilter}
                    onChange={(e) => {
                        setCategoriaFilter(e.target.value);
                        applyFilters(search, e.target.value);
                    }}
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

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {equipos.map((eq) => (
                    <article
                        key={eq.id_equipo}
                        className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:border-[#0f4c5c]/40 dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="relative flex h-40 items-center justify-center bg-slate-100 dark:bg-slate-800">
                            {eq.foto_equipo ? (
                                <img
                                    src={`/storage/${eq.foto_equipo}`}
                                    alt={eq.nombre}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <Laptop className="h-10 w-10 text-slate-400" />
                            )}
                            <span className="absolute top-3 left-3 rounded-md bg-slate-900/80 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                                {eq.codigo}
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col p-4">
                            <p className="text-xs font-medium text-[#0f4c5c] dark:text-teal-300">
                                {eq.categoria?.nombre}
                            </p>
                            <h3 className="mt-1 text-base font-semibold tracking-tight">{eq.nombre}</h3>
                            <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                                {eq.descripcion || 'Sin descripción registrada.'}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
                                <span className="rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                    {eq.disponibles_count} disp.
                                </span>
                                <span className="rounded bg-amber-50 px-2 py-0.5 font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                                    {eq.reservados_count} res.
                                </span>
                                <span className="rounded bg-sky-50 px-2 py-0.5 font-medium text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                                    {eq.en_uso_count} uso
                                </span>
                                {eq.mantenimiento_count > 0 && (
                                    <span className="rounded bg-rose-50 px-2 py-0.5 font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                                        {eq.mantenimiento_count} mant.
                                    </span>
                                )}
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                                <Link
                                    href={`/equipos/${eq.id_equipo}`}
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0f4c5c] hover:underline dark:text-teal-300"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>Ver unidades ({eq.unidades_count})</span>
                                </Link>
                                <div className="flex items-center gap-1">
                                    {can('equipos.editar') && (
                                        <button
                                            type="button"
                                            onClick={() => openEdit(eq)}
                                            title="Editar"
                                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </button>
                                    )}
                                    {can('equipos.eliminar') && (
                                        <button
                                            type="button"
                                            onClick={() => setConfirmDelete(eq)}
                                            title="Eliminar"
                                            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </article>
                ))}
            </div>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold">
                                {editing ? `Editar ${editing.codigo}` : 'Crear equipo'}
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
                                <label className="mb-1 block text-xs font-medium">Nombre del equipo</label>
                                <input
                                    type="text"
                                    value={form.data.nombre}
                                    onChange={(e) => form.setData('nombre', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                />
                                {form.errors.nombre && <p className="mt-1 text-xs text-red-600">{form.errors.nombre}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium">Categoría</label>
                                <select
                                    value={form.data.id_categ}
                                    onChange={(e) => form.setData('id_categ', Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                >
                                    {categorias.map((c) => (
                                        <option key={c.id_categ} value={c.id_categ}>
                                            {c.nombre}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.id_categ && <p className="mt-1 text-xs text-red-600">{form.errors.id_categ}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium">Descripción</label>
                                <textarea
                                    rows={3}
                                    value={form.data.descripcion}
                                    onChange={(e) => form.setData('descripcion', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                />
                            </div>
                            <ImageUploadField
                                label="Fotografía del equipo"
                                existingPath={editing?.foto_equipo}
                                onChange={(file) => form.setData('foto_equipo', file)}
                                error={form.errors.foto_equipo}
                            />
                            <div className="flex justify-end gap-3 pt-2">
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
                title="¿Eliminar equipo?"
                message={`¿Estás seguro de que deseas eliminar el equipo ${confirmDelete?.codigo} (${confirmDelete?.nombre})?`}
                confirmLabel="Eliminar"
                onCancel={() => setConfirmDelete(null)}
                onConfirm={() => {
                    const target = confirmDelete;
                    setConfirmDelete(null);
                    router.delete(`/equipos/${target.id_equipo}`);
                }}
            />
        </AuthenticatedLayout>
    );
}
