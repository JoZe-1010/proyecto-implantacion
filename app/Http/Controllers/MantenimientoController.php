<?php

namespace App\Http\Controllers;

use App\Models\DetallePrestamo;
use App\Models\EquipoDetallado;
use App\Models\Prestamo;
use App\Services\BitacoraService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class MantenimientoController extends Controller
{
    /**
     * Lista las unidades en estado En mantenimiento (y opcionalmente De baja).
     */
    public function index(Request $request): Response
    {
        $estado = $request->query('estado', 'En mantenimiento');
        if (! in_array($estado, ['En mantenimiento', 'De baja', 'todos'], true)) {
            $estado = 'En mantenimiento';
        }

        $unidades = EquipoDetallado::with([
            'equipo.categoria:id_categ,nombre',
            'modelo.marca:id_marca,nombre',
            'detallesPrestamo' => fn ($q) => $q
                ->with(['prestamo.solicitante:id_usuario,codigo,nombre,apellido', 'auditoria.auditor:id_usuario,codigo,nombre,apellido'])
                ->orderByDesc('id_detalle'),
        ])
            ->when($estado === 'todos', fn ($q) => $q->whereIn('est_disponib', ['En mantenimiento', 'De baja']))
            ->when($estado !== 'todos', fn ($q) => $q->where('est_disponib', $estado))
            ->orderByDesc('updated_at')
            ->get()
            ->map(function (EquipoDetallado $u) {
                $ultimoDetalle = $u->detallesPrestamo->first(fn ($d) => $d->auditoria !== null)
                    ?? $u->detallesPrestamo->first();

                return [
                    'id_equipo_det' => $u->id_equipo_det,
                    'codigo' => $u->codigo,
                    'num_serie' => $u->num_serie,
                    'est_disponib' => $u->est_disponib,
                    'equipo_id' => $u->equipo?->id_equipo,
                    'equipo_codigo' => $u->equipo?->codigo,
                    'equipo_nombre' => $u->equipo?->nombre,
                    'categoria' => $u->equipo?->categoria?->nombre,
                    'marca' => $u->modelo?->marca?->nombre,
                    'modelo' => $u->modelo?->nombre,
                    'foto_equipo' => $u->foto_equipo ?? $u->equipo?->foto_equipo,
                    'prestamo_id' => $ultimoDetalle?->prestamo?->id_prestamo,
                    'prestamo_estado' => $ultimoDetalle?->prestamo?->estado,
                    'solicitante' => $ultimoDetalle?->prestamo?->solicitante
                        ? "{$ultimoDetalle->prestamo->solicitante->nombre} {$ultimoDetalle->prestamo->solicitante->apellido}"
                        : null,
                    'auditoria' => $ultimoDetalle?->auditoria ? [
                        'est_recepcion' => $ultimoDetalle->auditoria->est_recepcion,
                        'ubicacion' => $ultimoDetalle->auditoria->ubicacion,
                        'observaciones' => $ultimoDetalle->auditoria->observaciones,
                        'fecha_dev' => $ultimoDetalle->auditoria->fecha_dev?->toIso8601String(),
                    ] : null,
                ];
            });

        $resumen = [
            'en_mantenimiento' => EquipoDetallado::where('est_disponib', 'En mantenimiento')->count(),
            'de_baja' => EquipoDetallado::where('est_disponib', 'De baja')->count(),
            'prestamos_en_revision' => Prestamo::where('estado', 'En revisión')->count(),
        ];

        return Inertia::render('Mantenimiento/Index', [
            'unidades' => $unidades,
            'resumen' => $resumen,
            'filters' => [
                'estado' => $estado,
            ],
        ]);
    }

    /**
     * Resuelve el mantenimiento de una unidad (Reparada -> Disponible | Baja definitiva -> De baja)
     * y recalcula automáticamente el estado de los préstamos asociados en 'En revisión'.
     */
    public function resolver(Request $request, EquipoDetallado $equipos_detallado): RedirectResponse
    {
        $validated = $request->validate([
            'resultado' => ['required', Rule::in(['Disponible', 'De baja'])],
            'observaciones' => ['required', 'string', 'min:5', 'max:1000'],
        ], [
            'resultado.required' => 'Selecciona el resultado de la revisión.',
            'resultado.in' => 'El resultado seleccionado no es válido.',
            'observaciones.required' => 'Describe la resolución o motivo de baja.',
            'observaciones.min' => 'La observación debe tener al menos 5 caracteres.',
        ]);

        $admin = $request->user();

        $resultado = DB::transaction(function () use ($equipos_detallado, $validated, $admin) {
            $unidad = EquipoDetallado::where('id_equipo_det', $equipos_detallado->id_equipo_det)
                ->lockForUpdate()
                ->firstOrFail();

            if ($unidad->est_disponib !== 'En mantenimiento') {
                throw ValidationException::withMessages([
                    'estado' => "Solo se pueden resolver unidades en estado En mantenimiento (actual: {$unidad->est_disponib}).",
                ]);
            }

            $nuevoEstado = $validated['resultado'];
            $unidad->update(['est_disponib' => $nuevoEstado]);

            $accion = $nuevoEstado === 'Disponible' ? 'mantenimiento_reparada' : 'mantenimiento_baja';
            $etiqueta = $nuevoEstado === 'Disponible' ? 'reparada y devuelta a Disponible' : 'marcada como De baja definitiva';

            BitacoraService::registrar(
                modulo: 'Mantenimiento',
                accion: $accion,
                entidad: 'equipos_detallados',
                idEntidad: $unidad->id_equipo_det,
                descripcionResumen: "Unidad {$unidad->codigo} {$etiqueta} por {$admin->codigo}. Observación: " . trim($validated['observaciones']),
            );

            // Recalcular préstamos vinculados en estado 'En revisión'
            $prestamoIds = DetallePrestamo::where('id_equipo_det', $unidad->id_equipo_det)
                ->pluck('id_prestamo')
                ->unique()
                ->all();

            $prestamosCerrados = [];

            foreach ($prestamoIds as $prestamoId) {
                $prestamo = Prestamo::with(['detalles.auditoria', 'detalles.unidad'])
                    ->where('id_prestamo', $prestamoId)
                    ->where('estado', 'En revisión')
                    ->lockForUpdate()
                    ->first();

                if (! $prestamo) {
                    continue;
                }

                $todasAuditadas = $prestamo->detalles->every(
                    fn (DetallePrestamo $d) => $d->auditoria !== null
                );

                $quedanEnMantenimiento = $prestamo->detalles->contains(
                    fn (DetallePrestamo $d) => $d->unidad?->est_disponib === 'En mantenimiento'
                );

                if ($todasAuditadas && ! $quedanEnMantenimiento) {
                    $prestamo->update(['estado' => 'Finalizado']);
                    $prestamosCerrados[] = $prestamo->id_prestamo;

                    BitacoraService::registrar(
                        modulo: 'Préstamos',
                        accion: 'finalizar_automatico',
                        entidad: 'prestamos',
                        idEntidad: $prestamo->id_prestamo,
                        descripcionResumen: "Préstamo #{$prestamo->id_prestamo} cerrado automáticamente (En revisión → Finalizado) tras resolver mantenimiento de {$unidad->codigo}.",
                    );
                }
            }

            return [
                'codigo' => $unidad->codigo,
                'nuevo_estado' => $nuevoEstado,
                'prestamos_cerrados' => $prestamosCerrados,
            ];
        });

        $msg = $resultado['nuevo_estado'] === 'Disponible'
            ? "Unidad {$resultado['codigo']} reparada y disponible nuevamente."
            : "Unidad {$resultado['codigo']} marcada como De baja definitiva.";

        if (! empty($resultado['prestamos_cerrados'])) {
            $lista = implode(', #', $resultado['prestamos_cerrados']);
            $msg .= " Préstamo(s) #{$lista} finalizado(s) automáticamente.";
        }

        return back()->with('success', $msg);
    }
}
