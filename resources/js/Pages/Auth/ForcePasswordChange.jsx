import { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Eye, EyeOff, KeyRound, LogOut, ShieldAlert } from 'lucide-react';
import ThemeToggle from '@/Components/ThemeToggle';

export default function ForcePasswordChange() {
    const { auth } = usePage().props;
    const [showPasswords, setShowPasswords] = useState(false);

    const { data, setData, put, processing, errors } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        put('/password/change-required');
    };

    const user = auth?.user;

    return (
        <>
            <Head title="Actualizar contraseña" />
            <div className="flex min-h-screen flex-col bg-slate-50 p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f4c5c] text-xs font-bold text-white">
                            SPL
                        </div>
                        <span className="text-sm font-semibold">SPL</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            <span>Cerrar sesión</span>
                        </button>
                    </div>
                </div>

                <div className="mx-auto my-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                        <ShieldAlert className="h-5 w-5" />
                    </div>

                    <h1 className="mt-4 text-xl font-semibold tracking-tight">
                        Cambio de contraseña obligatorio
                    </h1>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Hola {user?.nombre}. Por seguridad, debes reemplazar tu contraseña temporal antes de
                        continuar usando SPL.
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="current_password" className="mb-1.5 block text-sm font-medium">
                                Contraseña temporal actual
                            </label>
                            <input
                                id="current_password"
                                type={showPasswords ? 'text' : 'password'}
                                value={data.current_password}
                                onChange={(e) => setData('current_password', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                            />
                            {errors.current_password && (
                                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                                    {errors.current_password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
                                Nueva contraseña
                            </label>
                            <input
                                id="password"
                                type={showPasswords ? 'text' : 'password'}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Mínimo 8 caracteres, letras y números"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password_confirmation" className="mb-1.5 block text-sm font-medium">
                                Confirmar nueva contraseña
                            </label>
                            <input
                                id="password_confirmation"
                                type={showPasswords ? 'text' : 'password'}
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                            />
                        </div>

                        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <input
                                type="checkbox"
                                checked={showPasswords}
                                onChange={(e) => setShowPasswords(e.target.checked)}
                                className="rounded border-slate-300 text-[#0f4c5c] focus:ring-[#0f4c5c]"
                            />
                            {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            <span>Mostrar contraseñas</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#0b3a47] disabled:opacity-60"
                        >
                            <KeyRound className="h-4 w-4" />
                            <span>{processing ? 'Guardando...' : 'Guardar'}</span>
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
