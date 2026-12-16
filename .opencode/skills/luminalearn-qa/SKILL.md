---
name: luminalearn-qa
description: Verificación de Lumina Learn 2.0. Úsala para probar escenarios OpenSpec, regresión, accesibilidad, seguridad y evidencias de los flujos de sesión y plan de repaso.
---

# QA de Lumina Learn 2.0

## Cuándo usar esta skill

- Verificar un cambio OpenSpec antes de integrarlo en `v2.0`.
- Ejecutar la matriz de pruebas de backend y frontend.
- Revisar accesibilidad, responsive, estados vacíos/error y seguridad de datos.
- Documentar capturas y resultados reales en `docs/2.0/evidencias/`.

## Lectura previa obligatoria

1. `AGENTS.md`.
2. `proposal.md`, `specs/**/spec.md`, `design.md` y `tasks.md` del cambio.
3. El diff completo del cambio.
4. Las capturas y logs de la ejecución del orquestador y de los especialistas.

## Matriz de verificación

### Backend

```powershell
cd backend
mvn test
```

Comprobar:

- Casos válidos, límites y errores de validación.
- `sessionId` y demás campos nuevos en entidad, DTO, request, service y migración.
- Que las migraciones Flyway sean la única fuente del esquema.
- Que OpenAPI refleje el contrato real.
- Que no se filtren datos personales ni entidades JPA.

### Frontend

```powershell
cd frontend
npx ng test --watch=false --browsers=ChromeHeadless
npx ng build
```

Comprobar:

- Flujo de sesión: inicio, pregunta, respuesta, siguiente ejercicio, resumen y cierre.
- Flujo de plan de repaso: prioridad, motivo visible y acción sugerida.
- Estados de carga, error, vacío y reintento.
- Navegación por teclado, foco visible, etiquetas y contraste básico.
- Vista móvil y escritorio sin desbordes.
- Que las pruebas no dependan de datos personales.

### Seguridad y datos

- Usar solo alias; no nombres completos, correos ni datos de menores.
- No agregar credenciales, `.env`, tokens ni cadenas de conexión a capturas o logs.
- No introducir SQL concatenado ni endpoints sin validación.
- No ampliar CORS a orígenes desconocidos.

### Evidencias

Guardar capturas reales en:

```text
docs/2.0/evidencias/
├── 01-orquestador/
├── 02-backend/
├── 03-frontend/
├── 04-qa/
└── 05-app/
```

Cada captura debe tener un nombre descriptivo y una nota breve con el escenario, la fecha y el resultado. No se corrigen capturas ni resultados.

## Veredicto

Entregar:

- **APROBADO** si todos los escenarios y pruebas pasan y no hay defectos bloqueantes.
- **CAMBIOS REQUERIDOS** si hay algún fallo, con archivo, línea, pasos de reproducción y evidencia.

No implementar producción; los defectos se devuelven al especialista correspondiente.
