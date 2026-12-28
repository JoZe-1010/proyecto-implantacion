import { useEffect, useMemo, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    Bookmark,
    CheckCircle2,
    ClipboardList,
    Clock,
    Cpu,
    DatabaseBackup,
    Laptop,
    LayoutDashboard,
    LogOut,
    Menu,
    ScrollText,
    Tags,
    UserCircle,
    Users,
    Wrench,
    X,
    AlertCircle,
} from 'lucide-react';
import ThemeToggle from '@/Components/ThemeToggle';
import ConfirmModal from '@/Components/ConfirmModal';
import useInactivityLogout from '@/Hooks/useInactivityLogout';

const ICON_MAP = {
    LayoutDashboard,
    UserCircle,
    Users,
    Tags,
    Bookmark,
    Cpu,
    Laptop,
    ClipboardList,
    ArrowLeftRight,
    ScrollText,
    DatabaseBackup,
    Wrench,
};

const ROLE_LABELS = {
    administrador_almacen: 'Administrador de almacén',
    profesor: 'Profesor',
    estudiante: 'Estudiante',
};

export default function AuthenticatedLayout({ title, children }) {
    const { auth, flash, inactivity, appName } = usePage().props;
    const currentUrl = usePage().url;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [confirmLogout, setConfirmLogout] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', message: flash.success, id: Date.now() });
        } else if (flash?.error) {
            setToast({ type: 'error', message: flash.error, id: Date.now() });
        }
    }, [flash?.success, flash?.error]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 5000);
        return () => clearTimeout(timer);
    }, [toast]);

    const { showWarning, secondsLeft, stayConnected, logoutNow } = useInactivityLogout({
        timeoutSeconds: inactivity?.timeoutSeconds ?? 180,
        warningSeconds: inactivity?.warningSeconds ?? 30,
        enabled: Boolean(auth?.user),
    });

    const groupedMenu = useMemo(() => {
        const groups = {};
        (auth?.menu || []).forEach((item) => {
            if (!groups[item.group]) groups[item.group] = [];
            groups[item.group].push(item);
        });
        return Object.entries(groups);
    }, [auth?.menu]);

    const handleManualLogout = () => {
        setConfirmLogout(false);
        router.post('/logout');
    };

    const user = auth?.user;
    const initials = user ? `${user.nombre?.[0] ?? ''}${user.apellido?.[0] ?? ''}`.toUpperCase() : 'SP';

    const renderNav = () => (
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
            {groupedMenu.map(([group, items]) => (
                <div key={group}>
                    <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                        {group}
                    </p>
                    <div className="space-y-1">
                        {items.map((item) => {
                            const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                            const isActive = currentUrl.startsWith(item.href);

                            if (!item.available) {
                                return (
                                    <div
                                        key={item.key}
                                        title={`Disponible en ${item.phase}`}
                                        className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 dark:text-slate-500"
                                    >
                                        <span className="flex items-center gap-2.5 truncate">
                                            <Icon className="h-4 w-4 shrink-0" />
                                            <span className="truncate">{item.label}</span>
                                        </span>
                                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                            {item.phase}
                                        </span>
                                    </div>
                                );
                            }

                            return (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                        isActive
                                            ? 'bg-[#0f4c5c] text-white shadow-xs'
                                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            ))}
        </nav>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            {/* Mobile backdrop */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${
                    mobileOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
                    <Link href="/dashboard" className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f4c5c] text-xs font-bold text-white">
                            SPL
                        </div>
                        <div className="leading-tight">
                            <p className="text-sm font-semibold tracking-tight">{appName || 'SPL'}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Préstamos de Laboratorio
                            </p>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
                        aria-label="Cerrar menú"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {renderNav()}

                <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                    <button
                        type="button"
                        onClick={() => setConfirmLogout(true)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700 dark:text-slate-300 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    >
                        <LogOut className="h-4 w-4" />
                        <span>Cerrar sesión</span>
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="lg:pl-64">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
                            aria-label="Abrir menú"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
                            {title}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        {user && (
                            <Link
                                href="/perfil"
                                className="flex items-center gap-2.5 rounded-lg px-2 py-1 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <div className="hidden text-right sm:block">
                                    <p className="text-sm font-medium leading-tight">
                                        {user.nombre} {user.apellido}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {user.codigo} · {ROLE_LABELS[user.rol] || user.rol}
                                    </p>
                                </div>
                                {user.foto_perfil ? (
                                    <img
                                        src={`/storage/${user.foto_perfil}`}
                                        alt={`${user.nombre} ${user.apellido}`}
                                        className="h-9 w-9 rounded-full border border-slate-200 object-cover dark:border-slate-700"
                                    />
                                ) : (
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f4c5c]/15 text-xs font-semibold text-[#0f4c5c] dark:bg-teal-400/15 dark:text-teal-300">
                                        {initials}
                                    </div>
                                )}
                            </Link>
                        )}
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
                    {children}
                </main>
            </div>

            {/* Temporary toast notification (auto-dismiss in 5s) */}
            {toast && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`fixed right-4 bottom-4 z-50 flex max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur transition sm:right-6 sm:bottom-6 ${
                        toast.type === 'success'
                            ? 'border-emerald-200 bg-white/95 text-emerald-800 dark:border-emerald-800/70 dark:bg-slate-900/95 dark:text-emerald-300'
                            : 'border-red-200 bg-white/95 text-red-800 dark:border-red-800/70 dark:bg-slate-900/95 dark:text-red-300'
                    }`}
                >
                    {toast.type === 'success' ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                    )}
                    <span className="flex-1 leading-snug">{toast.message}</span>
                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        aria-label="Cerrar aviso"
                        className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}

            {/* Confirm manual logout */}
            <ConfirmModal
                open={confirmLogout}
                title="¿Cerrar sesión?"
                message="Tu sesión actual finalizará y deberás ingresar nuevamente con tu cédula y contraseña."
                confirmLabel="Cerrar sesión"
                cancelLabel="Cancelar"
                variant="danger"
                onConfirm={handleManualLogout}
                onCancel={() => setConfirmLogout(false)}
            />

            {/* Inactivity warning modal (2:30 min -> 30 s countdown -> auto logout at 3:00 min) */}
            {showWarning && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="w-full max-w-md rounded-xl border border-amber-300 bg-white p-6 shadow-2xl dark:border-amber-700/70 dark:bg-slate-900">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
                                <Clock className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold">Sesión por expirar</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Por seguridad, tu sesión se cerrará automáticamente.
                                </p>
                            </div>
                        </div>

                        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                            Detectamos inactividad en tu sesión. Se cerrará en{' '}
                            <span className="font-semibold text-amber-600 dark:text-amber-400">
                                {secondsLeft} segundos
                            </span>
                            .
                        </p>

                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={logoutNow}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                            >
                                Cerrar sesión
                            </button>
                            <button
                                type="button"
                                onClick={stayConnected}
                                className="rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0b3a47]"
                            >
                                Seguir conectado
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
