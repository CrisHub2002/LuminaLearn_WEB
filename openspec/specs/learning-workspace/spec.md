# learning-workspace Specification

## Purpose

Ofrecer un espacio de trabajo tipo aplicación de negocio que concentre la ruta, la práctica, el
análisis simulado y el progreso en vistas claras, manteniendo el cálculo determinista y el contrato
de alias.

## Requirements

### Requirement: Workspace con navegación persistente

El sistema SHALL presentar una barra lateral con las vistas Hoy, Ruta, Coach, Práctica, Progreso e
Historial, y una barra superior con el alias activo y una acción principal para practicar. La vista
activa SHALL ser evidente y la navegación SHALL funcionar con teclado.

#### Scenario: Cambio de vista

- **WHEN** el estudiante selecciona «Práctica» en la navegación
- **THEN** el workspace muestra el hub de práctica y marca esa entrada como activa
- **AND** el resto de vistas deja de ser visible sin perder su estado

#### Scenario: Navegación por teclado

- **WHEN** el estudiante recorre la barra lateral con Tab y activa una vista con Enter
- **THEN** la vista cambia y el foco permanece en un control utilizable

### Requirement: Dashboard Hoy con una recomendación prioritaria

La vista Hoy SHALL mostrar el alias activo, la ruta asignada, los indicadores principales, la
actividad semanal y una única recomendación prioritaria con una acción para iniciar la práctica. La
recomendación SHALL derivarse de las respuestas registradas y no SHALL inventar datos.

#### Scenario: Estudiante con datos

- **WHEN** existen respuestas para el alias activo y la vista Hoy está abierta
- **THEN** el dashboard muestra el total, la precisión, el tiempo medio, la racha y el tema foco
- **AND** ofrece una acción principal para practicar ese tema

#### Scenario: Estudiante sin datos

- **WHEN** no existen respuestas para el alias activo
- **THEN** el dashboard muestra un estado inicial comprensible
- **AND** invita a elegir una ruta o registrar la primera práctica sin mostrar cifras inventadas

### Requirement: Hub de práctica con modos

El sistema SHALL agrupar la práctica guiada, la sesión de cinco ejercicios, el registro manual y el
banco de ejercicios en un hub con modos seleccionables. Cambiar de modo SHALL conservar el estado
interno de cada modo y SHALL mantener una sola acción principal visible por modo.

#### Scenario: Cambio entre modos

- **WHEN** el estudiante cambia de «Guiada» a «Sesión de 5»
- **THEN** el workspace muestra la sesión sin recargar la página
- **AND** la práctica guiada conserva el ejercicio y el alias que tenía

#### Scenario: Inicio desde una recomendación

- **WHEN** el estudiante pulsa «Practicar» en la recomendación del dashboard
- **THEN** el workspace abre el modo de práctica correspondiente y prepara el tema foco
- **AND** la sesión conserva el alias activo

### Requirement: Experiencia de análisis simulado

El sistema SHALL ofrecer un coach que inicie un análisis solo por acción explícita y SHALL mostrar
etapas de carga con progreso visible antes del resultado. El resultado SHALL incluir tema foco,
evidencia, nivel de dominio y hasta dos ejercicios sugeridos. La interfaz SHALL etiquetar la
experiencia como simulación determinista sin IA y no SHALL realizar llamadas de red durante el
análisis.

#### Scenario: Análisis con datos

- **WHEN** el estudiante pulsa «Analizar mi práctica» y existen intentos para el alias
- **THEN** el coach muestra al menos tres etapas de carga con un progreso creciente
- **AND** al terminar muestra un resultado determinista con evidencia y ejercicios sugeridos
- **AND** indica que la simulación no usa IA

#### Scenario: Análisis sin datos

- **WHEN** el alias activo no tiene intentos
- **THEN** el coach explica que necesita una primera práctica y no inicia la animación

### Requirement: Workspace responsive y accesible

El workspace SHALL adaptarse a escritorio, tableta y móvil sin desbordamiento horizontal. Las vistas
ocultas SHALL quedar fuera del orden de tabulación y los estados de carga, error y vacío SHALL
comunicarse con texto además de color.

#### Scenario: Vista móvil

- **WHEN** el ancho disponible es de 390 píxeles
- **THEN** la navegación se convierte en una barra horizontal desplazable o compacta
- **AND** el contenido se apila en una columna sin cortar controles ni textos

#### Scenario: Vista oculta

- **WHEN** una vista no está activa
- **THEN** sus controles no reciben foco por teclado
- **AND** su contenido no se anuncia como parte de la vista actual
