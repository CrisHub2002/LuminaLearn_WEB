---
name: luminalearn-frontend
description: Convenciones del frontend Angular de Lumina Learn. Úsala para crear la landing, el formulario de práctica, el listado, los indicadores y los servicios HTTP.
---

# Frontend de Lumina Learn

## Cuándo usar esta skill

- Crear o modificar la landing page.
- Añadir el formulario de `ExerciseResponse`.
- Consumir la API de Spring Boot.
- Revisar estados de carga, error y lista vacía.
- Aplicar las convenciones de la versión de Angular declarada en `package.json`.

## Estructura

```text
src/app
├── core/
│   ├── models/exercise-response.ts
│   └── services/exercise-response.service.ts
├── shared/
│   └── components/
└── features/
    └── home/
        ├── home.component.ts
        ├── home.component.html
        └── home.component.css
```

## Reglas

- Angular con componentes standalone (la entrega se probó con Angular 20.3.32). No crear NgModules nuevos.
- Signals para el estado local y `computed` para los indicadores.
- `inject()` en lugar de inyectar por constructor.
- Servicios con `providedIn: 'root'`.
- `HttpClient` con `environment.apiUrl`.
- Formularios reactivos tipados.
- Una sola página: presentación, formulario, listado e indicadores.
- Cada acción muestra estado de carga, error y lista vacía.
- CSS simple y responsive. Los SVG son propios o inline.
- No añadir una librería de UI sin necesidad.
- Las pruebas se ejecutan con `ng test`.

## Indicadores

- Total: longitud de la lista.
- Porcentaje de aciertos: registros con `correct=true` divididos entre el total.
- Tiempo medio: suma de `timeSeconds` dividida entre el total.
- Si no hay registros, mostrar `0` o un mensaje, nunca `NaN`.

## Checklist

- [ ] El componente es standalone.
- [ ] No hay `any` sin justificar.
- [ ] El formulario tiene validaciones y mensajes.
- [ ] El listado permite editar y eliminar.
- [ ] La página funciona con la API apagada y muestra un error comprensible.
