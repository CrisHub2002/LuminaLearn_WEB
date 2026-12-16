-- Lumina Learn: identificador opcional de sesión de práctica.
-- Los intentos manuales y los registros existentes quedan con session_id nulo.
-- El esquema lo controla Flyway; no usar ddl-auto=update.

ALTER TABLE exercise_responses
    ADD COLUMN session_id VARCHAR(36);

CREATE INDEX idx_exercise_responses_session_id
    ON exercise_responses (session_id);
