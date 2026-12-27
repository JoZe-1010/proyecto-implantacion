<?php

namespace App\Http\Controllers;

use App\Models\AuditoriaDevolucion;
use App\Models\DetallePrestamo;
use App\Models\EquipoDetallado;
use App\Models\Prestamo;
use App\Services\BitacoraService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AuditoriaDevolucionController extends Controller
{
    /**
     * Proceso B - Salida física: préstamo -> En curso (fecha_inic = now) y unidades -> En uso.
     */
    public function entregar(Request $request, Prestamo $prestamo): RedirectResponse
    {
        $admin = $request->user();

        DB::transaction(function () use ($prestamo, $admin) {
            $locked = Prestamo::with('detalles')
                ->where('id_prestamo', $prestamo->id_prestamo)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->estado !== 'Aprobado') {
                throw ValidationException::withMessages([
                    'estado' => "Solo se pueden entregar préstamos en estado Aprobado (actual: {$locked->estado}).",
                ]);
            }

            $unitIds = $locked->detalles->pluck('id_equipo_det')->all();
            $unidades = EquipoDetallado::whereIn('id_equipo_det', $unitIds)
                ->lockForUpdate()
                ->get();

            $locked->update([
                'estado' => 'En curso',
                'fecha_inic' => now(),
            ]);

            EquipoDetallado::whereIn('id_equipo_det', $unitIds)
                ->update(['est_disponib' => 'En uso']);

            BitacoraService::registrar(
                modulo: 'Préstamos',
                accion: 'entregar',
                entidad: 'prestamos',
                idEntidad: $locked->id_prestamo,
                descripcionResumen: "Entrega física del préstamo #{$locked->id_prestamo} registrada por {$admin->codigo}. Unidades en uso: {$unidades->pluck('codigo')->implode(', ')}.",
            );
        });

        return back()->with('success', "Préstamo #{$prestamo->id_prestamo} entregado. Las unidades pasaron a En uso.");
    }

    /**
     * Proceso B - Devolución con auditoría individual por unidad física.
     */
    public function auditar(Request $request, DetallePrestamo $detalle): RedirectResponse
    {
        $validated = $request->validate([
            'ubicacion' => ['required', 'string', 'max:150'],
            'est_recepcion' => ['required', Rule::in(['Óptimo', 'Con daños leves', 'Dañado'])],
            'observaciones' => ['nullable', 'string', 'max:1000'],
        ], [
            'ubicacion.required' => 'Indica la ubicación de resguardo de la unidad.',
            'est_recepcion.required' => 'Selecciona el estado de recepción.',
            'est_recepcion.in' => 'Estado de recepción inválido.',
        ]);

        $admin = $request->user();

        $resultado = DB::transaction(function () use ($detalle, $validated, $admin) {
            $lockedDetalle = DetallePrestamo::with(['unidad', 'auditoria'])
                ->where('id_detalle', $detalle->id_detalle)
                ->lockForUpdate()
                ->firstOrFail();

            $prestamo = Prestamo::where('id_prestamo', $lockedDetalle->id_prestamo)
                ->lockForUpdate()
                ->firstOrFail();

            if (! in_array($prestamo->estado, ['En curso', 'En revisión'], true)) {
                throw ValidationException::withMessages([
                    'estado' => "Solo se pueden auditar devoluciones de préstamos En curso o En revisión (actual: {$prestamo->estado}).",
                ]);
            }

            if ($lockedDetalle->auditoria !== null) {
                throw ValidationException::withMessages([
                    'auditoria' => 'Esta unidad ya fue auditada anteriormente.',
                ]);
            }

            $auditoria = AuditoriaDevolucion::create([
                'ubicacion' => trim($validated['ubicacion']),
                'fecha_dev' => now(),
                'est_recepcion' => $validated['est_recepcion'],
                'observaciones' => isset($validated['observaciones']) && trim($validated['observaciones']) !== ''
                    ? trim($validated['observaciones'])
                    : null,
                'id_detalle' => $lockedDetalle->id_detalle,
                'auditado_por' => $admin->id_usuario,
            ]);

            $unidad = EquipoDetallado::where('id_equipo_det', $lockedDetalle->id_equipo_det)
                ->lockForUpdate()
                ->firstOrFail();

            $nuevoEstadoUnidad = $validated['est_recepcion'] === 'Óptimo'
                ? 'Disponible'
                : 'En mantenimiento';

            $unidad->update(['est_disponib' => $nuevoEstadoUnidad]);

            $detallesActualizados = DetallePrestamo::with('auditoria')
                ->where('id_prestamo', $prestamo->id_prestamo)
                ->get();

            $hayDanio = $detallesActualizados->contains(
                fn (DetallePrestamo $d) => $d->auditoria !== null && $d->auditoria->est_recepcion !== 'Óptimo'
            );
            $todasAuditadas = $detallesActualizados->every(
                fn (DetallePrestamo $d) => $d->auditoria !== null
            );

            $nuevoEstadoPrestamo = $prestamo->estado;
            if ($hayDanio) {
                $nuevoEstadoPrestamo = 'En revisión';
            } elseif ($todasAuditadas) {
                $nuevoEstadoPrestamo = 'Finalizado';
            }

            if ($nuevoEstadoPrestamo !== $prestamo->estado) {
                $prestamo->update(['estado' => $nuevoEstadoPrestamo]);
            }

            BitacoraService::registrar(
                modulo: 'Auditorías',
                accion: 'auditar',
                entidad: 'auditoria_devoluciones',
                idEntidad: $auditoria->id_auditoria,
                descripcionResumen: "Unidad {$unidad->codigo} del préstamo #{$prestamo->id_prestamo} auditada como '{$validated['est_recepcion']}' → {$nuevoEstadoUnidad}. Estado del préstamo: {$nuevoEstadoPrestamo}.",
            );

            return [
                'unidad_codigo' => $unidad->codigo,
                'unidad_estado' => $nuevoEstadoUnidad,
                'prestamo_estado' => $nuevoEstadoPrestamo,
            ];
        });

        return back()->with(
            'success',
            "Unidad {$resultado['unidad_codigo']} auditada → {$resultado['unidad_estado']}. Préstamo: {$resultado['prestamo_estado']}."
        );
    }
}
