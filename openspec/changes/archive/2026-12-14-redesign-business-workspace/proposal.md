# Proposal

## Why

La página actual acumula secciones de la v1 y de la v2 sin una jerarquía de producto: la práctica queda
después de varios bloques informativos, varias tarjetas recomiendan lo mismo y la navegación mezcla
onboarding con dashboard. Para presentar Lumina Learn como una aplicación de negocio, la experiencia
necesita un espacio de trabajo claro, con una acción principal, estados visibles y un análisis
simulado que se sienta asistido sin usar IA en tiempo de ejecución.

## What Changes

- Reorganizar la portada en un workspace con barra lateral, barra superior y vistas: Hoy, Ruta, Coach,
  Práctica, Progreso e Historial.
- Convertir «Hoy» en un centro de mando: saludo contextual, ruta activa, indicadores, una sola
  recomendación prioritaria y actividad semanal. El detalle por tema y la cola de repaso viven en
  «Progreso» para no competir con la acción principal.
- Concentrar la práctica en un hub con modos Guiada, Sesión de 5, Registro manual y Banco, para dejar
  de apilar cuatro secciones largas.
- Reforzar el coach como una experiencia de análisis simulado: acción explícita, etapas de carga,
  progreso, evidencia, nivel de dominio y resultados deterministas claramente etiquetados.
- Mantener el contrato de alias, el cálculo local de indicadores, el CRUD existente y la ausencia de
  llamadas a modelos de IA en runtime.
- Conservar anclas y componentes existentes para no romper enlaces, pruebas ni flujos de sesión.
- Añadir pruebas de navegación, modos de práctica, estados del coach y accesibilidad del workspace.

## Capabilities

### New Capabilities

- `learning-workspace`: espacio de trabajo con navegación persistente, dashboard «Hoy», hub de
  práctica, coach de análisis simulado y presentación responsive/accesible.

### Modified Capabilities

<!-- Sin cambios de requisitos en las capacidades existentes; la nueva capa de workspace las integra. -->

## Impact

- Frontend: `home.component.*`, estilos globales, componentes de ruta, coach, práctica, sesión y banco.
- Pruebas: nuevas pruebas de workspace y actualización de pruebas de integración del home.
- Sin cambios de API, esquema, migraciones ni dependencias nuevas.
- La experiencia sigue siendo determinista y no envía datos a servicios externos.
