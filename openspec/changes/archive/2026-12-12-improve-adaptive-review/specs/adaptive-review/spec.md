# Especificación: Plan de repaso adaptativo

## Purpose

Priorizar una cola de temas de repaso para que el estudiante sepa qué practicar primero, por qué y cómo iniciar una sesión desde la recomendación.

## ADDED Requirements

### Requirement: Cola priorizada y determinista

El sistema SHALL construir una cola de hasta tres temas con al menos un intento registrado. El orden SHALL ser determinista y SHALL usar como criterios principales la tasa de acierto ascendente, la tendencia ascendente, los intentos descendentes, el tiempo medio descendente y la última práctica más antigua.

#### Scenario: Varios temas pendientes

- **WHEN** existen cuatro temas con intentos y distinta tasa de acierto
- **THEN** la cola contiene como máximo tres temas y el de menor tasa aparece primero

#### Scenario: Empate de tasa de acierto

- **WHEN** dos temas tienen la misma tasa de acierto
- **THEN** el sistema aplica los desempates en el orden definido y produce siempre el mismo resultado

#### Scenario: Datos insuficientes

- **WHEN** no hay temas con intentos
- **THEN** la cola está vacía y la interfaz muestra un estado vacío con una acción para registrar la primera práctica

### Requirement: Justificación de cada elemento

Cada elemento de la cola SHALL incluir tema, prioridad, motivo, acción sugerida, meta, nivel de dominio, intentos, tasa de acierto y tendencia. La prioridad SHALL ser alta por debajo de 50% de acierto, media entre 50% y 79%, y baja desde 80%.

#### Scenario: Tema con prioridad alta

- **WHEN** un tema tiene 40% de acierto en tres intentos
- **THEN** su prioridad es alta y el motivo muestra el porcentaje, los intentos y la tendencia

#### Scenario: Tema consolidado

- **WHEN** un tema tiene 85% de acierto y al menos tres intentos
- **THEN** su prioridad es baja y la acción propone mantener el nivel con un ejercicio

### Requirement: Coherencia con el plan de hoy

El primer elemento de la cola SHALL coincidir con el tema foco del plan de hoy cuando exista al menos un tema comparable. El plan de hoy SHALL seguir disponible como resumen y no SHALL contradecir la prioridad de la cola.

#### Scenario: Tema foco compartido

- **WHEN** hay un tema con la tasa de acierto más baja
- **THEN** ese tema aparece primero en la cola y sigue siendo el tema foco del plan de hoy

#### Scenario: Sin temas comparables

- **WHEN** todos los temas tienen un solo intento
- **THEN** el plan de hoy mantiene su mensaje de confirmación y la cola muestra los temas disponibles sin inventar una comparación

### Requirement: Presentación y acción desde la cola

La interfaz SHALL mostrar la cola con el primer tema destacado, la prioridad y el motivo visibles, y SHALL ofrecer una acción por elemento para iniciar la sesión adaptativa con ese tema.

#### Scenario: Inicio desde una tarjeta

- **WHEN** el estudiante pulsa «Iniciar sesión» en una tarjeta de la cola
- **THEN** la sesión adaptativa se abre con el alias activo y el tema de esa tarjeta como tema foco

#### Scenario: Actualización después de practicar

- **WHEN** la sesión guarda un intento y el estudiante vuelve al plan
- **THEN** la cola y el plan de hoy se recalculan con las respuestas actualizadas

### Requirement: Accesibilidad y responsive

La cola SHALL usar una lista semántica o encabezados jerárquicos, SHALL mantener botones accesibles por teclado y SHALL presentar la información sin desbordes en móvil y escritorio.

#### Scenario: Lectura y foco

- **WHEN** el estudiante navega la cola con un lector de pantalla o con Tab
- **THEN** identifica el orden, la prioridad y la acción de cada tema sin depender solo del color

#### Scenario: Vista móvil

- **WHEN** la landing se abre en una pantalla estrecha
- **THEN** las tarjetas se apilan, los textos no se cortan y las acciones siguen visibles
