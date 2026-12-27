<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use App\Services\BitacoraService;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CategoriaController extends Controller
{
    public function index(): Response
    {
        $categorias = Categoria::withCount('equipos')
            ->orderBy('nombre')
            ->get();

        return Inertia::render('Catalogos/Categorias', [
            'categorias' => $categorias,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'unique:categorias,nombre'],
            'descripcion' => ['nullable', 'string', 'max:255'],
        ], [
            'nombre.unique' => 'Ya existe una categoría con ese nombre.',
        ]);

        $categoria = Categoria::create($validated);

        BitacoraService::registrar(
            modulo: 'Categorías',
            accion: 'crear',
            entidad: 'categorias',
            idEntidad: $categoria->id_categ,
            descripcionResumen: "Categoría '{$categoria->nombre}' creada.",
        );

        return back()->with('success', "Categoría '{$categoria->nombre}' creada correctamente.");
    }

    public function update(Request $request, Categoria $categoria): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => [
                'required',
                'string',
                'max:100',
                Rule::unique('categorias', 'nombre')->ignore($categoria->id_categ, 'id_categ'),
            ],
            'descripcion' => ['nullable', 'string', 'max:255'],
        ]);

        $categoria->update($validated);

        BitacoraService::registrar(
            modulo: 'Categorías',
            accion: 'editar',
            entidad: 'categorias',
            idEntidad: $categoria->id_categ,
            descripcionResumen: "Categoría '{$categoria->nombre}' actualizada.",
        );

        return back()->with('success', "Categoría '{$categoria->nombre}' actualizada correctamente.");
    }

    public function destroy(Categoria $categoria): RedirectResponse
    {
        try {
            $nombre = $categoria->nombre;
            $id = $categoria->id_categ;
            $categoria->delete();

            BitacoraService::registrar(
                modulo: 'Categorías',
                accion: 'eliminar',
                entidad: 'categorias',
                idEntidad: $id,
                descripcionResumen: "Categoría '{$nombre}' eliminada.",
            );

            return back()->with('success', "Categoría '{$nombre}' eliminada correctamente.");
        } catch (QueryException) {
            return back()->with('error', 'No se puede eliminar esta categoría porque tiene equipos asociados.');
        }
    }
}
