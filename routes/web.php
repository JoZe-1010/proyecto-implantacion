<?php

use App\Http\Controllers\AuditoriaDevolucionController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\ForcePasswordChangeController;
use App\Http\Controllers\BitacoraController;
use App\Http\Controllers\CategoriaController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EquipoController;
use App\Http\Controllers\EquipoDetalladoController;
use App\Http\Controllers\MantenimientoController;
use App\Http\Controllers\MarcaController;
use App\Http\Controllers\ModeloController;
use App\Http\Controllers\PerfilController;
use App\Http\Controllers\PrestamoController;
use App\Http\Controllers\RespaldoController;
use App\Http\Controllers\UsuarioController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
})->name('home');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');
});

Route::middleware(['auth', 'no.cache'])->group(function () {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');

    Route::get('/password/change-required', [ForcePasswordChangeController::class, 'show'])
        ->name('password.change-required');
    Route::put('/password/change-required', [ForcePasswordChangeController::class, 'update'])
        ->name('password.change-required.update');

    Route::middleware(['password.changed'])->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->middleware('permission:dashboard.ver')
            ->name('dashboard');

        // Usuarios y permisos granulares (Spatie)
        Route::get('/usuarios', [UsuarioController::class, 'index'])
            ->middleware('permission:usuarios.ver')
            ->name('usuarios.index');
        Route::post('/usuarios', [UsuarioController::class, 'store'])
            ->middleware('permission:usuarios.crear')
            ->name('usuarios.store');
        Route::put('/usuarios/{usuario}', [UsuarioController::class, 'update'])
            ->middleware('permission:usuarios.editar')
            ->name('usuarios.update');
        Route::put('/usuarios/{usuario}/permisos', [UsuarioController::class, 'updatePermisos'])
            ->middleware('permission:usuarios.permisos')
            ->name('usuarios.permisos');
        Route::patch('/usuarios/{usuario}/estado', [UsuarioController::class, 'toggleEstado'])
            ->middleware('permission:usuarios.editar')
            ->name('usuarios.estado');
        Route::delete('/usuarios/{usuario}', [UsuarioController::class, 'destroy'])
            ->middleware('permission:usuarios.eliminar')
            ->name('usuarios.destroy');

        // Catálogo: Categorías
        Route::get('/categorias', [CategoriaController::class, 'index'])
            ->middleware('permission:categorias.ver')
            ->name('categorias.index');
        Route::post('/categorias', [CategoriaController::class, 'store'])
            ->middleware('permission:categorias.crear')
            ->name('categorias.store');
        Route::put('/categorias/{categoria}', [CategoriaController::class, 'update'])
            ->middleware('permission:categorias.editar')
            ->name('categorias.update');
        Route::delete('/categorias/{categoria}', [CategoriaController::class, 'destroy'])
            ->middleware('permission:categorias.eliminar')
            ->name('categorias.destroy');

        // Catálogo: Marcas
        Route::get('/marcas', [MarcaController::class, 'index'])
            ->middleware('permission:marcas.ver')
            ->name('marcas.index');
        Route::post('/marcas', [MarcaController::class, 'store'])
            ->middleware('permission:marcas.crear')
            ->name('marcas.store');
        Route::put('/marcas/{marca}', [MarcaController::class, 'update'])
            ->middleware('permission:marcas.editar')
            ->name('marcas.update');
        Route::delete('/marcas/{marca}', [MarcaController::class, 'destroy'])
            ->middleware('permission:marcas.eliminar')
            ->name('marcas.destroy');

        // Catálogo: Modelos
        Route::get('/modelos', [ModeloController::class, 'index'])
            ->middleware('permission:modelos.ver')
            ->name('modelos.index');
        Route::post('/modelos', [ModeloController::class, 'store'])
            ->middleware('permission:modelos.crear')
            ->name('modelos.store');
        Route::put('/modelos/{modelo}', [ModeloController::class, 'update'])
            ->middleware('permission:modelos.editar')
            ->name('modelos.update');
        Route::delete('/modelos/{modelo}', [ModeloController::class, 'destroy'])
            ->middleware('permission:modelos.eliminar')
            ->name('modelos.destroy');

        // Inventario: Equipos y Unidades físicas
        Route::get('/equipos', [EquipoController::class, 'index'])
            ->middleware('permission:equipos.ver')
            ->name('equipos.index');
        Route::get('/equipos/{equipo}', [EquipoController::class, 'show'])
            ->middleware('permission:equipos.ver')
            ->name('equipos.show');
        Route::post('/equipos', [EquipoController::class, 'store'])
            ->middleware('permission:equipos.crear')
            ->name('equipos.store');
        Route::put('/equipos/{equipo}', [EquipoController::class, 'update'])
            ->middleware('permission:equipos.editar')
            ->name('equipos.update');
        Route::delete('/equipos/{equipo}', [EquipoController::class, 'destroy'])
            ->middleware('permission:equipos.eliminar')
            ->name('equipos.destroy');

        Route::post('/equipos-detallados', [EquipoDetalladoController::class, 'store'])
            ->middleware('permission:equipos.crear')
            ->name('equipos-detallados.store');
        Route::put('/equipos-detallados/{equipos_detallado}', [EquipoDetalladoController::class, 'update'])
            ->middleware('permission:equipos.editar')
            ->name('equipos-detallados.update');
        Route::delete('/equipos-detallados/{equipos_detallado}', [EquipoDetalladoController::class, 'destroy'])
            ->middleware('permission:equipos.eliminar')
            ->name('equipos-detallados.destroy');

        // Mantenimiento de unidades físicas
        Route::get('/mantenimiento', [MantenimientoController::class, 'index'])
            ->middleware('permission:mantenimiento.ver')
            ->name('mantenimiento.index');
        Route::post('/mantenimiento/{equipos_detallado}/resolver', [MantenimientoController::class, 'resolver'])
            ->middleware('permission:mantenimiento.resolver')
            ->name('mantenimiento.resolver');

        // Préstamos — Proceso A (solicitud, aprobación y rechazo)
        Route::get('/prestamos', [PrestamoController::class, 'index'])
            ->middleware('permission:prestamos.ver_todos')
            ->name('prestamos.index');
        Route::get('/prestamos/mis-solicitudes', [PrestamoController::class, 'misSolicitudes'])
            ->middleware('permission:prestamos.ver_propios')
            ->name('prestamos.mis-solicitudes');
        Route::get('/prestamos/solicitar', [PrestamoController::class, 'create'])
            ->middleware('permission:prestamos.solicitar')
            ->name('prestamos.create');
        Route::post('/prestamos', [PrestamoController::class, 'store'])
            ->middleware('permission:prestamos.solicitar')
            ->name('prestamos.store');
        Route::get('/prestamos/{prestamo}', [PrestamoController::class, 'show'])
            ->name('prestamos.show');
        Route::post('/prestamos/{prestamo}/aprobar', [PrestamoController::class, 'aprobar'])
            ->middleware('permission:prestamos.aprobar')
            ->name('prestamos.aprobar');
        Route::post('/prestamos/{prestamo}/rechazar', [PrestamoController::class, 'rechazar'])
            ->middleware('permission:prestamos.rechazar')
            ->name('prestamos.rechazar');

        // Entregas y devoluciones — Proceso B (auditoría individual)
        Route::post('/prestamos/{prestamo}/entregar', [AuditoriaDevolucionController::class, 'entregar'])
            ->middleware('permission:prestamos.entregar')
            ->name('prestamos.entregar');
        Route::post('/detalle-prestamos/{detalle}/auditar', [AuditoriaDevolucionController::class, 'auditar'])
            ->middleware('permission:auditorias.registrar')
            ->name('detalle-prestamos.auditar');

        // Perfil personal
        Route::get('/perfil', [PerfilController::class, 'index'])
            ->middleware('permission:perfil.gestionar')
            ->name('perfil.index');
        Route::put('/perfil/foto', [PerfilController::class, 'updateFoto'])
            ->middleware('permission:perfil.gestionar')
            ->name('perfil.foto');
        Route::put('/perfil/password', [PerfilController::class, 'updatePassword'])
            ->middleware('permission:perfil.gestionar')
            ->name('perfil.password');

        // Bitácora global de movimientos
        Route::get('/bitacora', [BitacoraController::class, 'index'])
            ->middleware('permission:bitacora.ver_global')
            ->name('bitacora.index');

        // Respaldos SQL
        Route::get('/respaldos', [RespaldoController::class, 'index'])
            ->middleware('permission:respaldos.ver')
            ->name('respaldos.index');
        Route::post('/respaldos', [RespaldoController::class, 'store'])
            ->middleware('permission:respaldos.generar')
            ->name('respaldos.store');
        Route::get('/respaldos/{respaldo}/descargar', [RespaldoController::class, 'download'])
            ->middleware('permission:respaldos.descargar')
            ->name('respaldos.descargar');
    });
});
