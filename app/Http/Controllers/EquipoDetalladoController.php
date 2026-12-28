<?php

namespace App\Http\Controllers;

use App\Models\Equipo;
use App\Models\EquipoDetallado;
use App\Services\BitacoraService;
use App\Services\CredentialService;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class EquipoDetalladoController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id_equipo' => ['required', 'integer', 'exists:equipos,id_equipo'],
            'id_modelo' => ['required', 'integer', 'exists:modelos,id_modelo'],
            'num_serie' => ['required', 'string', 'max:100', 'unique:equipos_detallados,num_serie'],
            'est_disponib' => ['required', Rule::in(['Disponible', 'Reservado', 'En uso', 'En mantenimiento', 'De baja'])],
            'foto_equipo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'num_serie.unique' => 'Ya existe una unidad registrada con ese número de serie.',
            'foto_equipo.mimes' => 'Formatos permitidos: JPG, JPEG, PNG o WEBP.',
            'foto_equipo.max' => 'La imagen no debe superar los 3 MB.',
        ]);

        $equipo = Equipo::findOrFail($validated['id_equipo']);

        $fotoPath = null;
        if ($request->hasFile('foto_equipo')) {
            $fotoPath = $request->file('foto_equipo')->store('equipos/unidades', 'public');
        }

        $unidad = EquipoDetallado::create([
            'codigo' => CredentialService::generarCodigoUnidad($equipo),
            'num_serie' => trim($validated['num_serie']),
            'est_disponib' => $validated['est_disponib'],
            'id_equipo' => $equipo->id_equipo,
            'id_modelo' => $validated['id_modelo'],
            'foto_equipo' => $fotoPath,
        ]);

        BitacoraService::registrar(
            modulo: 'Unidades físicas',
            accion: 'crear',
            entidad: 'equipos_detallados',
            idEntidad: $unidad->id_equipo_det,
            descripcionResumen: "Unidad {$unidad->codigo} (S/N {$unidad->num_serie}) registrada para {$equipo->codigo}.",
        );

        return back()->with('success', "Unidad {$unidad->codigo} creada correctamente.");
    }

    public function update(Request $request, EquipoDetallado $equipos_detallado): RedirectResponse
    {
        $validated = $request->validate([
            'id_modelo' => ['required', 'integer', 'exists:modelos,id_modelo'],
            'num_serie' => [
                'required',
                'string',
                'max:100',
                Rule::unique('equipos_detallados', 'num_serie')
                    ->ignore($equipos_detallado->id_equipo_det, 'id_equipo_det'),
            ],
            'est_disponib' => ['required', Rule::in(['Disponible', 'Reservado', 'En uso', 'En mantenimiento', 'De baja'])],
            'foto_equipo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        $fotoPath = $equipos_detallado->foto_equipo;
        if ($request->hasFile('foto_equipo')) {
            if ($fotoPath && Storage::disk('public')->exists($fotoPath)) {
                Storage::disk('public')->delete($fotoPath);
            }
            $fotoPath = $request->file('foto_equipo')->store('equipos/unidades', 'public');
        }

        $equipos_detallado->update([
            'id_modelo' => $validated['id_modelo'],
            'num_serie' => trim($validated['num_serie']),
            'est_disponib' => $validated['est_disponib'],
            'foto_equipo' => $fotoPath,
        ]);

        BitacoraService::registrar(
            modulo: 'Unidades físicas',
            accion: 'editar',
            entidad: 'equipos_detallados',
            idEntidad: $equipos_detallado->id_equipo_det,
            descripcionResumen: "Unidad {$equipos_detallado->codigo} actualizada (estado: {$equipos_detallado->est_disponib}).",
        );

        return back()->with('success', "Unidad {$equipos_detallado->codigo} actualizada correctamente.");
    }

    public function destroy(EquipoDetallado $equipos_detallado): RedirectResponse
    {
        try {
            $codigo = $equipos_detallado->codigo;
            $id = $equipos_detallado->id_equipo_det;
            $fotoPath = $equipos_detallado->foto_equipo;

            $equipos_detallado->delete();

            if ($fotoPath && Storage::disk('public')->exists($fotoPath)) {
                Storage::disk('public')->delete($fotoPath);
            }

            BitacoraService::registrar(
                modulo: 'Unidades físicas',
                accion: 'eliminar',
                entidad: 'equipos_detallados',
                idEntidad: $id,
                descripcionResumen: "Unidad {$codigo} eliminada.",
            );

            return back()->with('success', "Unidad {$codigo} eliminada correctamente.");
        } catch (QueryException) {
            return back()->with('error', 'No se puede eliminar esta unidad porque tiene préstamos asociados.');
        }
    }
}
