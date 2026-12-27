import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { AlertTriangle, Eye, EyeOff, Lock, ShieldCheck, UserRound } from 'lucide-react';
import ThemeToggle from '@/Components/ThemeToggle';

export default function Login({ reason }) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
        cedula: '',
        password: '',
        remember: false,
    });

    const handleCedulaChange = (e) => {
        const raw = e.target.value;
        const onlyDigits = raw.replace(/\D/g, '');
        setData('cedula', onlyDigits);
        if (raw !== onlyDigits) {
            setError('cedula', 'Solo se permiten dígitos numéricos (sin V-, E-, espacios ni puntos).');
        } else {
            clearErrors('cedula');
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <>
            <Head title="Iniciar sesión" />
            <div className="grid min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 lg:grid-cols-2">
                {/* Institutional brand panel */}
                <div className="relative hidden flex-col justify-between bg-[#0f4c5c] p-12 text-white lg:flex">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-sm font-bold backdrop-blur">
                            SPL
                        </div>
                        <div className="leading-tight">
                            <p className="text-base font-semibold tracking-tight">SPL</p>
                            <p className="text-xs text-teal-100/80">Sistema de Préstamo del Laboratorio</p>
                        </div>
                    </Link>

                    <div className="max-w-md">
                        <h1 className="text-3xl font-semibold leading-tight tracking-tight">
                            Control preciso de equipos, préstamos y devoluciones auditadas.
                        </h1>
                        <p className="mt-4 text-sm leading-relaxed text-teal-50/85">
                            Ingresa con tu número de cédula (solo dígitos) y la contraseña asignada por el
                            administrador de almacén. En tu primer acceso deberás actualizar tu contraseña.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-teal-100/80">
                        <ShieldCheck className="h-4 w-4" />
                        <span>Sesión protegida · Cierre automático tras 3 min de inactividad</span>
                    </div>
                </div>

                {/* Form panel */}
                <div className="flex flex-col justify-between p-6 sm:p-10">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-2.5 lg:invisible">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f4c5c] text-xs font-bold text-white">
                                SPL
                            </div>
                            <span className="text-sm font-semibold">SPL</span>
                        </Link>
                        <ThemeToggle />
                    </div>

                    <div className="mx-auto w-full max-w-sm">
                        <h2 className="text-2xl font-semibold tracking-tight">Iniciar sesión</h2>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                            Usa tu cédula numérica para acceder al panel institucional.
                        </p>

                        {reason === 'inactividad' && (
                            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300">
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                <span>Tu sesión se cerró automáticamente por 3 minutos de inactividad.</span>
                            </div>
                        )}

                        <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
                            <div>
                                <label
                                    htmlFor="cedula"
                                    className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                                >
                                    Cédula
                                </label>
                                <div className="relative">
                                    <UserRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        id="cedula"
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="username"
                                        autoFocus
                                        placeholder="Ej. 12345678"
                                        value={data.cedula}
                                        onChange={handleCedulaChange}
                                        className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-teal-500"
                                    />
                                </div>
                                {errors.cedula && (
                                    <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.cedula}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                                >
                                    Contraseña
                                </label>
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        placeholder="Ingresa tu contraseña"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-teal-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-lg bg-[#0f4c5c] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#0b3a47] disabled:opacity-60"
                            >
                                {processing ? 'Ingresando...' : 'Iniciar sesión'}
                            </button>
                        </form>
                    </div>

                    <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                        SPL · Acceso exclusivo para usuarios registrados por el administrador
                    </p>
                </div>
            </div>
        </>
    );
}
