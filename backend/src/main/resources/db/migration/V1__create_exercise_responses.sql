-- Lumina Learn: tabla de respuestas de práctica.
-- El esquema lo controla Flyway; no usar ddl-auto=update.
-- Solo se guardan alias, nunca nombres reales, correos ni datos de menores.

CREATE TABLE exercise_responses (
    id              BIGSERIAL PRIMARY KEY,
    alias           VARCHAR(40)  NOT NULL,
    topic           VARCHAR(80)  NOT NULL,
    statement       TEXT         NOT NULL,
    answer          TEXT         NOT NULL,
    time_seconds    INTEGER      NOT NULL CHECK (time_seconds >= 0),
    frequent_error  VARCHAR(160),
    mastered_topics VARCHAR(240),
    learning_style  VARCHAR(40),
    correct         BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);
