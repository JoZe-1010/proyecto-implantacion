<?php

namespace App\Http\Controllers;

use App\Models\Marca;
use App\Services\BitacoraService;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MarcaController extends Controller
{
    public function index(): Response
    {
        $marcas = Marca::withCount('modelos')
            ->orderBy('nombre')
            ->get();

        return Inertia::render('Catalogos/Marcas', [
            'marcas' => $marcas,
        ]);
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'unique:marcas,nombre'],
            'pais_orig' => ['nullable', 'string', 'max:100'],
        ], [
            'nombre.unique' => 'Ya existe una marca con ese nombre.',
        ]);

        $marca = Marca::create($validated);

        BitacoraService::registrar(
            modulo: 'Marcas',
            accion: 'crear',
            entidad: 'marcas',
            idEntidad: $marca->id_marca,
            descripcionResumen: "Marca '{$marca->nombre}' creada.",
        );

        if ($request->expectsJson()) {
            return response()->json([
                'marca' => [
                    'id_marca' => $marca->id_marca,
                    'nombre' => $marca->nombre,
                    'pais_orig' => $marca->pais_orig,
                ],
                'message' => "Marca '{$marca->nombre}' creada correctamente.",
            ], 201);
        }

        return back()->with('success', "Marca '{$marca->nombre}' creada correctamente.");
    }

    public function update(Request $request, Marca $marca): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => [
                'required',
                'string',
                'max:100',
                Rule::unique('marcas', 'nombre')->ignore($marca->id_marca, 'id_marca'),
            ],
            'pais_orig' => ['nullable', 'string', 'max:100'],
        ]);

        $marca->update($validated);

        BitacoraService::registrar(
            modulo: 'Marcas',
            accion: 'editar',
            entidad: 'marcas',
            idEntidad: $marca->id_marca,
            descripcionResumen: "Marca '{$marca->nombre}' actualizada.",
        );

        return back()->with('success', "Marca '{$marca->nombre}' actualizada correctamente.");
    }

    public function destroy(Marca $marca): RedirectResponse
    {
        try {
            $nombre = $marca->nombre;
            $id = $marca->id_marca;
            $marca->delete();

            BitacoraService::registrar(
                modulo: 'Marcas',
                accion: 'eliminar',
                entidad: 'marcas',
                idEntidad: $id,
                descripcionResumen: "Marca '{$nombre}' eliminada.",
            );

            return back()->with('success', "Marca '{$nombre}' eliminada correctamente.");
        } catch (QueryException) {
            return back()->with('error', 'No se puede eliminar esta marca porque tiene modelos asociados.');
        }
    }
}
