import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Database, Layers, ShieldCheck } from 'lucide-react';
import ThemeToggle from '@/Components/ThemeToggle';

export default function Welcome({ appName, fase, laravelVersion, phpVersion }) {
    const { auth } = usePage().props;

    const pilares = [
        {
            icon: Database,
            title: 'Base de datos bd_spl',
            description:
                'Esquema normalizado en utf8mb4_unicode_ci con 12 tablas de dominio, Spatie Permission y auditoría individual por unidad física.',
        },
        {
            icon: ShieldCheck,
            title: 'Control de acceso granular',
            description:
                'Autenticación por cédula numérica, primer ingreso obligatorio, permisos dinámicos y cierre automático por inactividad de 3 minutos.',
        },
        {
            icon: Layers,
            title: 'Trazabilidad completa',
            description:
                'Validación de solapamientos en reservas, entregas controladas, bitácora de movimientos y respaldos SQL en almacenamiento privado.',
        },
    ];

    return (
        <>
            <Head title="Inicio" />
            <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/70">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f4c5c] text-sm font-bold tracking-tight text-white">
                                SPL
                            </div>
                            <div className="leading-tight">
                                <p className="text-sm font-semibold tracking-tight">{appName}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Sistema de Préstamo del Laboratorio
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <ThemeToggle />
                            <Link
                                href={auth?.user ? '/dashboard' : '/login'}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0b3a47]"
                            >
                                <span>{auth?.user ? 'Ir al panel' : 'Iniciar sesión'}</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#0f4c5c]/20 bg-[#0f4c5c]/10 px-3 py-1 text-xs font-medium text-[#0f4c5c] dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300">
                            {fase}
                        </span>
                        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                            Gestión institucional de equipos, préstamos y auditorías de laboratorio.
                        </h1>
                        <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                            Plataforma monolítica construida con Laravel {laravelVersion}, Inertia.js, React 19 y
                            Tailwind CSS v4. Base de datos normalizada{' '}
                            <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-sm font-medium dark:bg-slate-800">
                                bd_spl
                            </code>{' '}
                            lista y verificada.
                        </p>
                        <div className="mt-8">
                            <Link
                                href={auth?.user ? '/dashboard' : '/login'}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c5c] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0b3a47]"
                            >
                                <span>{auth?.user ? 'Abrir panel principal' : 'Acceder con cédula'}</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>

                    <section className="mt-14 grid gap-6 md:grid-cols-3">
                        {pilares.map(({ icon: Icon, title, description }) => (
                            <article
                                key={title}
                                className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-[#0f4c5c]/40 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-teal-500/40"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f4c5c]/10 text-[#0f4c5c] dark:bg-teal-400/10 dark:text-teal-300">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h2 className="mt-4 text-base font-semibold tracking-tight">{title}</h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                    {description}
                                </p>
                            </article>
                        ))}
                    </section>
                </main>

                <footer className="border-t border-slate-200/80 py-6 dark:border-slate-800/80">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 text-xs text-slate-500 dark:text-slate-400">
                        <span>SPL · Metodología ODD</span>
                        <span>
                            PHP {phpVersion} · Laravel {laravelVersion} · React 19.1.0 · Tailwind CSS 4.1.8
                        </span>
                    </div>
                </footer>
            </div>
        </>
    );
}
