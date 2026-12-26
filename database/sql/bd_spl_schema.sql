-- =====================================================================
-- SPL - Sistema de Préstamo del Laboratorio
-- Esquema completo de base de datos: bd_spl
-- Motor: MySQL / MariaDB (InnoDB, utf8mb4_unicode_ci)
-- Listo para importar o revisar en phpMyAdmin
-- Nota: El error tipográfico `id_equilpo` del diagrama original fue
--       corregido a `id_equipo` en `detalle_prestamos`.
-- =====================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `bd_spl`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `bd_spl`;

-- ---------------------------------------------------------------------
-- 1. roles (integrada con spatie/laravel-permission)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `roles` (
  `id_rol` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(50) NOT NULL,
  `name` VARCHAR(125) NOT NULL,
  `guard_name` VARCHAR(125) NOT NULL DEFAULT 'web',
  `descripcion` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_rol`),
  UNIQUE KEY `roles_nombre_unique` (`nombre`),
  UNIQUE KEY `roles_name_guard_name_unique` (`name`, `guard_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. usuarios
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id_usuario` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `codigo` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(100) NOT NULL,
  `apellido` VARCHAR(100) NOT NULL,
  `cedula` VARCHAR(20) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `must_change_password` TINYINT(1) NOT NULL DEFAULT 1,
  `foto_perfil` VARCHAR(255) NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `id_rol` BIGINT UNSIGNED NOT NULL,
  `remember_token` VARCHAR(100) NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `usuarios_codigo_unique` (`codigo`),
  UNIQUE KEY `usuarios_cedula_unique` (`cedula`),
  UNIQUE KEY `usuarios_email_unique` (`email`),
  KEY `usuarios_id_rol_idx` (`id_rol`),
  KEY `usuarios_activo_idx` (`activo`),
  CONSTRAINT `usuarios_id_rol_fk`
    FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id_rol`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. categorias
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categorias` (
  `id_categ` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(100) NOT NULL,
  `descripcion` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_categ`),
  UNIQUE KEY `categorias_nombre_unique` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. marcas
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `marcas` (
  `id_marca` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(100) NOT NULL,
  `pais_orig` VARCHAR(100) NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_marca`),
  UNIQUE KEY `marcas_nombre_unique` (`nombre`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. modelos
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `modelos` (
  `id_modelo` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(100) NOT NULL,
  `especificac` TEXT NULL,
  `id_marca` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_modelo`),
  UNIQUE KEY `modelos_nombre_marca_unique` (`nombre`, `id_marca`),
  KEY `modelos_id_marca_idx` (`id_marca`),
  CONSTRAINT `modelos_id_marca_fk`
    FOREIGN KEY (`id_marca`) REFERENCES `marcas` (`id_marca`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. equipos (ficha general / tipo de equipo)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `equipos` (
  `id_equipo` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `codigo` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `descripcion` TEXT NULL,
  `foto_equipo` VARCHAR(255) NULL,
  `id_categ` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_equipo`),
  UNIQUE KEY `equipos_codigo_unique` (`codigo`),
  KEY `equipos_id_categ_idx` (`id_categ`),
  CONSTRAINT `equipos_id_categ_fk`
    FOREIGN KEY (`id_categ`) REFERENCES `categorias` (`id_categ`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 7. equipos_detallados (unidades físicas individuales)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `equipos_detallados` (
  `id_equipo_det` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `codigo` VARCHAR(30) NOT NULL,
  `num_serie` VARCHAR(100) NOT NULL,
  `est_disponib` ENUM('Disponible','Reservado','En uso','En mantenimiento') NOT NULL DEFAULT 'Disponible',
  `foto_equipo` VARCHAR(255) NULL,
  `id_equipo` BIGINT UNSIGNED NOT NULL,
  `id_modelo` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_equipo_det`),
  UNIQUE KEY `equipos_detallados_codigo_unique` (`codigo`),
  UNIQUE KEY `equipos_detallados_num_serie_unique` (`num_serie`),
  KEY `equipos_detallados_est_disponib_idx` (`est_disponib`),
  KEY `equipos_detallados_id_equipo_idx` (`id_equipo`),
  KEY `equipos_detallados_id_modelo_idx` (`id_modelo`),
  CONSTRAINT `equipos_detallados_id_equipo_fk`
    FOREIGN KEY (`id_equipo`) REFERENCES `equipos` (`id_equipo`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `equipos_detallados_id_modelo_fk`
    FOREIGN KEY (`id_modelo`) REFERENCES `modelos` (`id_modelo`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 8. prestamos
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `prestamos` (
  `id_prestamo` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `fecha_solic` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_inic` DATETIME NULL,
  `fecha_estimada_dev` DATETIME NOT NULL,
  `estado` ENUM('Pendiente','Aprobado','Rechazado','En curso','Finalizado','En revisión') NOT NULL DEFAULT 'Pendiente',
  `motivo_rechazo` TEXT NULL,
  `id_usuario` BIGINT UNSIGNED NOT NULL,
  `aprobado_por` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_prestamo`),
  KEY `prestamos_estado_idx` (`estado`),
  KEY `prestamos_fechas_idx` (`fecha_solic`, `fecha_estimada_dev`),
  KEY `prestamos_id_usuario_idx` (`id_usuario`),
  KEY `prestamos_aprobado_por_idx` (`aprobado_por`),
  CONSTRAINT `prestamos_id_usuario_fk`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `prestamos_aprobado_por_fk`
    FOREIGN KEY (`aprobado_por`) REFERENCES `usuarios` (`id_usuario`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 9. detalle_prestamos (corregido id_equilpo -> id_equipo)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `detalle_prestamos` (
  `id_detalle` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_prestamo` BIGINT UNSIGNED NOT NULL,
  `id_equipo` BIGINT UNSIGNED NOT NULL,
  `id_equipo_det` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_detalle`),
  UNIQUE KEY `detalle_prestamos_prestamo_unidad_unique` (`id_prestamo`, `id_equipo_det`),
  KEY `detalle_prestamos_id_equipo_idx` (`id_equipo`),
  KEY `detalle_prestamos_id_equipo_det_idx` (`id_equipo_det`),
  CONSTRAINT `detalle_prestamos_id_prestamo_fk`
    FOREIGN KEY (`id_prestamo`) REFERENCES `prestamos` (`id_prestamo`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `detalle_prestamos_id_equipo_fk`
    FOREIGN KEY (`id_equipo`) REFERENCES `equipos` (`id_equipo`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `detalle_prestamos_id_equipo_det_fk`
    FOREIGN KEY (`id_equipo_det`) REFERENCES `equipos_detallados` (`id_equipo_det`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 10. auditoria_devoluciones
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `auditoria_devoluciones` (
  `id_auditoria` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ubicacion` VARCHAR(150) NOT NULL,
  `fecha_dev` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `est_recepcion` ENUM('Óptimo','Con daños leves','Dañado') NOT NULL,
  `observaciones` TEXT NULL,
  `id_detalle` BIGINT UNSIGNED NOT NULL,
  `auditado_por` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id_auditoria`),
  UNIQUE KEY `auditoria_devoluciones_id_detalle_unique` (`id_detalle`),
  KEY `auditoria_devoluciones_est_recepcion_idx` (`est_recepcion`),
  KEY `auditoria_devoluciones_auditado_por_idx` (`auditado_por`),
  CONSTRAINT `auditoria_devoluciones_id_detalle_fk`
    FOREIGN KEY (`id_detalle`) REFERENCES `detalle_prestamos` (`id_detalle`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `auditoria_devoluciones_auditado_por_fk`
    FOREIGN KEY (`auditado_por`) REFERENCES `usuarios` (`id_usuario`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 11. bitacora_movimientos
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `bitacora_movimientos` (
  `id_bitacora` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_usuario` BIGINT UNSIGNED NULL,
  `modulo` VARCHAR(60) NOT NULL,
  `accion` VARCHAR(60) NOT NULL,
  `entidad` VARCHAR(80) NOT NULL,
  `id_entidad` BIGINT UNSIGNED NULL,
  `descripcion_resumen` TEXT NOT NULL,
  `ip_address` VARCHAR(45) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_bitacora`),
  KEY `bitacora_movimientos_id_usuario_idx` (`id_usuario`),
  KEY `bitacora_movimientos_modulo_accion_idx` (`modulo`, `accion`),
  KEY `bitacora_movimientos_created_at_idx` (`created_at`),
  CONSTRAINT `bitacora_movimientos_id_usuario_fk`
    FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 12. respaldos_bd
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `respaldos_bd` (
  `id_respaldo` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre_archivo` VARCHAR(150) NOT NULL,
  `ruta_servidor` VARCHAR(255) NOT NULL,
  `tamano_bytes` BIGINT UNSIGNED NOT NULL,
  `generado_por` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_respaldo`),
  UNIQUE KEY `respaldos_bd_nombre_archivo_unique` (`nombre_archivo`),
  KEY `respaldos_bd_generado_por_idx` (`generado_por`),
  CONSTRAINT `respaldos_bd_generado_por_fk`
    FOREIGN KEY (`generado_por`) REFERENCES `usuarios` (`id_usuario`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Tablas de Spatie Laravel Permission (compatibles con roles.id_rol)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `permissions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(125) NOT NULL,
  `guard_name` VARCHAR(125) NOT NULL DEFAULT 'web',
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permissions_name_guard_name_unique` (`name`, `guard_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `model_has_permissions` (
  `permission_id` BIGINT UNSIGNED NOT NULL,
  `model_type` VARCHAR(255) NOT NULL,
  `model_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`permission_id`, `model_id`, `model_type`),
  KEY `model_has_permissions_model_id_model_type_index` (`model_id`, `model_type`),
  CONSTRAINT `model_has_permissions_permission_id_foreign`
    FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `model_has_roles` (
  `role_id` BIGINT UNSIGNED NOT NULL,
  `model_type` VARCHAR(255) NOT NULL,
  `model_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`role_id`, `model_id`, `model_type`),
  KEY `model_has_roles_model_id_model_type_index` (`model_id`, `model_type`),
  CONSTRAINT `model_has_roles_role_id_foreign`
    FOREIGN KEY (`role_id`) REFERENCES `roles` (`id_rol`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `role_has_permissions` (
  `permission_id` BIGINT UNSIGNED NOT NULL,
  `role_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`permission_id`, `role_id`),
  CONSTRAINT `role_has_permissions_permission_id_foreign`
    FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`)
    ON DELETE CASCADE,
  CONSTRAINT `role_has_permissions_role_id_foreign`
    FOREIGN KEY (`role_id`) REFERENCES `roles` (`id_rol`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Tablas de soporte de Laravel (sesiones, caché, tokens y cola)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sessions` (
  `id` VARCHAR(255) NOT NULL,
  `user_id` BIGINT UNSIGNED NULL,
  `ip_address` VARCHAR(45) NULL,
  `user_agent` TEXT NULL,
  `payload` LONGTEXT NOT NULL,
  `last_activity` INT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cache` (
  `key` VARCHAR(255) NOT NULL,
  `value` MEDIUMTEXT NOT NULL,
  `expiration` INT NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cache_locks` (
  `key` VARCHAR(255) NOT NULL,
  `owner` VARCHAR(255) NOT NULL,
  `expiration` INT NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `personal_access_tokens` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tokenable_type` VARCHAR(255) NOT NULL,
  `tokenable_id` BIGINT UNSIGNED NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `token` VARCHAR(64) NOT NULL,
  `abilities` TEXT NULL,
  `last_used_at` TIMESTAMP NULL DEFAULT NULL,
  `expires_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`, `tokenable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
