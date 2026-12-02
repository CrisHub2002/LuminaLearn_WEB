-- Indicadores de Lumina Learn.
-- Consultas de verificación manual: el frontend calcula los indicadores y la
-- aplicación no las ejecuta en runtime. Solo devuelven agregados, sin datos
-- personales.

-- Porcentaje de aciertos global.
-- Devuelve 0 cuando todavía no hay respuestas registradas.
SELECT
    count(*)                                              AS total_responses,
    count(*) FILTER (WHERE correct)                       AS correct_responses,
    count(*) FILTER (WHERE NOT correct)                   AS incorrect_responses,
    coalesce(
        round(
            100.0 * count(*) FILTER (WHERE correct) / NULLIF(count(*), 0),
            2
        ),
        0
    )                                                     AS success_rate
FROM exercise_responses;

-- Porcentaje de aciertos por tema, de menor a mayor.
SELECT
    topic,
    count(*)                                              AS total_responses,
    count(*) FILTER (WHERE correct)                       AS correct_responses,
    round(
        100.0 * count(*) FILTER (WHERE correct) / NULLIF(count(*), 0),
        2
    )                                                     AS success_rate
FROM exercise_responses
GROUP BY topic
ORDER BY success_rate, topic;
