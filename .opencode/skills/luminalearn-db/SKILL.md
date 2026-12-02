---
name: luminalearn-db
description: Convenciones de PostgreSQL y Flyway para Lumina Learn. Úsala para crear o revisar la tabla exercise_responses, escribir consultas de verificación de indicadores y preparar migraciones.
---

# Base de datos de Lumina Learn

## Cuándo usar esta skill

- Crear o modificar la tabla `exercise_responses`.
- Escribir consultas para verificar el total, el porcentaje de aciertos o el tiempo medio.
- Revisar una migración Flyway.
- Validar que una consulta no expone datos personales.

## Modelo

Tabla `exercise_responses`:

- `id` BIGSERIAL, clave primaria.
- `alias` VARCHAR(40), obligatorio.
- `topic` VARCHAR(80), obligatorio.
- `statement` TEXT, obligatorio.
- `answer` TEXT, obligatorio.
- `time_seconds` INTEGER, obligatorio, `CHECK (time_seconds >= 0)`.
- `frequent_error` VARCHAR(160), opcional.
- `mastered_topics` VARCHAR(240), opcional.
- `learning_style` VARCHAR(40), opcional.
- `correct` BOOLEAN, obligatorio, por defecto `false`.
- `created_at` TIMESTAMPTZ, obligatorio, por defecto `now()`.

## Reglas

- No guardar nombres reales, correos ni datos de menores. Usar alias.
- Las migraciones van en `backend/src/main/resources/db/migration`.
- El nombre de la migración sigue `Vn__descripcion.sql`.
- No usar `ddl-auto=update`; el esquema lo controla Flyway.
- No borrar columnas en una migración ya aplicada. Crear una migración nueva.
- Las consultas de verificación usan `count(*)`, `avg(time_seconds)` y la suma de `correct`.
- No concatenar valores en SQL. Usar parámetros.

## Consultas de referencia

Estas consultas son de verificación: el frontend calcula los indicadores y la aplicación no las ejecuta en runtime.

- Total: `select count(*) from exercise_responses;`
- Aciertos: `select count(*) filter (where correct) from exercise_responses;`
- Tiempo medio: `select coalesce(avg(time_seconds), 0) from exercise_responses;`
- Temas con más respuestas incorrectas: `select topic, count(*) from exercise_responses where not correct group by topic order by count(*) desc;`
- Errores frecuentes: `select frequent_error, count(*) from exercise_responses where frequent_error is not null group by frequent_error order by count(*) desc;`

## Checklist

- [ ] La tabla y las columnas coinciden con la entidad.
- [ ] La migración tiene versión y descripción.
- [ ] La consulta no usa datos personales.
- [ ] La consulta se probó contra PostgreSQL.
- [ ] Las consultas de verificación coinciden con los indicadores del frontend.
