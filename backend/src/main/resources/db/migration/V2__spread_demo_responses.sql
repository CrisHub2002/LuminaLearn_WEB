-- Lumina Learn: distribuye los 21 registros demo en los últimos 7 días.
-- La API sella created_at al crear; esta migración corrige una sola vez
-- los datos ya cargados para que el ritmo semanal y la racha sean visibles.

WITH ranked AS (
    SELECT id,
           row_number() OVER (PARTITION BY alias ORDER BY id) AS position
    FROM exercise_responses
    WHERE alias IN ('luna_42', 'mateo_07', 'sofia_19')
)
UPDATE exercise_responses AS response
SET created_at = (CURRENT_DATE - make_interval(days => (7 - ranked.position)::int)) + INTERVAL '15 hours'
FROM ranked
WHERE response.id = ranked.id
  AND ranked.position BETWEEN 1 AND 7;
