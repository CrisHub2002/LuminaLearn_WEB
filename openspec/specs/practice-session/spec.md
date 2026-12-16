# practice-session Specification

## Purpose

Permitir que un estudiante complete una sesión corta de ejercicios adaptativos y registre cada intento bajo un mismo identificador para revisar el desempeño de la sesión completa.

## Requirements

### Requirement: Inicio de una sesión

El sistema SHALL permitir iniciar una sesión con un alias válido y un tema foco, y SHALL generar un identificador de sesión único antes del primer intento.

#### Scenario: Inicio con alias y tema foco

- **WHEN** el estudiante escribe un alias válido y pulsa «Iniciar sesión»
- **THEN** el sistema muestra el primer ejercicio, el progreso «1 de 5» y el tema foco elegido

#### Scenario: Inicio sin historial previo

- **WHEN** el estudiante inicia una sesión sin respuestas registradas
- **THEN** el sistema selecciona un ejercicio del banco sin exigir un diagnóstico previo

#### Scenario: Alias inválido

- **WHEN** el alias contiene un correo, espacios o supera los 40 caracteres
- **THEN** el sistema impide iniciar la sesión y muestra el error de validación correspondiente

### Requirement: Secuencia adaptativa de cinco ejercicios

La sesión SHALL contener cinco ejercicios y SHALL elegir el siguiente ejercicio de forma determinista: después de un error mantiene el tema y reduce o conserva la dificultad; después de un acierto avanza al siguiente tema de la cola de repaso.

#### Scenario: Error mantiene el tema

- **WHEN** el estudiante responde incorrectamente un ejercicio de dificultad media
- **THEN** el siguiente ejercicio pertenece al mismo tema y tiene dificultad fácil o media

#### Scenario: Acierto avanza de tema

- **WHEN** el estudiante responde correctamente y quedan temas en la cola
- **THEN** el siguiente ejercicio usa el siguiente tema de la cola de repaso

#### Scenario: Sin ejercicios repetidos

- **WHEN** el estudiante avanza dentro de una sesión
- **THEN** el sistema no repite un ejercicio ya mostrado mientras exista otra opción disponible en el banco

### Requirement: Registro de intentos con sessionId

Cada intento de una sesión SHALL enviar `sessionId` en la solicitud de creación y la API SHALL persistir y devolver ese valor. El campo SHALL ser opcional para los registros manuales y para clientes anteriores.

#### Scenario: Intento asociado a la sesión

- **WHEN** el estudiante comprueba una respuesta de la sesión
- **THEN** la API guarda la respuesta con el mismo `sessionId` y el frontend recibe el registro creado

#### Scenario: Registro manual sin sesión

- **WHEN** se crea una respuesta sin `sessionId`
- **THEN** la API acepta la solicitud y devuelve `sessionId` con valor nulo

#### Scenario: Identificador inválido

- **WHEN** se envía un `sessionId` que no tiene formato UUID
- **THEN** la API responde 400 y no guarda el registro

### Requirement: Resumen de la sesión

Al responder el quinto ejercicio, el sistema SHALL mostrar un resumen con aciertos, porcentaje de aciertos, tiempo total y una acción para iniciar otra sesión o volver al plan.

#### Scenario: Cierre con cinco intentos

- **WHEN** el estudiante completa los cinco ejercicios
- **THEN** el resumen muestra 5 intentos, el número de aciertos, el porcentaje y el tiempo total de la sesión

#### Scenario: Práctica incompleta

- **WHEN** el estudiante abandona la sesión antes del quinto ejercicio
- **THEN** los intentos ya comprobados permanecen guardados y la sesión no muestra un resumen de cierre

### Requirement: Manejo de errores y reintento

Si falla el guardado de un intento, el sistema SHALL mostrar un mensaje de error, SHALL mantener el ejercicio y la respuesta seleccionada y SHALL permitir reintentar sin duplicar el registro.

#### Scenario: Error de red al guardar

- **WHEN** la API no responde al comprobar una respuesta
- **THEN** el sistema muestra un error comprensible y no avanza al siguiente ejercicio

#### Scenario: Reintento exitoso

- **WHEN** el estudiante reintenta después de un error de red y la API responde correctamente
- **THEN** el intento se guarda una sola vez y la sesión continúa

### Requirement: Privacidad y accesibilidad

La sesión SHALL usar solo alias, SHALL mantener los controles accesibles por teclado y SHALL anunciar el progreso, la retroalimentación y el resumen con regiones de estado adecuadas.

#### Scenario: Navegación por teclado

- **WHEN** el estudiante recorre la sesión con Tab y las teclas de opción
- **THEN** puede elegir una respuesta, comprobarla y avanzar sin usar el ratón

#### Scenario: Anuncio del resultado

- **WHEN** se registra una respuesta correcta o incorrecta
- **THEN** el resultado se anuncia en una región `aria-live` sin mover el foco de forma inesperada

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
