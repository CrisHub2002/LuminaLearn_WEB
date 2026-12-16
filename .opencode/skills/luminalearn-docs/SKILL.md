---
name: luminalearn-docs
description: Documentación y evidencias de Lumina Learn 2.0. Úsala para alinear README, presentación, capturas y rúbrica con las specs y los resultados reales.
---

# Documentación de Lumina Learn 2.0

## Cuándo usar esta skill

- Actualizar el README raíz o el índice de `docs/2.0/`.
- Revisar que la presentación explique agentes, skills, specs y evidencias.
- Comprobar que las cifras de pruebas, cambios y capturas coinciden con la realidad.
- Preparar la entrega y la matriz de cumplimiento de la rúbrica.

## Lectura previa obligatoria

1. `AGENTS.md` y `docs/2.0/requisitos/`.
2. `openspec/specs/` y `openspec/changes/archive/`.
3. `docs/2.0/evidencias/` y el informe de QA más reciente.
4. `docs/2.0/presentacion/PRESENTACION_LUMINA_LEARN_2.0.pptx`.

## Reglas de consistencia

- La fuente de verdad de las pruebas es el informe de QA y la salida de los comandos; no copiar cifras de una diapositiva antigua.
- Cada cambio archivado debe aparecer con su spec principal y su rama.
- Cada captura debe estar en `docs/2.0/evidencias/` y tener una nota de escenario, fecha y fuente.
- La demo local, la API real, los fixtures y la demo pública son cosas distintas: declararlo en la misma frase.
- La v1 se conserva en `main` y en el historial de Git; `deploy` publica la v2.0 y la documentación no reescribe la explicación de la v1.
- No incluir secretos, tokens, contraseñas, cadenas de conexión completas ni datos personales.
- No afirmar un despliegue, una captura o una prueba que no exista.

## Matriz mínima de la rúbrica

| Criterio | Evidencia que debe existir |
| --- | --- |
| `AGENTS.md` | Contexto, arquitectura, estructura, convenciones, seguridad y uso por agentes. |
| Sistema multiagente | Orquestador, especialistas, permisos, reparto y coordinación real. |
| Skills | Una skill específica por especialista y un uso real documentado. |
| OpenSpec | Instalación, `config.yaml`, estructura, comandos y validación. |
| Integración | Cambios archivados con proposal, specs, design, tasks, rama y QA. |
| Mejoras | Funcionalidad nueva, mejora significativa y pruebas/build. |
| Documentación | Presentación actualizada, capturas reales y limitaciones declaradas. |
| Autonomía | Decisiones, hallazgos, correcciones y siguiente paso explicados. |

## Presentación

- Mantener una diapositiva de agentes, una de skills, una de OpenSpec y una de verificación.
- Actualizar portada, cifras, cierre y pies de página cuando cambie el número de cambios o de pruebas.
- Exportar de nuevo el PDF después de editar el PPTX.
- Revisar visualmente que no haya texto desbordado ni imágenes recortadas.

## Cierre

Entregar una lista de archivos actualizados, la fuente de cada cifra y las limitaciones que sigan abiertas. No marcar una tarea de documentación como completa si la presentación o el índice siguen contradiciendo la evidencia.
