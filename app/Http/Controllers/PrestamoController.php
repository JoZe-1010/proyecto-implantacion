<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use App\Models\DetallePrestamo;
use App\Models\EquipoDetallado;
use App\Models\Prestamo;
use App\Services\BitacoraService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PrestamoController extends Controller
{
    /**
     * Gestión administrativa de todos los préstamos (Proceso A y B).
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $estado = trim((string) $request->query('estado', ''));

        $prestamos = Prestamo::with([
            'solicitante:id_usuario,codigo,nombre,apellido,cedula',
            'aprobador:id_usuario,codigo,nombre,apellido',
            'detalles.unidad.equipo:id_equipo,codigo,nombre',
            'detalles.auditoria',
        ])
            ->when($estado !== '', fn ($q) => $q->where('estado', $estado))
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('id_prestamo', $search)
                        ->orWhereHas('solicitante', function ($u) use ($search) {
                            $u->where('codigo', 'like', "%{$search}%")
                                ->orWhere('nombre', 'like', "%{$search}%")
                                ->orWhere('apellido', 'like', "%{$search}%")
                                ->orWhere('cedula', 'like', "%{$search}%");
                        })
                        ->orWhereHas('detalles.unidad', function ($d) use ($search) {
                            $d->where('codigo', 'like', "%{$search}%")
                                ->orWhere('num_serie', 'like', "%{$search}%");
                        });
                });
            })
            ->orderByDesc('id_prestamo')
            ->get()
            ->map(fn (Prestamo $p) => $this->transformPrestamoListItem($p));

        $resumen = [
            'Pendiente' => Prestamo::where('estado', 'Pendiente')->count(),
            'Aprobado' => Prestamo::where('estado', 'Aprobado')->count(),
            'En curso' => Prestamo::where('estado', 'En curso')->count(),
            'En revisión' => Prestamo::where('estado', 'En revisión')->count(),
            'Finalizado' => Prestamo::where('estado', 'Finalizado')->count(),
            'Rechazado' => Prestamo::where('estado', 'Rechazado')->count(),
        ];

        return Inertia::render('Prestamos/Index', [
            'prestamos' => $prestamos,
            'resumen' => $resumen,
            'filters' => [
                'search' => $search,
                'estado' => $estado,
            ],
        ]);
    }

    /**
     * Solicitudes propias del usuario autenticado.
     */
    public function misSolicitudes(Request $request): Response
    {
        $estado = trim((string) $request->query('estado', ''));
        $userId = $request->user()->id_usuario;

        $prestamos = Prestamo::with([
            'solicitante:id_usuario,codigo,nombre,apellido,cedula',
            'aprobador:id_usuario,codigo,nombre,apellido',
            'detalles.unidad.equipo:id_equipo,codigo,nombre',
            'detalles.auditoria',
        ])
            ->where('id_usuario', $userId)
            ->when($estado !== '', fn ($q) => $q->where('estado', $estado))
            ->orderByDesc('id_prestamo')
            ->get()
            ->map(fn (Prestamo $p) => $this->transformPrestamoListItem($p));

        return Inertia::render('Prestamos/MisSolicitudes', [
            'prestamos' => $prestamos,
            'filters' => [
                'estado' => $estado,
            ],
        ]);
    }

    /**
     * Formulario para solicitar 1 o más unidades físicas Disponibles.
     */
    public function create(): Response
    {
        $unidades = EquipoDetallado::with([
            'equipo.categoria:id_categ,nombre',
            'modelo.marca:id_marca,nombre',
        ])
            ->where('est_disponib', 'Disponible')
            ->orderBy('codigo')
            ->get()
            ->map(fn (EquipoDetallado $u) => [
                'id_equipo_det' => $u->id_equipo_det,
                'id_equipo' => $u->id_equipo,
                'codigo' => $u->codigo,
                'num_serie' => $u->num_serie,
                'est_disponib' => $u->est_disponib,
                'foto_equipo' => $u->foto_equipo ?? $u->equipo?->foto_equipo,
                'equipo_codigo' => $u->equipo?->codigo,
                'equipo_nombre' => $u->equipo?->nombre,
                'id_categ' => $u->equipo?->id_categ,
                'categoria' => $u->equipo?->categoria?->nombre,
                'marca' => $u->modelo?->marca?->nombre,
                'modelo' => $u->modelo?->nombre,
            ]);

        $categorias = Categoria::orderBy('nombre')->get(['id_categ', 'nombre']);

        // Reservas activas para informar al solicitante antes de enviar.
        $ocupaciones = Prestamo::with('detalles:id_detalle,id_prestamo,id_equipo_det')
            ->whereIn('estado', ['Pendiente', 'Aprobado', 'En curso'])
            ->get()
            ->flatMap(function (Prestamo $p) {
                return $p->detalles->map(fn (DetallePrestamo $d) => [
                    'id_equipo_det' => $d->id_equipo_det,
                    'estado' => $p->estado,
                    'desde' => ($p->fecha_inic ?? $p->fecha_solic)?->toIso8601String(),
                    'hasta' => $p->fecha_estimada_dev?->toIso8601String(),
                ]);
            })
            ->groupBy('id_equipo_det');

        return Inertia::render('Prestamos/Solicitar', [
            'unidades' => $unidades,
            'categorias' => $categorias,
            'ocupaciones' => $ocupaciones,
        ]);
    }

    /**
     * Crea una solicitud de préstamo (Proceso A) validando disponibilidad y solapamiento.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'fecha_estimada_dev' => ['required', 'date', 'after:now'],
            'unidades' => ['required', 'array', 'min:1'],
            'unidades.*' => ['required', 'integer', 'distinct', 'exists:equipos_detallados,id_equipo_det'],
        ], [
            'fecha_estimada_dev.required' => 'Indica la fecha estimada de devolución.',
            'fecha_estimada_dev.date' => 'La fecha estimada de devolución no es válida.',
            'fecha_estimada_dev.after' => 'La fecha estimada de devolución debe ser posterior a la fecha y hora actual.',
            'unidades.required' => 'Selecciona al menos una unidad física.',
            'unidades.min' => 'Selecciona al menos una unidad física.',
            'unidades.*.distinct' => 'No puedes repetir la misma unidad física en la solicitud.',
            'unidades.*.exists' => 'Una de las unidades seleccionadas no existe.',
        ]);

        $user = $request->user();
        $inicio = now();
        $fin = Carbon::parse($validated['fecha_estimada_dev']);

        $prestamo = DB::transaction(function () use ($validated, $user, $inicio, $fin) {
            $unidades = EquipoDetallado::with('equipo')
                ->whereIn('id_equipo_det', $validated['unidades'])
                ->lockForUpdate()
                ->get();

            $errores = [];
            foreach ($unidades as $unidad) {
                if ($unidad->est_disponib !== 'Disponible') {
                    $errores[] = "La unidad {$unidad->codigo} no está disponible (estado actual: {$unidad->est_disponib}).";
                    continue;
                }

                $solapado = $this->buscarSolapamiento(
                    $unidad->id_equipo_det,
                    $inicio,
                    $fin,
                    ['Pendiente', 'Aprobado', 'En curso'],
                );

                if ($solapado) {
                    $hasta = $solapado->fecha_estimada_dev?->format('d/m/Y H:i');
                    $errores[] = "La unidad {$unidad->codigo} presenta solapamiento con el préstamo #{$solapado->id_prestamo} ({$solapado->estado}, hasta {$hasta}).";
                }
            }

            if (! empty($errores)) {
                throw ValidationException::withMessages([
                    'unidades' => implode(' ', $errores),
                ]);
            }

            $prestamo = Prestamo::create([
                'fecha_solic' => $inicio,
                'fecha_inic' => null,
                'fecha_estimada_dev' => $fin,
                'estado' => 'Pendiente',
                'motivo_rechazo' => null,
                'id_usuario' => $user->id_usuario,
                'aprobado_por' => null,
            ]);

            foreach ($unidades as $unidad) {
                DetallePrestamo::create([
                    'id_prestamo' => $prestamo->id_prestamo,
                    'id_equipo' => $unidad->id_equipo,
                    'id_equipo_det' => $unidad->id_equipo_det,
                ]);
            }

            $codigos = $unidades->pluck('codigo')->implode(', ');

            BitacoraService::registrar(
                modulo: 'Préstamos',
                accion: 'solicitar',
                entidad: 'prestamos',
                idEntidad: $prestamo->id_prestamo,
                descripcionResumen: "Solicitud de préstamo #{$prestamo->id_prestamo} creada por {$user->codigo} con {$unidades->count()} unidad(es): {$codigos}.",
            );

            return $prestamo;
        });

        return redirect()->route('prestamos.show', $prestamo->id_prestamo)
            ->with('success', "Solicitud de préstamo #{$prestamo->id_prestamo} creada correctamente.");
    }

    /**
     * Detalle completo de un préstamo (Proceso A + Proceso B).
     */
    public function show(Request $request, Prestamo $prestamo): Response
    {
        $user = $request->user();
        $canViewAll = $user->can('prestamos.ver_todos');
        $isOwner = $prestamo->id_usuario === $user->id_usuario && $user->can('prestamos.ver_propios');

        if (! $canViewAll && ! $isOwner) {
            abort(403, 'No tienes permiso para ver este préstamo.');
        }

        $prestamo->load([
            'solicitante.rol:id_rol,nombre',
            'aprobador:id_usuario,codigo,nombre,apellido',
            'detalles.equipo.categoria:id_categ,nombre',
            'detalles.unidad.modelo.marca:id_marca,nombre',
            'detalles.auditoria.auditor:id_usuario,codigo,nombre,apellido',
        ]);

        return Inertia::render('Prestamos/Show', [
            'prestamo' => [
                'id_prestamo' => $prestamo->id_prestamo,
                'fecha_solic' => $prestamo->fecha_solic?->toIso8601String(),
                'fecha_inic' => $prestamo->fecha_inic?->toIso8601String(),
                'fecha_estimada_dev' => $prestamo->fecha_estimada_dev?->toIso8601String(),
                'estado' => $prestamo->estado,
                'motivo_rechazo' => $prestamo->motivo_rechazo,
                'solicitante' => $prestamo->solicitante ? [
                    'id_usuario' => $prestamo->solicitante->id_usuario,
                    'codigo' => $prestamo->solicitante->codigo,
                    'nombre' => $prestamo->solicitante->nombre,
                    'apellido' => $prestamo->solicitante->apellido,
                    'cedula' => $prestamo->solicitante->cedula,
                    'email' => $prestamo->solicitante->email,
                    'rol' => $prestamo->solicitante->rol?->nombre,
                ] : null,
                'aprobador' => $prestamo->aprobador ? [
                    'codigo' => $prestamo->aprobador->codigo,
                    'nombre' => $prestamo->aprobador->nombre,
                    'apellido' => $prestamo->aprobador->apellido,
                ] : null,
                'detalles' => $prestamo->detalles->map(fn (DetallePrestamo $d) => [
                    'id_detalle' => $d->id_detalle,
                    'equipo_codigo' => $d->equipo?->codigo,
                    'equipo_nombre' => $d->equipo?->nombre,
                    'categoria' => $d->equipo?->categoria?->nombre,
                    'unidad' => $d->unidad ? [
                        'id_equipo_det' => $d->unidad->id_equipo_det,
                        'codigo' => $d->unidad->codigo,
                        'num_serie' => $d->unidad->num_serie,
                        'est_disponib' => $d->unidad->est_disponib,
                        'foto_equipo' => $d->unidad->foto_equipo ?? $d->equipo?->foto_equipo,
                        'marca' => $d->unidad->modelo?->marca?->nombre,
                        'modelo' => $d->unidad->modelo?->nombre,
                    ] : null,
                    'auditoria' => $d->auditoria ? [
                        'id_auditoria' => $d->auditoria->id_auditoria,
                        'ubicacion' => $d->auditoria->ubicacion,
                        'fecha_dev' => $d->auditoria->fecha_dev?->toIso8601String(),
                        'est_recepcion' => $d->auditoria->est_recepcion,
                        'observaciones' => $d->auditoria->observaciones,
                        'auditor' => $d->auditoria->auditor
                            ? "{$d->auditoria->auditor->codigo} · {$d->auditoria->auditor->nombre} {$d->auditoria->auditor->apellido}"
                            : null,
                    ] : null,
                ])->values(),
            ],
        ]);
    }

    /**
     * Aprobar préstamo: estado -> Aprobado y unidades -> Reservado.
     */
    public function aprobar(Request $request, Prestamo $prestamo): RedirectResponse
    {
        $admin = $request->user();

        DB::transaction(function () use ($prestamo, $admin) {
            $locked = Prestamo::with('detalles')
                ->where('id_prestamo', $prestamo->id_prestamo)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->estado !== 'Pendiente') {
                throw ValidationException::withMessages([
                    'estado' => "Solo se pueden aprobar préstamos en estado Pendiente (actual: {$locked->estado}).",
                ]);
            }

            $unitIds = $locked->detalles->pluck('id_equipo_det')->all();
            $unidades = EquipoDetallado::whereIn('id_equipo_det', $unitIds)
                ->lockForUpdate()
                ->get();

            $inicio = $locked->fecha_inic ?? $locked->fecha_solic ?? now();
            $fin = $locked->fecha_estimada_dev;

            $errores = [];
            foreach ($unidades as $unidad) {
                if ($unidad->est_disponib !== 'Disponible') {
                    $errores[] = "La unidad {$unidad->codigo} no está Disponible (actual: {$unidad->est_disponib}).";
                    continue;
                }

                $solapado = $this->buscarSolapamiento(
                    $unidad->id_equipo_det,
                    $inicio,
                    $fin,
                    ['Aprobado', 'En curso'],
                    $locked->id_prestamo,
                );

                if ($solapado) {
                    $errores[] = "La unidad {$unidad->codigo} se solapa con el préstamo #{$solapado->id_prestamo} ({$solapado->estado}).";
                }
            }

            if (! empty($errores)) {
                throw ValidationException::withMessages([
                    'estado' => implode(' ', $errores),
                ]);
            }

            $locked->update([
                'estado' => 'Aprobado',
                'aprobado_por' => $admin->id_usuario,
                'motivo_rechazo' => null,
            ]);

            EquipoDetallado::whereIn('id_equipo_det', $unitIds)
                ->update(['est_disponib' => 'Reservado']);

            BitacoraService::registrar(
                modulo: 'Préstamos',
                accion: 'aprobar',
                entidad: 'prestamos',
                idEntidad: $locked->id_prestamo,
                descripcionResumen: "Préstamo #{$locked->id_prestamo} aprobado por {$admin->codigo}. Unidades reservadas: {$unidades->pluck('codigo')->implode(', ')}.",
            );
        });

        return back()->with('success', "Préstamo #{$prestamo->id_prestamo} aprobado. Las unidades pasaron a Reservado.");
    }

    /**
     * Rechazar préstamo con motivo obligatorio: estado -> Rechazado, unidades siguen Disponible.
     */
    public function rechazar(Request $request, Prestamo $prestamo): RedirectResponse
    {
        $validated = $request->validate([
            'motivo_rechazo' => ['required', 'string', 'min:5', 'max:1000'],
        ], [
            'motivo_rechazo.required' => 'Debes indicar el motivo de rechazo.',
            'motivo_rechazo.min' => 'El motivo de rechazo debe tener al menos 5 caracteres.',
        ]);

        $admin = $request->user();

        DB::transaction(function () use ($prestamo, $admin, $validated) {
            $locked = Prestamo::where('id_prestamo', $prestamo->id_prestamo)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->estado !== 'Pendiente') {
                throw ValidationException::withMessages([
                    'estado' => "Solo se pueden rechazar préstamos en estado Pendiente (actual: {$locked->estado}).",
                ]);
            }

            $locked->update([
                'estado' => 'Rechazado',
                'motivo_rechazo' => trim($validated['motivo_rechazo']),
                'aprobado_por' => $admin->id_usuario,
            ]);

            BitacoraService::registrar(
                modulo: 'Préstamos',
                accion: 'rechazar',
                entidad: 'prestamos',
                idEntidad: $locked->id_prestamo,
                descripcionResumen: "Préstamo #{$locked->id_prestamo} rechazado por {$admin->codigo}. Motivo: {$locked->motivo_rechazo}",
            );
        });

        return back()->with('success', "Préstamo #{$prestamo->id_prestamo} rechazado correctamente.");
    }

    /**
     * Busca si existe algún préstamo activo cuyo rango se solape con [inicio, fin].
     */
    private function buscarSolapamiento(
        int $idEquipoDet,
        Carbon $inicio,
        Carbon $fin,
        array $estados,
        ?int $excludePrestamoId = null,
    ): ?Prestamo {
        return Prestamo::query()
            ->whereIn('estado', $estados)
            ->when($excludePrestamoId !== null, fn ($q) => $q->where('id_prestamo', '!=', $excludePrestamoId))
            ->whereHas('detalles', fn ($q) => $q->where('id_equipo_det', $idEquipoDet))
            ->whereRaw('COALESCE(fecha_inic, fecha_solic) < ?', [$fin->toDateTimeString()])
            ->where('fecha_estimada_dev', '>', $inicio->toDateTimeString())
            ->orderBy('fecha_estimada_dev')
            ->first();
    }

    private function transformPrestamoListItem(Prestamo $p): array
    {
        $totalUnidades = $p->detalles->count();
        $auditadas = $p->detalles->filter(fn (DetallePrestamo $d) => $d->auditoria !== null)->count();

        return [
            'id_prestamo' => $p->id_prestamo,
            'fecha_solic' => $p->fecha_solic?->toIso8601String(),
            'fecha_inic' => $p->fecha_inic?->toIso8601String(),
            'fecha_estimada_dev' => $p->fecha_estimada_dev?->toIso8601String(),
            'estado' => $p->estado,
            'motivo_rechazo' => $p->motivo_rechazo,
            'solicitante' => $p->solicitante
                ? "{$p->solicitante->nombre} {$p->solicitante->apellido}"
                : '—',
            'solicitante_codigo' => $p->solicitante?->codigo,
            'solicitante_cedula' => $p->solicitante?->cedula,
            'aprobador' => $p->aprobador
                ? "{$p->aprobador->nombre} {$p->aprobador->apellido}"
                : null,
            'total_unidades' => $totalUnidades,
            'unidades_auditadas' => $auditadas,
            'codigos_unidades' => $p->detalles
                ->map(fn (DetallePrestamo $d) => $d->unidad?->codigo)
                ->filter()
                ->values(),
        ];
    }
}
