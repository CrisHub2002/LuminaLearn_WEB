# Evidencias de frontend

Capturas y resultados del frontend Angular 20.3.32 de Lumina Learn 2.0, **12 de diciembre de 2026**.

## Evidencias

| Archivo | Contenido |
| --- | --- |
| `sesion-frontend-cola-repaso.png` | Sesión real del agente frontend para la cola de repaso. |
| `../05-app/sesion-01-inicio.png` | Inicio de la sesión adaptativa en la app real. |
| `../05-app/sesion-02-respuesta-incorrecta.png` | Feedback incorrecto y pista guardada. |
| `../05-app/sesion-03-respuesta-correcta.png` | Feedback correcto. |
| `../05-app/sesion-04-ejercicio-siguiente.png` | Avance al ejercicio 4. |
| `../05-app/sesion-05-resumen.png` | Resumen de la sesión de cinco ejercicios. |
| `../05-app/repaso-01-cola-desktop.png` | Cola priorizada en escritorio. |
| `../05-app/repaso-02-sesion-desde-cola.png` | Inicio de sesión desde la tarjeta de Geometría. |
| `../05-app/repaso-03-cola-actualizada.png` | Recálculo de la cola después de la sesión. |
| `../05-app/repaso-04-cola-movil.png` | Cola responsive en móvil (captura de 351 px de ancho). |

## Resultados reales

```text
npx ng test --watch=false --browsers=ChromeHeadless
TOTAL: 88 SUCCESS (88/88, 0 fallos)

npx ng build
Application bundle generation complete.
```

La suite incluye pruebas de:

- secuencia de cinco ejercicios, errores consecutivos y avance de tema;
- conservación del `sessionId` al editar;
- selección adaptativa y límites de dificultad;
- cola de repaso, desempates, prioridades y coherencia con el plan de hoy;
- inicio de sesión desde una tarjeta con el alias activo;
- recálculo de indicadores y cola tras guardar.

## Limitaciones

- La suite de navegador se ejecuta con Chrome Headless, no con un lector de pantalla real.
- La verificación de integración con PostgreSQL y backend real se documenta en `04-qa/verificacion-integracion.md` y en `05-app/`.
