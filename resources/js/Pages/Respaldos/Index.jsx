import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { DatabaseBackup, Download, HardDrive } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ConfirmModal from '@/Components/ConfirmModal';

function formatFecha(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-VE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

function formatBytes(bytes) {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
}

export default function RespaldosIndex({ respaldos, mysqldumpPath }) {
    const { auth } = usePage().props;
    const can = (perm) => (auth?.user?.permisos || []).includes(perm);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [generating, setGenerating] = useState(false);

    const handleGenerar = () => {
        setConfirmOpen(false);
        setGenerating(true);
        router.post(
            '/respaldos',
            {},
            {
                onFinish: () => setGenerating(false),
            },
        );
    };

    return (
        <AuthenticatedLayout title="Respaldos SQL">
            <Head title="Respaldos SQL" />

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight">Respaldos de base de datos (bd_spl)</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Almacenados en la carpeta privada del servidor <code className="font-mono text-xs">storage/app/backups/</code>.
                    </p>
                </div>

                {can('respaldos.generar') && (
                    <button
                        type="button"
                        disabled={generating}
                        onClick={() => setConfirmOpen(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f4c5c] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0b3a47] disabled:opacity-60"
                    >
                        <DatabaseBackup className="h-4 w-4" />
                        <span>{generating ? 'Generando...' : 'Generar respaldo'}</span>
                    </button>
                )}
            </div>

            <div className="mb-5 flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <HardDrive className="h-4 w-4 shrink-0 text-[#0f4c5c] dark:text-teal-300" />
                <span>
                    Binario configurado (<code className="font-mono">MYSQLDUMP_PATH</code>):{' '}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono dark:bg-slate-800">
                        {mysqldumpPath}
                    </code>
                </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                            <tr>
                                <th className="px-4 py-3">Archivo</th>
                                <th className="px-4 py-3">Fecha de generación</th>
                                <th className="px-4 py-3">Tamaño</th>
                                <th className="px-4 py-3">Generado por</th>
                                <th className="px-4 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {respaldos.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                                        Aún no se han generado respaldos SQL.
                                    </td>
                                </tr>
                            ) : (
                                respaldos.map((r) => (
                                    <tr key={r.id_respaldo} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td className="px-4 py-3 font-mono text-xs font-medium text-[#0f4c5c] dark:text-teal-300">
                                            {r.nombre_archivo}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                            {formatFecha(r.created_at)}
                                        </td>
                                        <td className="px-4 py-3 text-xs">{formatBytes(r.tamano_bytes)}</td>
                                        <td className="px-4 py-3 text-xs">{r.generado_por}</td>
                                        <td className="px-4 py-3 text-right">
                                            {can('respaldos.descargar') && r.existe ? (
                                                <a
                                                    href={`/respaldos/${r.id_respaldo}/descargar`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                                >
                                                    <Download className="h-3.5 w-3.5" />
                                                    <span>Descargar</span>
                                                </a>
                                            ) : (
                                                <span className="text-xs text-slate-400">No disponible</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmModal
                open={confirmOpen}
                title="¿Generar respaldo SQL?"
                message="Se exportará la estructura y datos completos de bd_spl en formato .sql dentro de storage/app/backups/ y quedará registrado en el historial."
                confirmLabel="Generar respaldo"
                variant="primary"
                processing={generating}
                onCancel={() => setConfirmOpen(false)}
                onConfirm={handleGenerar}
            />
        </AuthenticatedLayout>
    );
}
