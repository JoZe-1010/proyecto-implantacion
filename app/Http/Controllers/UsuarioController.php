<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\Usuario;
use App\Services\BitacoraService;
use App\Services\CredentialService;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;

class UsuarioController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $rolFilter = trim((string) $request->query('rol', ''));

        $usuarios = Usuario::query()
            ->with(['rol', 'permissions'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('codigo', 'like', "%{$search}%")
                        ->orWhere('nombre', 'like', "%{$search}%")
                        ->orWhere('apellido', 'like', "%{$search}%")
                        ->orWhere('cedula', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($rolFilter !== '', function ($query) use ($rolFilter) {
                $query->whereHas('rol', fn ($q) => $q->where('nombre', $rolFilter));
            })
            ->orderByDesc('id_usuario')
            ->get()
            ->map(fn (Usuario $u) => [
                'id_usuario' => $u->id_usuario,
                'codigo' => $u->codigo,
                'nombre' => $u->nombre,
                'apellido' => $u->apellido,
                'cedula' => $u->cedula,
                'email' => $u->email,
                'activo' => $u->activo,
                'must_change_password' => $u->must_change_password,
                'foto_perfil' => $u->foto_perfil,
                'id_rol' => $u->id_rol,
                'rol' => $u->rol?->nombre,
                'permisos_directos' => $u->permissions->pluck('name')->values(),
                'permisos_efectivos' => $u->getAllPermissions()->pluck('name')->values(),
            ]);

        $roles = Role::orderBy('id_rol')
            ->with('permissions:id,name')
            ->get()
            ->map(fn (Role $r) => [
                'id_rol' => $r->id_rol,
                'nombre' => $r->nombre,
                'descripcion' => $r->descripcion,
                'permisos' => $r->permissions->pluck('name')->values(),
            ]);

        $permisos = Permission::orderBy('name')->pluck('name')->values();

        return Inertia::render('Usuarios/Index', [
            'usuarios' => $usuarios,
            'roles' => $roles,
            'permisos' => $permisos,
            'filters' => [
                'search' => $search,
                'rol' => $rolFilter,
            ],
            'tempCredential' => $request->session()->get('temp_credential'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'regex:/^[\pL\s\'-]+$/u'],
            'apellido' => ['required', 'string', 'max:100', 'regex:/^[\pL\s\'-]+$/u'],
            'cedula' => ['required', 'string', 'max:20', 'regex:/^\d{5,20}$/', 'unique:usuarios,cedula'],
            'email' => ['required', 'email:rfc', 'max:150', 'unique:usuarios,email'],
            'id_rol' => ['required', 'integer', 'exists:roles,id_rol'],
            'permisos' => ['nullable', 'array'],
            'permisos.*' => ['string', 'exists:permissions,name'],
        ], [
            'nombre.regex' => 'El nombre solo debe contener letras y espacios.',
            'apellido.regex' => 'El apellido solo debe contener letras y espacios.',
            'cedula.regex' => 'La cédula debe contener solo dígitos numéricos (sin V-, E-, espacios ni puntos).',
            'cedula.unique' => 'Ya existe un usuario registrado con esa cédula.',
            'email.unique' => 'Ya existe un usuario registrado con ese correo.',
        ]);

        $rol = Role::findOrFail($validated['id_rol']);
        $codigo = CredentialService::generarCodigoUsuario();
        $tempPassword = CredentialService::generarPasswordTemporal();

        $usuario = Usuario::create([
            'codigo' => $codigo,
            'nombre' => trim($validated['nombre']),
            'apellido' => trim($validated['apellido']),
            'cedula' => $validated['cedula'],
            'email' => strtolower(trim($validated['email'])),
            'password' => $tempPassword,
            'must_change_password' => true,
            'activo' => true,
            'id_rol' => $rol->id_rol,
        ]);

        $usuario->syncRoles([$rol]);

        if (! empty($validated['permisos'])) {
            $rolePerms = $rol->permissions->pluck('name')->all();
            $extras = array_values(array_diff($validated['permisos'], $rolePerms));
            $usuario->syncPermissions($extras);
        }

        BitacoraService::registrar(
            modulo: 'Usuarios',
            accion: 'crear',
            entidad: 'usuarios',
            idEntidad: $usuario->id_usuario,
            descripcionResumen: "Usuario {$usuario->codigo} ({$usuario->nombre} {$usuario->apellido}, CI {$usuario->cedula}) creado con rol {$rol->nombre}.",
        );

        return redirect()->route('usuarios.index')
            ->with('success', "Usuario {$usuario->codigo} creado correctamente.")
            ->with('temp_credential', [
                'codigo' => $usuario->codigo,
                'nombre' => "{$usuario->nombre} {$usuario->apellido}",
                'cedula' => $usuario->cedula,
                'password' => $tempPassword,
            ]);
    }

    public function update(Request $request, Usuario $usuario): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:100', 'regex:/^[\pL\s\'-]+$/u'],
            'apellido' => ['required', 'string', 'max:100', 'regex:/^[\pL\s\'-]+$/u'],
            'cedula' => [
                'required',
                'string',
                'max:20',
                'regex:/^\d{5,20}$/',
                Rule::unique('usuarios', 'cedula')->ignore($usuario->id_usuario, 'id_usuario'),
            ],
            'email' => [
                'required',
                'email:rfc',
                'max:150',
                Rule::unique('usuarios', 'email')->ignore($usuario->id_usuario, 'id_usuario'),
            ],
            'id_rol' => ['required', 'integer', 'exists:roles,id_rol'],
        ], [
            'nombre.regex' => 'El nombre solo debe contener letras y espacios.',
            'apellido.regex' => 'El apellido solo debe contener letras y espacios.',
            'cedula.regex' => 'La cédula debe contener solo dígitos numéricos (sin V-, E-, espacios ni puntos).',
        ]);

        $rol = Role::findOrFail($validated['id_rol']);

        $usuario->update([
            'nombre' => trim($validated['nombre']),
            'apellido' => trim($validated['apellido']),
            'cedula' => $validated['cedula'],
            'email' => strtolower(trim($validated['email'])),
            'id_rol' => $rol->id_rol,
        ]);

        $usuario->syncRoles([$rol]);

        BitacoraService::registrar(
            modulo: 'Usuarios',
            accion: 'editar',
            entidad: 'usuarios',
            idEntidad: $usuario->id_usuario,
            descripcionResumen: "Usuario {$usuario->codigo} ({$usuario->nombre} {$usuario->apellido}) actualizado.",
        );

        return redirect()->route('usuarios.index')
            ->with('success', "Usuario {$usuario->codigo} actualizado correctamente.");
    }

    public function updatePermisos(Request $request, Usuario $usuario): RedirectResponse
    {
        $validated = $request->validate([
            'permisos' => ['nullable', 'array'],
            'permisos.*' => ['string', 'exists:permissions,name'],
        ]);

        $rol = $usuario->rol;
        $rolePerms = $rol ? $rol->permissions->pluck('name')->all() : [];
        $seleccionados = $validated['permisos'] ?? [];
        $extras = array_values(array_diff($seleccionados, $rolePerms));

        $usuario->syncPermissions($extras);

        BitacoraService::registrar(
            modulo: 'Usuarios',
            accion: 'permisos',
            entidad: 'usuarios',
            idEntidad: $usuario->id_usuario,
            descripcionResumen: "Permisos directos actualizados para {$usuario->codigo} (" . count($extras) . " adicionales al rol).",
        );

        return redirect()->route('usuarios.index')
            ->with('success', "Permisos actualizados para {$usuario->codigo}.");
    }

    public function toggleEstado(Request $request, Usuario $usuario): RedirectResponse
    {
        if ($request->user()->id_usuario === $usuario->id_usuario) {
            return back()->with('error', 'No puedes desactivar tu propia cuenta.');
        }

        $usuario->update(['activo' => ! $usuario->activo]);
        $estadoTexto = $usuario->activo ? 'activado' : 'desactivado';

        BitacoraService::registrar(
            modulo: 'Usuarios',
            accion: $usuario->activo ? 'activar' : 'desactivar',
            entidad: 'usuarios',
            idEntidad: $usuario->id_usuario,
            descripcionResumen: "Usuario {$usuario->codigo} {$estadoTexto}.",
        );

        return redirect()->route('usuarios.index')
            ->with('success', "Usuario {$usuario->codigo} {$estadoTexto} correctamente.");
    }

    public function destroy(Request $request, Usuario $usuario): RedirectResponse
    {
        if ($request->user()->id_usuario === $usuario->id_usuario) {
            return back()->with('error', 'No puedes eliminar tu propia cuenta.');
        }

        try {
            $codigo = $usuario->codigo;
            $id = $usuario->id_usuario;
            $usuario->delete();

            BitacoraService::registrar(
                modulo: 'Usuarios',
                accion: 'eliminar',
                entidad: 'usuarios',
                idEntidad: $id,
                descripcionResumen: "Usuario {$codigo} eliminado del sistema.",
            );

            return redirect()->route('usuarios.index')
                ->with('success', "Usuario {$codigo} eliminado correctamente.");
        } catch (QueryException) {
            return back()->with('error', 'No es posible eliminar este usuario porque tiene registros vinculados (préstamos, auditorías o respaldos). Puedes desactivarlo en su lugar.');
        }
    }
}
