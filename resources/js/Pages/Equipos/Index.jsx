import { useMemo, useState } from 'react';
import axios from 'axios';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Eye, Laptop, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';
import ImageUploadField from '@/Components/ImageUploadField';

export default function EquiposIndex({ equipos, categorias, marcas = [], modelos = [], filters }) {
    const { auth } = usePage().props;
    const can = (perm) => (auth?.user?.permisos || []).includes(perm);

    const [search, setSearch] = useState(filters?.search || '');
    const [categoriaFilter, setCategoriaFilter] = useState(filters?.id_categ || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);

    // Local lists so quick-create updates dropdowns without resetting the equipment form
    const [marcasList, setMarcasList] = useState(marcas);
    const [modelosList, setModelosList] = useState(modelos);
    const [selectedMarca, setSelectedMarca] = useState('');

    // Mini-modal: quick create Marca
    const [marcaModalOpen, setMarcaModalOpen] = useState(false);
    const [marcaDraft, setMarcaDraft] = useState({ nombre: '', pais_orig: '' });
    const [marcaError, setMarcaError] = useState('');
    const [marcaSaving, setMarcaSaving] = useState(false);

    // Mini-modal: quick create Modelo
    const [modeloModalOpen, setModeloModalOpen] = useState(false);
    const [modeloDraft, setModeloDraft] = useState({ nombre: '', especificac: '' });
    const [modeloError, setModeloError] = useState('');
    const [modeloSaving, setModeloSaving] = useState(false);

    const form = useForm({
        nombre: '',
        descripcion: '',
        id_categ: categorias[0]?.id_categ || '',
        id_modelo: '',
        stock_inicial: 1,
        stock_adicional: 0,
        actualizar_modelo_unidades: false,
        foto_equipo: null,
    });

    const modelosFiltrados = useMemo(() => {
        if (!selectedMarca) return [];
        return modelosList.filter((m) => String(m.id_marca) === String(selectedMarca));
    }, [modelosList, selectedMarca]);

    const applyFilters = (nextSearch = search, nextCat = categoriaFilter) => {
        router.get(
            '/equipos',
            { search: nextSearch || undefined, id_categ: nextCat || undefined },
            { preserveState: true, replace: true },
        );
    };

    const openCreate = () => {
        setEditing(null);
        setMarcasList(marcas);
        setModelosList(modelos);
        const firstMarca = marcas[0]?.id_marca ? String(marcas[0].id_marca) : '';
        setSelectedMarca(firstMarca);
        const firstModelo = modelos.find((m) => String(m.id_marca) === firstMarca);
        form.clearErrors();
        form.setData({
            nombre: '',
            descripcion: '',
            id_categ: categorias[0]?.id_categ || '',
            id_modelo: firstModelo?.id_modelo || '',
            stock_inicial: 1,
            stock_adicional: 0,
            actualizar_modelo_unidades: false,
            foto_equipo: null,
        });
        setOpen(true);
    };

    const openEdit = (eq) => {
        setEditing(eq);
        setMarcasList(marcas);
        setModelosList(modelos);
        const marcaId = eq.default_marca_id ? String(eq.default_marca_id) : '';
        setSelectedMarca(marcaId);
        form.clearErrors();
        form.setData({
            nombre: eq.nombre,
            descripcion: eq.descripcion || '',
            id_categ: eq.id_categ,
            id_modelo: eq.default_modelo_id || '',
            stock_inicial: 0,
            stock_adicional: 0,
            actualizar_modelo_unidades: false,
            foto_equipo: null,
        });
        setOpen(true);
    };

    const handleMarcaChange = (value) => {
        setSelectedMarca(value);
        const firstMatch = modelosList.find((m) => String(m.id_marca) === String(value));
        form.setData('id_modelo', firstMatch?.id_modelo || '');
        form.clearErrors('id_modelo');
    };

    const submitQuickMarca = async (e) => {
        e.preventDefault();
        setMarcaError('');
        if (!marcaDraft.nombre.trim()) {
            setMarcaError('Ingresa el nombre de la marca.');
            return;
        }
        setMarcaSaving(true);
        try {
            const { data } = await axios.post('/marcas', {
                nombre: marcaDraft.nombre.trim(),
                pais_orig: marcaDraft.pais_orig.trim() || null,
            });
            const created = data.marca;
            setMarcasList((prev) => [...prev, created].sort((a, b) => a.nombre.localeCompare(b.nombre)));
            setSelectedMarca(String(created.id_marca));
            form.setData('id_modelo', '');
            setMarcaDraft({ nombre: '', pais_orig: '' });
            setMarcaModalOpen(false);
        } catch (err) {
            const msg = err.response?.data?.errors?.nombre?.[0] || 'No se pudo crear la marca.';
            setMarcaError(msg);
        } finally {
            setMarcaSaving(false);
        }
    };

    const submitQuickModelo = async (e) => {
        e.preventDefault();
        setModeloError('');
        if (!selectedMarca) {
            setModeloError('Selecciona primero una marca.');
            return;
        }
        if (!modeloDraft.nombre.trim()) {
            setModeloError('Ingresa el nombre del modelo.');
            return;
        }
        setModeloSaving(true);
        try {
            const { data } = await axios.post('/modelos', {
                nombre: modeloDraft.nombre.trim(),
                especificac: modeloDraft.especificac.trim() || null,
                id_marca: Number(selectedMarca),
            });
            const created = data.modelo;
            setModelosList((prev) => [...prev, created].sort((a, b) => a.nombre.localeCompare(b.nombre)));
            form.setData('id_modelo', created.id_modelo);
            form.clearErrors('id_modelo');
            setModeloDraft({ nombre: '', especificac: '' });
            setModeloModalOpen(false);
        } catch (err) {
            const msg = err.response?.data?.errors?.nombre?.[0] || 'No se pudo crear el modelo.';
            setModeloError(msg);
        } finally {
            setModeloSaving(false);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        if (editing) {
            router.post(
                `/equipos/${editing.id_equipo}`,
                {
                    ...form.data,
                    actualizar_modelo_unidades: form.data.actualizar_modelo_unidades ? 1 : 0,
                    _method: 'put',
                },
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
                        Administra los tipos de equipos del laboratorio y sus unidades disponibles.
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
                        placeholder="Buscar por código o nombre..."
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
                                {eq.baja_count > 0 && (
                                    <span className="rounded bg-slate-200 px-2 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        {eq.baja_count} baja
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

            {/* Create / Edit Equipo Modal (3-zone responsive) */}
            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4">
                    <form
                        onSubmit={submit}
                        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:max-h-[90dvh] dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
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

                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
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

                            <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <div className="mb-1 flex items-center justify-between">
                                            <label className="text-xs font-medium">Marca</label>
                                            {can('marcas.crear') && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setMarcaError('');
                                                        setMarcaModalOpen(true);
                                                    }}
                                                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#0f4c5c] hover:underline dark:text-teal-300"
                                                >
                                                    <Plus className="h-3 w-3" /> Crear
                                                </button>
                                            )}
                                        </div>
                                        <select
                                            value={selectedMarca}
                                            onChange={(e) => handleMarcaChange(e.target.value)}
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                        >
                                            <option value="">Selecciona una marca</option>
                                            {marcasList.map((m) => (
                                                <option key={m.id_marca} value={m.id_marca}>
                                                    {m.nombre}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <div className="mb-1 flex items-center justify-between">
                                            <label className="text-xs font-medium">Modelo</label>
                                            {can('modelos.crear') && (
                                                <button
                                                    type="button"
                                                    disabled={!selectedMarca}
                                                    onClick={() => {
                                                        setModeloError('');
                                                        setModeloModalOpen(true);
                                                    }}
                                                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#0f4c5c] hover:underline disabled:opacity-40 dark:text-teal-300"
                                                >
                                                    <Plus className="h-3 w-3" /> Crear
                                                </button>
                                            )}
                                        </div>
                                        <select
                                            value={form.data.id_modelo}
                                            onChange={(e) => form.setData('id_modelo', e.target.value ? Number(e.target.value) : '')}
                                            disabled={!selectedMarca}
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950"
                                        >
                                            <option value="">
                                                {selectedMarca ? 'Selecciona un modelo' : 'Primero elige marca'}
                                            </option>
                                            {modelosFiltrados.map((m) => (
                                                <option key={m.id_modelo} value={m.id_modelo}>
                                                    {m.nombre}
                                                </option>
                                            ))}
                                        </select>
                                        {form.errors.id_modelo && (
                                            <p className="mt-1 text-xs text-red-600">{form.errors.id_modelo}</p>
                                        )}
                                    </div>
                                </div>

                                {!editing ? (
                                    <div>
                                        <label className="mb-1 block text-xs font-medium">
                                            Stock inicial (unidades)
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={200}
                                            value={form.data.stock_inicial}
                                            onChange={(e) =>
                                                form.setData(
                                                    'stock_inicial',
                                                    e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                                                )
                                            }
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                        />
                                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                            Se crearán automáticamente estas unidades en estado Disponible con su código correlativo.
                                        </p>
                                        {form.errors.stock_inicial && (
                                            <p className="mt-1 text-xs text-red-600">{form.errors.stock_inicial}</p>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {editing.unidades_count > 0 && (
                                            <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={form.data.actualizar_modelo_unidades}
                                                    onChange={(e) => form.setData('actualizar_modelo_unidades', e.target.checked)}
                                                    className="mt-0.5 rounded border-slate-300 text-[#0f4c5c]"
                                                />
                                                <span>
                                                    Aplicar la marca y modelo seleccionados a las {editing.unidades_count} unidad(es) existentes.
                                                </span>
                                            </label>
                                        )}
                                        <div>
                                            <label className="mb-1 block text-xs font-medium">
                                                Añadir nuevas unidades (opcional)
                                            </label>
                                            <input
                                                type="number"
                                                min={0}
                                                max={200}
                                                value={form.data.stock_adicional}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'stock_adicional',
                                                        e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                                                    )
                                                }
                                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                            />
                                            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                                Actualmente tiene {editing.unidades_count} unidad(es). Las nuevas se generan sin duplicar códigos.
                                            </p>
                                            {form.errors.stock_adicional && (
                                                <p className="mt-1 text-xs text-red-600">{form.errors.stock_adicional}</p>
                                            )}
                                        </div>
                                    </div>
                                )}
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
                                className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b3a47] disabled:opacity-60"
                            >
                                Guardar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Mini-modal: quick create Marca (3-zone responsive) */}
            {marcaModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4">
                    <form
                        onSubmit={submitQuickMarca}
                        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-sm flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl sm:max-h-[90dvh] dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                            <h4 className="text-sm font-semibold">Crear marca rápida</h4>
                            <button
                                type="button"
                                onClick={() => setMarcaModalOpen(false)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium">Nombre</label>
                                <input
                                    type="text"
                                    autoFocus
                                    value={marcaDraft.nombre}
                                    onChange={(e) => setMarcaDraft({ ...marcaDraft, nombre: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium">País de origen (opcional)</label>
                                <input
                                    type="text"
                                    value={marcaDraft.pais_orig}
                                    onChange={(e) => setMarcaDraft({ ...marcaDraft, pais_orig: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                />
                            </div>
                            {marcaError && <p className="text-xs text-red-600 dark:text-red-400">{marcaError}</p>}
                        </div>
                        <div className="flex shrink-0 justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setMarcaModalOpen(false)}
                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={marcaSaving}
                                className="rounded-lg bg-[#0f4c5c] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0b3a47] disabled:opacity-60"
                            >
                                {marcaSaving ? 'Guardando...' : 'Guardar'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Mini-modal: quick create Modelo (3-zone responsive) */}
            {modeloModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4">
                    <form
                        onSubmit={submitQuickModelo}
                        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-sm flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl sm:max-h-[90dvh] dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
                            <h4 className="text-sm font-semibold">Crear modelo rápido</h4>
                            <button
                                type="button"
                                onClick={() => setModeloModalOpen(false)}
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium">Nombre del modelo</label>
                                <input
                                    type="text"
                                    autoFocus
                                    value={modeloDraft.nombre}
                                    onChange={(e) => setModeloDraft({ ...modeloDraft, nombre: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium">Especificaciones (opcional)</label>
                                <textarea
                                    rows={2}
                                    value={modeloDraft.especificac}
                                    onChange={(e) => setModeloDraft({ ...modeloDraft, especificac: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                />
                            </div>
                            {modeloError && <p className="text-xs text-red-600 dark:text-red-400">{modeloError}</p>}
                        </div>
                        <div className="flex shrink-0 justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setModeloModalOpen(false)}
                                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={modeloSaving}
                                className="rounded-lg bg-[#0f4c5c] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0b3a47] disabled:opacity-60"
                            >
                                {modeloSaving ? 'Guardando...' : 'Guardar'}
                            </button>
                        </div>
                    </form>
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
