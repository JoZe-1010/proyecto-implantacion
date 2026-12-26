<?php

namespace Database\Seeders;

use App\Models\Categoria;
use App\Models\Equipo;
use App\Models\EquipoDetallado;
use App\Models\Marca;
use App\Models\Modelo;
use Illuminate\Database\Seeder;

class CatalogoSeeder extends Seeder
{
    public function run(): void
    {
        $catComputo = Categoria::firstOrCreate(
            ['nombre' => 'Cómputo'],
            ['descripcion' => 'Equipos portátiles, estaciones de trabajo y periféricos de laboratorio.']
        );
        $catMedicion = Categoria::firstOrCreate(
            ['nombre' => 'Medición Electrónica'],
            ['descripcion' => 'Osciloscopios, multímetros y fuentes reguladas.']
        );
        $catProyeccion = Categoria::firstOrCreate(
            ['nombre' => 'Audiovisual'],
            ['descripcion' => 'Proyectores, cámaras y kits de presentación.']
        );

        $marcaLenovo = Marca::firstOrCreate(['nombre' => 'Lenovo'], ['pais_orig' => 'China']);
        $marcaFluke = Marca::firstOrCreate(['nombre' => 'Fluke'], ['pais_orig' => 'Estados Unidos']);
        $marcaEpson = Marca::firstOrCreate(['nombre' => 'Epson'], ['pais_orig' => 'Japón']);

        $modThinkPad = Modelo::firstOrCreate(
            ['nombre' => 'ThinkPad E14 Gen 5', 'id_marca' => $marcaLenovo->id_marca],
            ['especificac' => 'Intel Core i5, 16 GB RAM, 512 GB SSD, pantalla 14" FHD']
        );
        $modFluke = Modelo::firstOrCreate(
            ['nombre' => 'Fluke 117', 'id_marca' => $marcaFluke->id_marca],
            ['especificac' => 'Multímetro digital True-RMS con detección VoltAlert']
        );
        $modEpson = Modelo::firstOrCreate(
            ['nombre' => 'PowerLite E20', 'id_marca' => $marcaEpson->id_marca],
            ['especificac' => '3400 lúmenes, HDMI, resolución XGA 3LCD']
        );

        $eqLaptop = Equipo::firstOrCreate(
            ['codigo' => 'EQP-001'],
            [
                'nombre' => 'Laptop de Laboratorio',
                'descripcion' => 'Equipo portátil para prácticas de programación, redes y bases de datos.',
                'id_categ' => $catComputo->id_categ,
            ]
        );
        $eqMultimetro = Equipo::firstOrCreate(
            ['codigo' => 'EQP-002'],
            [
                'nombre' => 'Multímetro Digital',
                'descripcion' => 'Instrumento de medición para prácticas de electrónica y electricidad.',
                'id_categ' => $catMedicion->id_categ,
            ]
        );
        $eqProyector = Equipo::firstOrCreate(
            ['codigo' => 'EQP-003'],
            [
                'nombre' => 'Proyector Institucional',
                'descripcion' => 'Proyector portátil para defensas académicas y clases magistrales.',
                'id_categ' => $catProyeccion->id_categ,
            ]
        );

        $unidades = [
            ['codigo' => 'EQP-001-01', 'num_serie' => 'LEN-E14-2026-0001', 'est_disponib' => 'Disponible', 'id_equipo' => $eqLaptop->id_equipo, 'id_modelo' => $modThinkPad->id_modelo],
            ['codigo' => 'EQP-001-02', 'num_serie' => 'LEN-E14-2026-0002', 'est_disponib' => 'Disponible', 'id_equipo' => $eqLaptop->id_equipo, 'id_modelo' => $modThinkPad->id_modelo],
            ['codigo' => 'EQP-002-01', 'num_serie' => 'FLK-117-2026-0001', 'est_disponib' => 'Disponible', 'id_equipo' => $eqMultimetro->id_equipo, 'id_modelo' => $modFluke->id_modelo],
            ['codigo' => 'EQP-002-02', 'num_serie' => 'FLK-117-2026-0002', 'est_disponib' => 'Disponible', 'id_equipo' => $eqMultimetro->id_equipo, 'id_modelo' => $modFluke->id_modelo],
            ['codigo' => 'EQP-003-01', 'num_serie' => 'EPS-E20-2026-0001', 'est_disponib' => 'Disponible', 'id_equipo' => $eqProyector->id_equipo, 'id_modelo' => $modEpson->id_modelo],
        ];

        foreach ($unidades as $unidad) {
            EquipoDetallado::firstOrCreate(['codigo' => $unidad['codigo']], $unidad);
        }
    }
}
