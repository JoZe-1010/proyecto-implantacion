<?php

namespace App\Http\Controllers;

use App\Models\Marca;
use App\Models\Modelo;
use App\Services\BitacoraService;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ModeloController extends Controller
{
    public function index(): Response
    {
        $modelos = Modelo::with('marca')
            ->withCount('equiposDetallados')
            ->orderBy('nombre')
            ->get();

        $marcas = Marca::orderBy('nombre')->get(['id_marca', 'nombre']);

        return Inertia::render('Catalogos/Modelos', [
            'modelos' => $modelos,
            'marcas' => $marcas,
        ]);
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'nombre' => [
                'required',
                'string',
                'max:100',
                Rule::unique('modelos', 'nombre')->where('id_marca', $request->input('id_marca')),
            ],
            'especificac' => ['nullable', 'string'],
            'id_marca' => ['required', 'integer', 'exists:marcas,id_marca'],
        ], [
            'nombre.unique' => 'Ya existe ese modelo para la marca seleccionada.',
        ]);

        $modelo = Modelo::create($validated);

        BitacoraService::registrar(
            modulo: 'Modelos',
            accion: 'crear',
            entidad: 'modelos',
            idEntidad: $modelo->id_modelo,
            descripcionResumen: "Modelo '{$modelo->nombre}' creado.",
        );

        if ($request->expectsJson()) {
            return response()->json([
                'modelo' => [
                    'id_modelo' => $modelo->id_modelo,
                    'nombre' => $modelo->nombre,
                    'especificac' => $modelo->especificac,
                    'id_marca' => $modelo->id_marca,
                ],
                'message' => "Modelo '{$modelo->nombre}' creado correctamente.",
            ], 201);
        }

        return back()->with('success', "Modelo '{$modelo->nombre}' creado correctamente.");
    }

    public function update(Request $request, Modelo $modelo): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => [
                'required',
                'string',
                'max:100',
                Rule::unique('modelos', 'nombre')
                    ->where('id_marca', $request->input('id_marca'))
                    ->ignore($modelo->id_modelo, 'id_modelo'),
            ],
            'especificac' => ['nullable', 'string'],
            'id_marca' => ['required', 'integer', 'exists:marcas,id_marca'],
        ]);

        $modelo->update($validated);

        BitacoraService::registrar(
            modulo: 'Modelos',
            accion: 'editar',
            entidad: 'modelos',
            idEntidad: $modelo->id_modelo,
            descripcionResumen: "Modelo '{$modelo->nombre}' actualizado.",
        );

        return back()->with('success', "Modelo '{$modelo->nombre}' actualizado correctamente.");
    }

    public function destroy(Modelo $modelo): RedirectResponse
    {
        try {
            $nombre = $modelo->nombre;
            $id = $modelo->id_modelo;
            $modelo->delete();

            BitacoraService::registrar(
                modulo: 'Modelos',
                accion: 'eliminar',
                entidad: 'modelos',
                idEntidad: $id,
                descripcionResumen: "Modelo '{$nombre}' eliminado.",
            );

            return back()->with('success', "Modelo '{$nombre}' eliminado correctamente.");
        } catch (QueryException) {
            return back()->with('error', 'No se puede eliminar este modelo porque tiene unidades físicas asociadas.');
        }
    }
}
