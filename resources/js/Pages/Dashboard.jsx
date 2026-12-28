import { Head, usePage } from '@inertiajs/react';
import { ArrowLeftRight, CheckCircle2, Laptop, Users } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Dashboard({ stats }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const cards = [
        {
            label: 'Tipos de equipos',
            value: stats.equipos,
            icon: Laptop,
            sub: `${stats.unidades_total} unidades registradas`,
        },
        {
            label: 'Unidades disponibles',
            value: stats.unidades_disponibles,
            icon: CheckCircle2,
            sub: 'Listas para préstamo',
        },
        {
            label: 'Préstamos activos',
            value: stats.prestamos_activos,
            icon: ArrowLeftRight,
            sub: 'Pendientes, aprobados o en curso',
        },
    ];

    if (stats.usuarios_activos !== null) {
        cards.push({
            label: 'Usuarios activos',
            value: stats.usuarios_activos,
            icon: Users,
            sub: 'Con acceso habilitado',
        });
    }

    return (
        <AuthenticatedLayout title="Panel principal">
            <Head title="Panel principal" />

            <div className="mb-8">
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                    Bienvenido, {user?.nombre} {user?.apellido}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Código {user?.codigo} · Cédula {user?.cedula} · Resumen general del laboratorio.
                </p>
            </div>

            <section className={`grid gap-4 sm:grid-cols-2 ${cards.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
                {cards.map(({ label, value, icon: Icon, sub }) => (
                    <article
                        key={label}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f4c5c]/10 text-[#0f4c5c] dark:bg-teal-400/10 dark:text-teal-300">
                                <Icon className="h-4 w-4" />
                            </div>
                        </div>
                        <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>
                    </article>
                ))}
            </section>
        </AuthenticatedLayout>
    );
}
