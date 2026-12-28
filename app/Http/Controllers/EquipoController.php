<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use App\Models\Equipo;
use App\Models\EquipoDetallado;
use App\Models\Marca;
use App\Models\Modelo;
use App\Services\BitacoraService;
use App\Services\CredentialService;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class EquipoController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $categoriaFilter = $request->query('id_categ', '');

        $equipos = Equipo::with([
            'categoria',
            'unidades' => fn ($q) => $q->with('modelo:id_modelo,id_marca')->orderBy('id_equipo_det'),
        ])
            ->withCount([
                'unidades',
                'unidades as disponibles_count' => fn ($q) => $q->where('est_disponib', 'Disponible'),
                'unidades as en_uso_count' => fn ($q) => $q->where('est_disponib', 'En uso'),
                'unidades as reservados_count' => fn ($q) => $q->where('est_disponib', 'Reservado'),
                'unidades as mantenimiento_count' => fn ($q) => $q->where('est_disponib', 'En mantenimiento'),
                'unidades as baja_count' => fn ($q) => $q->where('est_disponib', 'De baja'),
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('codigo', 'like', "%{$search}%")
                        ->orWhere('nombre', 'like', "%{$search}%")
                        ->orWhere('descripcion', 'like', "%{$search}%");
                });
            })
            ->when($categoriaFilter !== '', fn ($q) => $q->where('id_categ', $categoriaFilter))
            ->orderByDesc('id_equipo')
            ->get()
            ->map(function (Equipo $eq) {
                $primeraUnidad = $eq->unidades->first();
                $eq->default_modelo_id = $primeraUnidad?->id_modelo;
                $eq->default_marca_id = $primeraUnidad?->modelo?->id_marca;
                $eq->unsetRelation('unidades');

                return $eq;
            });

        $categorias = Categoria::orderBy('nombre')->get(['id_categ', 'nombre']);
        $marcas = Marca::orderBy('nombre')->get(['id_marca', 'nombre', 'pais_orig']);
        $modelos = Modelo::orderBy('nombre')->get(['id_modelo', 'nombre', 'especificac', 'id_marca']);

        return Inertia::render('Equipos/Index', [
            'equipos' => $equipos,
            'categorias' => $categorias,
            'marcas' => $marcas,
            'modelos' => $modelos,
            'filters' => [
                'search' => $search,
                'id_categ' => $categoriaFilter,
            ],
        ]);
    }

    public function show(Equipo $equipo): Response
    {
        $equipo->load([
            'categoria',
            'unidades' => fn ($q) => $q->with('modelo.marca')->orderBy('codigo'),
        ]);

        $modelos = Modelo::with('marca')->orderBy('nombre')->get();

        return Inertia::render('Equipos/Detalle', [
            'equipo' => $equipo,
            'modelos' => $modelos,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string'],
            'id_categ' => ['required', 'integer', 'exists:categorias,id_categ'],
            'stock_inicial' => ['nullable', 'integer', 'min:0', 'max:200'],
            'id_modelo' => ['nullable', 'integer', 'exists:modelos,id_modelo'],
            'foto_equipo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'foto_equipo.image' => 'El archivo debe ser una imagen válida.',
            'foto_equipo.mimes' => 'Formatos permitidos: JPG, JPEG, PNG o WEBP.',
            'foto_equipo.max' => 'La imagen no debe superar los 3 MB.',
            'stock_inicial.integer' => 'El stock inicial debe ser un número entero.',
            'stock_inicial.min' => 'El stock inicial no puede ser negativo.',
            'stock_inicial.max' => 'El stock inicial máximo por registro es de 200 unidades.',
        ]);

        $stockInicial = (int) ($validated['stock_inicial'] ?? 0);
        if ($stockInicial > 0 && empty($validated['id_modelo'])) {
            return back()
                ->withErrors(['id_modelo' => 'Selecciona una marca y un modelo para generar las unidades iniciales.'])
                ->withInput();
        }

        $fotoPath = null;
        if ($request->hasFile('foto_equipo')) {
            $fotoPath = $request->file('foto_equipo')->store('equipos', 'public');
        }

        $equipo = DB::transaction(function () use ($validated, $fotoPath, $stockInicial) {
            $equipo = Equipo::create([
                'codigo' => CredentialService::generarCodigoEquipo(),
                'nombre' => trim($validated['nombre']),
                'descripcion' => $validated['descripcion'] ?? null,
                'id_categ' => $validated['id_categ'],
                'foto_equipo' => $fotoPath,
            ]);

            for ($i = 1; $i <= $stockInicial; $i++) {
                $codigoUnidad = CredentialService::generarCodigoUnidad($equipo);
                EquipoDetallado::create([
                    'codigo' => $codigoUnidad,
                    'num_serie' => 'SN-' . $codigoUnidad,
                    'est_disponib' => 'Disponible',
                    'foto_equipo' => null,
                    'id_equipo' => $equipo->id_equipo,
                    'id_modelo' => (int) $validated['id_modelo'],
                ]);
            }

            $resumen = $stockInicial > 0
                ? "Equipo {$equipo->codigo} ({$equipo->nombre}) creado con {$stockInicial} unidad(es) inicial(es)."
                : "Equipo {$equipo->codigo} ({$equipo->nombre}) creado.";

            BitacoraService::registrar(
                modulo: 'Equipos',
                accion: 'crear',
                entidad: 'equipos',
                idEntidad: $equipo->id_equipo,
                descripcionResumen: $resumen,
            );

            return $equipo;
        });

        $msg = $stockInicial > 0
            ? "Equipo {$equipo->codigo} creado con {$stockInicial} unidad(es) disponible(s)."
            : "Equipo {$equipo->codigo} creado correctamente.";

        return back()->with('success', $msg);
    }

    public function update(Request $request, Equipo $equipo): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string'],
            'id_categ' => ['required', 'integer', 'exists:categorias,id_categ'],
            'id_modelo' => ['nullable', 'integer', 'exists:modelos,id_modelo'],
            'stock_adicional' => ['nullable', 'integer', 'min:0', 'max:200'],
            'actualizar_modelo_unidades' => ['nullable', 'boolean'],
            'foto_equipo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'foto_equipo.mimes' => 'Formatos permitidos: JPG, JPEG, PNG o WEBP.',
            'foto_equipo.max' => 'La imagen no debe superar los 3 MB.',
            'stock_adicional.integer' => 'Las unidades adicionales deben ser un número entero.',
            'stock_adicional.min' => 'Las unidades adicionales no pueden ser negativas.',
            'stock_adicional.max' => 'El máximo de unidades adicionales por edición es de 200.',
        ]);

        $stockAdicional = (int) ($validated['stock_adicional'] ?? 0);
        if ($stockAdicional > 0 && empty($validated['id_modelo'])) {
            return back()
                ->withErrors(['id_modelo' => 'Selecciona una marca y un modelo para añadir nuevas unidades.'])
                ->withInput();
        }

        $fotoPath = $equipo->foto_equipo;
        if ($request->hasFile('foto_equipo')) {
            if ($fotoPath && Storage::disk('public')->exists($fotoPath)) {
                Storage::disk('public')->delete($fotoPath);
            }
            $fotoPath = $request->file('foto_equipo')->store('equipos', 'public');
        }

        DB::transaction(function () use ($equipo, $validated, $fotoPath, $stockAdicional) {
            $equipo->update([
                'nombre' => trim($validated['nombre']),
                'descripcion' => $validated['descripcion'] ?? null,
                'id_categ' => $validated['id_categ'],
                'foto_equipo' => $fotoPath,
            ]);

            if (! empty($validated['actualizar_modelo_unidades']) && ! empty($validated['id_modelo'])) {
                EquipoDetallado::where('id_equipo', $equipo->id_equipo)
                    ->update(['id_modelo' => (int) $validated['id_modelo']]);
            }

            for ($i = 1; $i <= $stockAdicional; $i++) {
                $codigoUnidad = CredentialService::generarCodigoUnidad($equipo);
                EquipoDetallado::create([
                    'codigo' => $codigoUnidad,
                    'num_serie' => 'SN-' . $codigoUnidad,
                    'est_disponib' => 'Disponible',
                    'foto_equipo' => null,
                    'id_equipo' => $equipo->id_equipo,
                    'id_modelo' => (int) $validated['id_modelo'],
                ]);
            }

            $resumen = $stockAdicional > 0
                ? "Equipo {$equipo->codigo} ({$equipo->nombre}) actualizado con {$stockAdicional} unidad(es) adicional(es)."
                : "Equipo {$equipo->codigo} ({$equipo->nombre}) actualizado.";

            BitacoraService::registrar(
                modulo: 'Equipos',
                accion: 'editar',
                entidad: 'equipos',
                idEntidad: $equipo->id_equipo,
                descripcionResumen: $resumen,
            );
        });

        $msg = $stockAdicional > 0
            ? "Equipo {$equipo->codigo} actualizado y se añadieron {$stockAdicional} unidad(es) disponible(s)."
            : "Equipo {$equipo->codigo} actualizado correctamente.";

        return back()->with('success', $msg);
    }

    public function destroy(Equipo $equipo): RedirectResponse
    {
        try {
            $codigo = $equipo->codigo;
            $id = $equipo->id_equipo;
            $fotoPath = $equipo->foto_equipo;

            $equipo->delete();

            if ($fotoPath && Storage::disk('public')->exists($fotoPath)) {
                Storage::disk('public')->delete($fotoPath);
            }

            BitacoraService::registrar(
                modulo: 'Equipos',
                accion: 'eliminar',
                entidad: 'equipos',
                idEntidad: $id,
                descripcionResumen: "Equipo {$codigo} eliminado.",
            );

            return redirect()->route('equipos.index')
                ->with('success', "Equipo {$codigo} eliminado correctamente.");
        } catch (QueryException) {
            return back()->with('error', 'No se puede eliminar este equipo porque tiene unidades físicas o préstamos vinculados.');
        }
    }
}
