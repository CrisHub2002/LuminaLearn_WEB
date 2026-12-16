# learning-journey Specification

## Purpose

Permitir que el estudiante elija una ruta de cursos, vea su avance por asignatura y reciba una
recomendación determinista de práctica con ejercicios concretos, sin usar IA en tiempo de ejecución.

## Requirements

### Requirement: Catálogo de cursos y asignaturas

El sistema SHALL mostrar un catálogo de al menos tres cursos, cada uno con nivel, descripción y
asignaturas asociadas a temas existentes del banco de ejercicios. El catálogo SHALL estar disponible
sin iniciar sesión y SHALL identificar claramente las asignaturas de cada curso.

#### Scenario: Catálogo visible sin datos

- **WHEN** el estudiante abre la landing sin respuestas registradas
- **THEN** el sistema muestra los cursos del catálogo y sus asignaturas, con el estado de avance en cero

#### Scenario: Asignatura relacionada con el banco

- **WHEN** el estudiante revisa las asignaturas de un curso
- **THEN** cada asignatura indica un tema que existe en el banco y puede abrir una sesión de práctica

### Requirement: Asignación y persistencia de la ruta activa

El sistema SHALL permitir asignar un curso como ruta activa y SHALL conservar la selección en el
navegador entre recargas. La ruta SHALL poder cambiarse a otro curso del catálogo.

#### Scenario: Asignar una ruta

- **WHEN** el estudiante pulsa «Asignar a mi ruta» en un curso
- **THEN** el sistema marca el curso como activo y muestra su progreso y siguiente foco

#### Scenario: Restaurar la ruta

- **WHEN** el estudiante recarga la página después de asignar un curso
- **THEN** el sistema restaura el mismo curso sin solicitar datos personales adicionales

#### Scenario: Curso desconocido

- **WHEN** el almacenamiento contiene un identificador que ya no existe en el catálogo
- **THEN** el sistema descarta la selección y muestra el estado sin ruta activa

### Requirement: Progreso de la ruta por asignatura

El sistema SHALL calcular el avance del curso a partir de los intentos del alias visible y SHALL
reflejar intentos, aciertos y dominio por asignatura sin inventar datos. El siguiente foco SHALL
ser determinista.

#### Scenario: Progreso con intentos

- **WHEN** el alias visible tiene intentos en asignaturas del curso activo
- **THEN** el sistema muestra el porcentaje de avance, las asignaturas practicadas y el siguiente foco con menor porcentaje

#### Scenario: Curso sin intentos

- **WHEN** el alias visible no tiene intentos en el curso activo
- **THEN** el sistema muestra avance cero, estado inicial y la primera asignatura como siguiente foco

### Requirement: Coach de práctica simulado

El sistema SHALL ofrecer un coach que simule un análisis en etapas y luego muestre un resultado
determinista con tema foco, evidencia y hasta dos ejercicios sugeridos. La interfaz SHALL etiquetar
la experiencia como simulación determinista sin IA y SHALL requerir una acción explícita para
iniciarla.

#### Scenario: Iniciar el análisis

- **WHEN** el estudiante pulsa «Analizar mi práctica» con datos disponibles
- **THEN** el sistema muestra etapas de análisis con estado de carga accesible y, al finalizar, el tema foco y la evidencia

#### Scenario: Simulación transparente

- **WHEN** el resultado del coach está visible
- **THEN** la interfaz indica que es una simulación determinista sin IA y explica que se basa en las respuestas registradas

#### Scenario: Sin datos para analizar

- **WHEN** no hay respuestas para el alias visible
- **THEN** el sistema muestra un estado vacío y no presenta un resultado inventado

#### Scenario: Detalle del análisis

- **WHEN** existe un tema foco
- **THEN** el resultado muestra al menos un ejercicio del banco, el motivo del foco y una acción para iniciar una sesión

### Requirement: Inicio contextual de la sesión

El sistema SHALL permitir iniciar una sesión adaptativa desde la ruta activa o desde el coach y
SHALL conservar el alias de práctica seleccionado.

#### Scenario: Practicar desde una asignatura

- **WHEN** el estudiante pulsa «Practicar» en una asignatura de la ruta
- **THEN** la sesión se inicia con el tema de esa asignatura y el alias activo

#### Scenario: Practicar desde el coach

- **WHEN** el estudiante pulsa «Iniciar sesión enfocada» en el resultado del coach
- **THEN** la sesión se inicia con el tema foco del análisis y el alias activo

### Requirement: Navegación y accesibilidad de la nueva experiencia

La landing SHALL exponer las secciones de ruta, coach, progreso, sesión, banco e historial en la
navegación principal y SHALL mantener estados vacíos, de carga y de error legibles sin depender
solo del color.

#### Scenario: Navegación por secciones

- **WHEN** el estudiante usa la navegación principal
- **THEN** puede llegar a la ruta, el coach, el progreso, la sesión, el banco y el historial

#### Scenario: Carga anunciada

- **WHEN** el coach está simulando el análisis
- **THEN** el estado de carga se anuncia con texto y una barra de progreso con valor accesible

#### Scenario: Vista móvil

- **WHEN** la landing se muestra en una pantalla estrecha
- **THEN** las tarjetas de curso, las asignaturas y el resultado del coach se apilan sin desbordamiento horizontal
