import { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Check, KeyRound, ScrollText, UserCircle } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ImageUploadField from '@/Components/ImageUploadField';
import PasswordInput from '@/Components/PasswordInput';

const ROLE_LABELS = {
    administrador_almacen: 'Administrador de almacén',
    profesor: 'Profesor',
    estudiante: 'Estudiante',
};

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

export default function PerfilIndex({ movimientos }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [fotoFile, setFotoFile] = useState(null);
    const [fotoErrors, setFotoErrors] = useState({});
    const [fotoProcessing, setFotoProcessing] = useState(false);

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const pwd = passwordForm.data.password || '';
    const pwdChecks = [
        { label: 'Al menos 8 caracteres', ok: pwd.length >= 8 },
        { label: 'Al menos una letra', ok: /[a-zA-Z]/.test(pwd) },
        { label: 'Al menos un número', ok: /\d/.test(pwd) },
    ];

    const submitFoto = (e) => {
        e.preventDefault();
        if (!fotoFile) {
            setFotoErrors({ foto_perfil: 'Selecciona una imagen desde tu equipo.' });
            return;
        }
        setFotoProcessing(true);
        setFotoErrors({});
        router.post(
            '/perfil/foto',
            { foto_perfil: fotoFile, _method: 'put' },
            {
                forceFormData: true,
                onSuccess: () => setFotoFile(null),
                onError: (errors) => setFotoErrors(errors),
                onFinish: () => setFotoProcessing(false),
            },
        );
    };

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.put('/perfil/password', {
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <AuthenticatedLayout title="Mi perfil">
            <Head title="Mi perfil" />

            <div className="grid gap-6 lg:grid-cols-3">
                {/* User card + photo upload */}
                <section className="space-y-6">
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-4">
                            {user?.foto_perfil ? (
                                <img
                                    src={`/storage/${user.foto_perfil}`}
                                    alt={`${user.nombre} ${user.apellido}`}
                                    className="h-16 w-16 rounded-full border border-slate-200 object-cover dark:border-slate-700"
                                />
                            ) : (
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0f4c5c]/10 text-[#0f4c5c] dark:bg-teal-400/10 dark:text-teal-300">
                                    <UserCircle className="h-9 w-9" />
                                </div>
                            )}
                            <div>
                                <p className="font-mono text-xs font-semibold text-[#0f4c5c] dark:text-teal-300">
                                    {user?.codigo}
                                </p>
                                <h2 className="text-lg font-semibold leading-tight">
                                    {user?.nombre} {user?.apellido}
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {ROLE_LABELS[user?.rol] || user?.rol}
                                </p>
                            </div>
                        </div>

                        <dl className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                            <div className="flex justify-between gap-3">
                                <dt className="text-slate-500 dark:text-slate-400">Cédula</dt>
                                <dd className="font-mono font-medium">{user?.cedula}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-slate-500 dark:text-slate-400">Correo</dt>
                                <dd className="truncate font-medium">{user?.email}</dd>
                            </div>
                        </dl>

                        <form onSubmit={submitFoto} className="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                            <ImageUploadField
                                label="Foto de perfil"
                                existingPath={user?.foto_perfil}
                                onChange={(file) => setFotoFile(file)}
                                error={fotoErrors.foto_perfil}
                            />
                            <button
                                type="submit"
                                disabled={fotoProcessing}
                                className="w-full rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0b3a47] disabled:opacity-60"
                            >
                                {fotoProcessing ? 'Guardando...' : 'Guardar'}
                            </button>
                        </form>
                    </div>

                    {/* Change password */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-2">
                            <KeyRound className="h-4 w-4 text-[#0f4c5c] dark:text-teal-300" />
                            <h3 className="text-sm font-semibold">Cambiar contraseña</h3>
                        </div>

                        <form onSubmit={submitPassword} className="mt-4 space-y-3">
                            <div>
                                <label className="mb-1 block text-xs font-medium">Contraseña actual</label>
                                <PasswordInput
                                    id="perfil_current_password"
                                    autoComplete="current-password"
                                    value={passwordForm.data.current_password}
                                    onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                />
                                {passwordForm.errors.current_password && (
                                    <p className="mt-1 text-xs text-red-600">{passwordForm.errors.current_password}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium">Nueva contraseña</label>
                                <PasswordInput
                                    id="perfil_new_password"
                                    autoComplete="new-password"
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                />
                                <ul className="mt-2 space-y-1 rounded-lg bg-slate-50 p-2.5 text-[11px] dark:bg-slate-800/60">
                                    {pwdChecks.map((item) => (
                                        <li
                                            key={item.label}
                                            className={`flex items-center gap-1.5 ${
                                                item.ok
                                                    ? 'text-emerald-700 dark:text-emerald-400'
                                                    : 'text-slate-500 dark:text-slate-400'
                                            }`}
                                        >
                                            <Check className={`h-3 w-3 ${item.ok ? 'opacity-100' : 'opacity-30'}`} />
                                            <span>{item.label}</span>
                                        </li>
                                    ))}
                                </ul>
                                {passwordForm.errors.password && (
                                    <p className="mt-1 text-xs text-red-600">{passwordForm.errors.password}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-medium">Confirmar nueva contraseña</label>
                                <PasswordInput
                                    id="perfil_confirm_password"
                                    autoComplete="new-password"
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={passwordForm.processing}
                                className="w-full rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0b3a47] disabled:opacity-60"
                            >
                                Guardar
                            </button>
                        </form>
                    </div>
                </section>

                {/* Own movements history */}
                <section className="lg:col-span-2">
                    <div className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                            <ScrollText className="h-4 w-4 text-[#0f4c5c] dark:text-teal-300" />
                            <div>
                                <h3 className="text-sm font-semibold">Mi actividad reciente</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Últimas 25 acciones realizadas con tu cuenta.
                                </p>
                            </div>
                        </div>

                        <div className="divide-y divide-slate-200 dark:divide-slate-800">
                            {movimientos.length === 0 ? (
                                <p className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                                    Aún no hay actividad registrada en tu cuenta.
                                </p>
                            ) : (
                                movimientos.map((m) => (
                                    <div key={m.id_bitacora} className="px-6 py-3.5 text-sm">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded bg-[#0f4c5c]/10 px-2 py-0.5 text-xs font-medium text-[#0f4c5c] dark:bg-teal-400/10 dark:text-teal-300">
                                                    {m.modulo}
                                                </span>
                                                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                                                    {m.accion}
                                                </span>
                                            </div>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                {formatFecha(m.created_at)}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                            {m.descripcion_resumen}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </AuthenticatedLayout>
    );
}
