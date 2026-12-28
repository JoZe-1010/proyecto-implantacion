<?php

namespace App\Http\Controllers;

use App\Models\RespaldoBd;
use App\Services\BitacoraService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\Process\Process;

class RespaldoController extends Controller
{
    public function index(): Response
    {
        $respaldos = RespaldoBd::with('generador:id_usuario,codigo,nombre,apellido')
            ->orderByDesc('created_at')
            ->orderByDesc('id_respaldo')
            ->get()
            ->map(fn (RespaldoBd $r) => [
                'id_respaldo' => $r->id_respaldo,
                'nombre_archivo' => $r->nombre_archivo,
                'ruta_servidor' => $r->ruta_servidor,
                'tamano_bytes' => $r->tamano_bytes,
                'generado_por' => $r->generador
                    ? "{$r->generador->codigo} · {$r->generador->nombre} {$r->generador->apellido}"
                    : '—',
                'created_at' => $r->created_at?->toIso8601String(),
                'existe' => File::exists(storage_path('app/backups/' . basename($r->nombre_archivo))),
            ]);

        return Inertia::render('Respaldos/Index', [
            'respaldos' => $respaldos,
            'mysqldumpPath' => config('spl.backups.mysqldump_path'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $admin = $request->user();
        $backupDir = config('spl.backups.directory', storage_path('app/backups'));
        File::ensureDirectoryExists($backupDir);

        $fileName = 'bd_spl_' . now()->format('Y-m-d_H-i-s') . '.sql';
        $fullPath = rtrim($backupDir, '/\\') . DIRECTORY_SEPARATOR . $fileName;

        $connection = config('database.connections.' . config('database.default'));
        $mysqldump = config('spl.backups.mysqldump_path', 'mysqldump');
        $rawHost = (string) ($connection['host'] ?? '127.0.0.1');
        $host = in_array(strtolower($rawHost), ['', 'localhost'], true) ? '127.0.0.1' : $rawHost;
        $port = (string) ($connection['port'] ?? '3306');

        $command = [
            $mysqldump,
            '--protocol=TCP',
            '--host=' . $host,
            '--port=' . $port,
            '--user=' . ($connection['username'] ?? 'root'),
            '--default-character-set=utf8mb4',
            '--single-transaction',
            '--routines',
            '--triggers',
            '--result-file=' . $fullPath,
            $connection['database'] ?? 'bd_spl',
        ];

        // Preserve Windows/system environment variables required by Winsock (fixes error 2004 / 10106)
        $env = [];
        $currentEnv = getenv();
        if (is_array($currentEnv)) {
            foreach ($currentEnv as $key => $value) {
                $env[$key] = (string) $value;
            }
        }
        foreach (['SystemRoot', 'WINDIR', 'PATH', 'TEMP', 'TMP', 'COMSPEC', 'SystemDrive', 'PATHEXT'] as $var) {
            if (! isset($env[$var]) && isset($_SERVER[$var])) {
                $env[$var] = (string) $_SERVER[$var];
            }
        }
        if (! empty($connection['password'])) {
            $env['MYSQL_PWD'] = (string) $connection['password'];
        }

        $process = new Process($command, null, $env, null, 120);
        $process->run();

        if (! $process->isSuccessful() || ! File::exists($fullPath) || File::size($fullPath) === 0) {
            if (File::exists($fullPath)) {
                File::delete($fullPath);
            }

            $detail = trim($process->getErrorOutput() ?: $process->getOutput());

            return back()->with(
                'error',
                'No se pudo generar el respaldo de la base de datos. Verifica la configuración del servidor.'
                . ($detail !== '' ? " Detalle: {$detail}" : '')
            );
        }

        $tamanoBytes = File::size($fullPath);
        $respaldo = RespaldoBd::create([
            'nombre_archivo' => $fileName,
            'ruta_servidor' => 'storage/app/backups/' . $fileName,
            'tamano_bytes' => $tamanoBytes,
            'generado_por' => $admin->id_usuario,
            'created_at' => now(),
        ]);

        BitacoraService::registrar(
            modulo: 'Respaldos',
            accion: 'generar_respaldo',
            entidad: 'respaldos_bd',
            idEntidad: $respaldo->id_respaldo,
            descripcionResumen: "Respaldo SQL {$fileName} generado por {$admin->codigo} ({$tamanoBytes} bytes).",
        );

        return back()->with('success', "Respaldo {$fileName} generado correctamente.");
    }

    public function download(RespaldoBd $respaldo): BinaryFileResponse|RedirectResponse
    {
        $baseDir = realpath(config('spl.backups.directory', storage_path('app/backups')));
        $targetPath = realpath(storage_path('app/backups/' . basename($respaldo->nombre_archivo)));

        if (! $baseDir || ! $targetPath || ! str_starts_with($targetPath, $baseDir) || ! File::exists($targetPath)) {
            return back()->with('error', 'El archivo de respaldo no se encontró en el servidor.');
        }

        BitacoraService::registrar(
            modulo: 'Respaldos',
            accion: 'descargar',
            entidad: 'respaldos_bd',
            idEntidad: $respaldo->id_respaldo,
            descripcionResumen: "Descarga del respaldo SQL {$respaldo->nombre_archivo}.",
        );

        return response()->download($targetPath, $respaldo->nombre_archivo, [
            'Content-Type' => 'application/sql; charset=UTF-8',
        ]);
    }
}
