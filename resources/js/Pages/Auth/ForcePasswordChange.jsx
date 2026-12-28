import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Check, KeyRound, LogOut, ShieldAlert } from 'lucide-react';
import ThemeToggle from '@/Components/ThemeToggle';
import PasswordInput from '@/Components/PasswordInput';

export default function ForcePasswordChange() {
    const { auth } = usePage().props;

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
    const pwd = data.password || '';
    const checks = [
        { label: 'Al menos 8 caracteres', ok: pwd.length >= 8 },
        { label: 'Al menos una letra', ok: /[a-zA-Z]/.test(pwd) },
        { label: 'Al menos un número', ok: /\d/.test(pwd) },
    ];

    return (
        <>
            <Head title="Crear nueva contraseña" />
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
                        Crea tu contraseña personal
                    </h1>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Hola, {user?.nombre}. Antes de comenzar, reemplaza la contraseña temporal que te
                        entregó el laboratorio por una nueva.
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="current_password" className="mb-1.5 block text-sm font-medium">
                                Contraseña temporal actual
                            </label>
                            <PasswordInput
                                id="current_password"
                                autoComplete="current-password"
                                value={data.current_password}
                                onChange={(e) => setData('current_password', e.target.value)}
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
                            <PasswordInput
                                id="password"
                                autoComplete="new-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Escribe tu nueva contraseña"
                            />
                            <ul className="mt-2 space-y-1 rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                                <li className="mb-1 font-medium text-slate-600 dark:text-slate-300">
                                    Requisitos de seguridad:
                                </li>
                                {checks.map((item) => (
                                    <li
                                        key={item.label}
                                        className={`flex items-center gap-1.5 ${
                                            item.ok
                                                ? 'text-emerald-700 dark:text-emerald-400'
                                                : 'text-slate-500 dark:text-slate-400'
                                        }`}
                                    >
                                        <Check className={`h-3.5 w-3.5 ${item.ok ? 'opacity-100' : 'opacity-30'}`} />
                                        <span>{item.label}</span>
                                    </li>
                                ))}
                            </ul>
                            {errors.password && (
                                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password_confirmation" className="mb-1.5 block text-sm font-medium">
                                Confirmar nueva contraseña
                            </label>
                            <PasswordInput
                                id="password_confirmation"
                                autoComplete="new-password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                placeholder="Repite tu nueva contraseña"
                            />
                        </div>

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
