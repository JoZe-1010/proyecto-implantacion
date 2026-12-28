import { useEffect, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Check,
    Copy,
    KeyRound,
    Pencil,
    Plus,
    Power,
    Search,
    Shield,
    Trash2,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';

const ROLE_LABELS = {
    administrador_almacen: 'Administrador de almacén',
    profesor: 'Profesor',
    estudiante: 'Estudiante',
};

const PERMISSION_LABELS = {
    'dashboard.ver': 'Ver panel principal',
    'perfil.gestionar': 'Gestionar mi perfil',
    'usuarios.ver': 'Ver usuarios',
    'usuarios.crear': 'Crear usuarios',
    'usuarios.editar': 'Editar usuarios',
    'usuarios.eliminar': 'Eliminar usuarios',
    'usuarios.permisos': 'Asignar permisos',
    'categorias.ver': 'Ver categorías',
    'categorias.crear': 'Crear categorías',
    'categorias.editar': 'Editar categorías',
    'categorias.eliminar': 'Eliminar categorías',
    'marcas.ver': 'Ver marcas',
    'marcas.crear': 'Crear marcas',
    'marcas.editar': 'Editar marcas',
    'marcas.eliminar': 'Eliminar marcas',
    'modelos.ver': 'Ver modelos',
    'modelos.crear': 'Crear modelos',
    'modelos.editar': 'Editar modelos',
    'modelos.eliminar': 'Eliminar modelos',
    'equipos.ver': 'Ver equipos y unidades',
    'equipos.crear': 'Crear equipos y unidades',
    'equipos.editar': 'Editar equipos y unidades',
    'equipos.eliminar': 'Eliminar equipos y unidades',
    'prestamos.solicitar': 'Solicitar préstamos',
    'prestamos.ver_propios': 'Ver mis solicitudes',
    'prestamos.ver_todos': 'Ver todos los préstamos',
    'prestamos.aprobar': 'Aprobar préstamos',
    'prestamos.rechazar': 'Rechazar préstamos',
    'prestamos.entregar': 'Entregar equipos',
    'auditorias.registrar': 'Auditar devoluciones',
    'mantenimiento.ver': 'Ver mantenimiento',
    'mantenimiento.resolver': 'Resolver mantenimiento',
    'bitacora.ver_global': 'Ver bitácora global',
    'respaldos.ver': 'Ver respaldos de datos',
    'respaldos.generar': 'Generar respaldos',
    'respaldos.descargar': 'Descargar respaldos',
};

export default function UsuariosIndex({ usuarios, roles, permisos, filters, tempCredential }) {
    const { auth } = usePage().props;
    const can = (perm) => (auth?.user?.permisos || []).includes(perm);

    const [search, setSearch] = useState(filters?.search || '');
    const [rolFilter, setRolFilter] = useState(filters?.rol || '');
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [permModalUser, setPermModalUser] = useState(null);
    const [selectedPerms, setSelectedPerms] = useState([]);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [confirmToggle, setConfirmToggle] = useState(null);
    const [credentialModal, setCredentialModal] = useState(tempCredential || null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (tempCredential) {
            setCredentialModal(tempCredential);
            setCopied(false);
        }
    }, [tempCredential]);

    const form = useForm({
        nombre: '',
        apellido: '',
        cedula: '',
        email: '',
        id_rol: roles[2]?.id_rol || roles[0]?.id_rol || '',
        permisos: [],
    });

    const applyFilters = (nextSearch = search, nextRol = rolFilter) => {
        router.get(
            '/usuarios',
            { search: nextSearch || undefined, rol: nextRol || undefined },
            { preserveState: true, replace: true },
        );
    };

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            nombre: '',
            apellido: '',
            cedula: '',
            email: '',
            id_rol: roles[2]?.id_rol || roles[0]?.id_rol || '',
            permisos: [],
        });
        setFormOpen(true);
    };

    const openEdit = (user) => {
        setEditing(user);
        form.clearErrors();
        form.setData({
            nombre: user.nombre,
            apellido: user.apellido,
            cedula: user.cedula,
            email: user.email,
            id_rol: user.id_rol,
            permisos: [],
        });
        setFormOpen(true);
    };

    const submitForm = (e) => {
        e.preventDefault();
        if (editing) {
            form.put(`/usuarios/${editing.id_usuario}`, {
                onSuccess: () => setFormOpen(false),
            });
        } else {
            form.post('/usuarios', {
                onSuccess: () => setFormOpen(false),
            });
        }
    };

    const openPermModal = (user) => {
        setPermModalUser(user);
        setSelectedPerms(user.permisos_efectivos || []);
    };

    const togglePerm = (perm) => {
        setSelectedPerms((prev) =>
            prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm],
        );
    };

    const savePerms = () => {
        if (!permModalUser) return;
        router.put(
            `/usuarios/${permModalUser.id_usuario}/permisos`,
            { permisos: selectedPerms },
            { onSuccess: () => setPermModalUser(null) },
        );
    };

    const copyPassword = async () => {
        if (!credentialModal?.password) return;
        await navigator.clipboard.writeText(credentialModal.password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const userRoleObj = permModalUser ? roles.find((r) => r.id_rol === permModalUser.id_rol) : null;
    const roleBasePerms = userRoleObj?.permisos || [];

    return (
        <AuthenticatedLayout title="Usuarios">
            <Head title="Usuarios" />

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">Gestión de usuarios</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Registra usuarios, asigna su rol y configura a qué módulos pueden acceder.
                    </p>
                </div>

                {can('usuarios.crear') && (
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0b3a47]"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Crear</span>
                    </button>
                )}
            </div>

            {/* Filters */}
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            applyFilters(e.target.value, rolFilter);
                        }}
                        placeholder="Buscar por código, nombre, cédula o correo..."
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                    />
                </div>
                <select
                    value={rolFilter}
                    onChange={(e) => {
                        setRolFilter(e.target.value);
                        applyFilters(search, e.target.value);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f4c5c] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                >
                    <option value="">Todos los roles</option>
                    {roles.map((r) => (
                        <option key={r.id_rol} value={r.nombre}>
                            {ROLE_LABELS[r.nombre] || r.nombre}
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
                                <th className="px-4 py-3">Código</th>
                                <th className="px-4 py-3">Usuario</th>
                                <th className="px-4 py-3">Cédula</th>
                                <th className="px-4 py-3">Rol</th>
                                <th className="px-4 py-3">Estado</th>
                                <th className="px-4 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {usuarios.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                                        No se encontraron usuarios con los criterios seleccionados.
                                    </td>
                                </tr>
                            ) : (
                                usuarios.map((u) => (
                                    <tr key={u.id_usuario} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0f4c5c] dark:text-teal-300">
                                            {u.codigo}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium">
                                                {u.nombre} {u.apellido}
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs">{u.cedula}</td>
                                        <td className="px-4 py-3 text-xs">
                                            {ROLE_LABELS[u.rol] || u.rol}
                                            {u.permisos_directos.length > 0 && (
                                                <span className="ml-1.5 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-medium text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                                                    +{u.permisos_directos.length} extra
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${
                                                    u.activo
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300'
                                                        : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                                }`}
                                            >
                                                {u.activo ? 'Activo' : 'Inactivo'}
                                            </span>
                                            {u.must_change_password && (
                                                <span className="ml-1.5 inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                                                    <KeyRound className="h-3 w-3" /> 1er ingreso
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                {can('usuarios.permisos') && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openPermModal(u)}
                                                        title="Permisos"
                                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0f4c5c] dark:hover:bg-slate-800 dark:hover:text-teal-300"
                                                    >
                                                        <Shield className="h-4 w-4" />
                                                    </button>
                                                )}
                                                {can('usuarios.editar') && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => openEdit(u)}
                                                            title="Editar"
                                                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setConfirmToggle(u)}
                                                            title={u.activo ? 'Desactivar' : 'Activar'}
                                                            className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-50 hover:text-amber-700 dark:hover:bg-amber-950/40 dark:hover:text-amber-300"
                                                        >
                                                            <Power className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                )}
                                                {can('usuarios.eliminar') && (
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

            {/* Create / Edit modal (3-zone responsive) */}
            {formOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4">
                    <form
                        onSubmit={submitForm}
                        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:max-h-[90dvh] dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                            <h3 className="text-base font-semibold">
                                {editing ? `Editar ${editing.codigo}` : 'Crear usuario'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setFormOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Nombre</label>
                                    <input
                                        type="text"
                                        value={form.data.nombre}
                                        onChange={(e) => form.setData('nombre', e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                    />
                                    {form.errors.nombre && (
                                        <p className="mt-1 text-xs text-red-600">{form.errors.nombre}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Apellido</label>
                                    <input
                                        type="text"
                                        value={form.data.apellido}
                                        onChange={(e) => form.setData('apellido', e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                    />
                                    {form.errors.apellido && (
                                        <p className="mt-1 text-xs text-red-600">{form.errors.apellido}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Cédula (solo dígitos)</label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={form.data.cedula}
                                        onChange={(e) =>
                                            form.setData('cedula', e.target.value.replace(/\D/g, ''))
                                        }
                                        placeholder="Ej. 28123456"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                    />
                                    {form.errors.cedula && (
                                        <p className="mt-1 text-xs text-red-600">{form.errors.cedula}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium">Rol</label>
                                    <select
                                        value={form.data.id_rol}
                                        onChange={(e) => form.setData('id_rol', Number(e.target.value))}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                    >
                                        {roles.map((r) => (
                                            <option key={r.id_rol} value={r.id_rol}>
                                                {ROLE_LABELS[r.nombre] || r.nombre}
                                            </option>
                                        ))}
                                    </select>
                                    {form.errors.id_rol && (
                                        <p className="mt-1 text-xs text-red-600">{form.errors.id_rol}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium">Correo electrónico</label>
                                <input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                />
                                {form.errors.email && (
                                    <p className="mt-1 text-xs text-red-600">{form.errors.email}</p>
                                )}
                            </div>

                            {!editing && (
                                <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs leading-relaxed text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300">
                                    Al guardar se creará una contraseña temporal que podrás compartir con el usuario. Por seguridad, deberá cambiarla al iniciar sesión por primera vez.
                                </p>
                            )}
                        </div>

                        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setFormOpen(false)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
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

            {/* Temporary password modal (shown once after creation) */}
            {credentialModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-xl border border-emerald-300 bg-white p-6 shadow-2xl dark:border-emerald-700 dark:bg-slate-900">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                <KeyRound className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold">Contraseña temporal generada</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Entrégala al usuario; deberá cambiarla en su primer ingreso.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/70">
                            <p>
                                <span className="text-slate-500">Código:</span>{' '}
                                <span className="font-mono font-semibold">{credentialModal.codigo}</span>
                            </p>
                            <p>
                                <span className="text-slate-500">Usuario:</span> {credentialModal.nombre}
                            </p>
                            <p>
                                <span className="text-slate-500">Cédula de ingreso:</span>{' '}
                                <span className="font-mono font-semibold">{credentialModal.cedula}</span>
                            </p>
                            <div className="flex items-center justify-between gap-2 pt-2">
                                <code className="rounded bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-[#0f4c5c] dark:bg-slate-950 dark:text-teal-300">
                                    {credentialModal.password}
                                </code>
                                <button
                                    type="button"
                                    onClick={copyPassword}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:hover:bg-slate-800"
                                >
                                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                    <span>{copied ? 'Copiado' : 'Copiar'}</span>
                                </button>
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setCredentialModal(null)}
                                className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b3a47]"
                            >
                                Confirmar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Permissions modal (3-zone responsive) */}
            {permModalUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4">
                    <div className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:max-h-[90dvh] dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                            <div>
                                <h3 className="text-base font-semibold">
                                    Permisos de {permModalUser.nombre} {permModalUser.apellido}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Rol asignado: {ROLE_LABELS[permModalUser.rol] || permModalUser.rol}. Los accesos incluidos en el rol están marcados automáticamente.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPermModalUser(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto overscroll-contain px-5 py-4 sm:grid-cols-2">
                            {permisos.map((perm) => {
                                const fromRole = roleBasePerms.includes(perm);
                                const checked = fromRole || selectedPerms.includes(perm);
                                return (
                                    <label
                                        key={perm}
                                        className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                                            checked
                                                ? 'border-[#0f4c5c]/40 bg-[#0f4c5c]/5 dark:border-teal-500/40 dark:bg-teal-500/10'
                                                : 'border-slate-200 dark:border-slate-800'
                                        }`}
                                    >
                                        <span className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                disabled={fromRole}
                                                onChange={() => togglePerm(perm)}
                                                className="rounded border-slate-300 text-[#0f4c5c]"
                                            />
                                            <span className="font-medium text-slate-700 dark:text-slate-200">
                                                {PERMISSION_LABELS[perm] || perm}
                                            </span>
                                        </span>
                                        {fromRole && (
                                            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                                Incluido
                                            </span>
                                        )}
                                    </label>
                                );
                            })}
                        </div>

                        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 px-5 py-3.5 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setPermModalUser(null)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={savePerms}
                                className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b3a47]"
                            >
                                Guardar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(confirmDelete)}
                title="¿Eliminar usuario?"
                message={`¿Estás seguro de que deseas eliminar al usuario ${confirmDelete?.codigo} (${confirmDelete?.nombre} ${confirmDelete?.apellido})?`}
                confirmLabel="Eliminar"
                onCancel={() => setConfirmDelete(null)}
                onConfirm={() => {
                    const target = confirmDelete;
                    setConfirmDelete(null);
                    router.delete(`/usuarios/${target.id_usuario}`);
                }}
            />

            <ConfirmModal
                open={Boolean(confirmToggle)}
                title={confirmToggle?.activo ? '¿Desactivar usuario?' : '¿Activar usuario?'}
                message={`¿Confirmas cambiar el estado de ${confirmToggle?.codigo} (${confirmToggle?.nombre} ${confirmToggle?.apellido}) a ${confirmToggle?.activo ? 'Inactivo' : 'Activo'}?`}
                confirmLabel="Confirmar"
                variant="warning"
                onCancel={() => setConfirmToggle(null)}
                onConfirm={() => {
                    const target = confirmToggle;
                    setConfirmToggle(null);
                    router.patch(`/usuarios/${target.id_usuario}/estado`);
                }}
            />
        </AuthenticatedLayout>
    );
}
