# practice-session Delta

## ADDED Requirements

### Requirement: Inicio contextual desde la ruta o el coach

La sesión SHALL aceptar un tema foco y un alias provenientes de la ruta de aprendizaje o del coach
simulado sin alterar la secuencia adaptativa de cinco ejercicios ni el contrato de `sessionId`.

#### Scenario: Inicio desde una asignatura

- **WHEN** la ruta emite una asignatura con tema `Fracciones` y el alias `luna_42`
- **THEN** la sesión inicia en el paso 1 de 5, usa `Fracciones` como tema foco y conserva `luna_42`

#### Scenario: Inicio desde el coach

- **WHEN** el coach emite el tema `Álgebra` después de mostrar el resultado
- **THEN** la sesión inicia con `Álgebra` como tema foco y registra los intentos con `sessionId`

#### Scenario: Sin alias disponible

- **WHEN** no hay un alias activo al iniciar desde la ruta o el coach
- **THEN** la sesión mantiene su validación de alias y no inventa un estudiante
