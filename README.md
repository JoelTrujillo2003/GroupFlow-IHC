# GroupFlow

Proyecto de Interacción Humano-Computador de Joel Trujillo y Benjamín Quijada, Universidad Mayor, sección 001. Docente Yenny Méndez. Fecha de entrega indicada en el informe principal, 10 de diciembre de 2026.

GroupFlow permite crear un proyecto, incorporar integrantes, asignar actividades, registrar avances y revisar aportes antes de preparar la entrega.

[Abrir la web publicada](https://groupflow-laboratorio-ihc.resourcefulsesame5.chatgpt.site/)

## Informes

- [Informe de evaluación más reciente aportado por el equipo](informes/fase-3/Informe_GroupFlow_FaseEvaluacion3.pdf)
- [Informe de Fase 3, versión de trabajo en PDF](informes/fase-3/Informe_GroupFlow_Fase3.pdf)
- [Informe de Fase 3, versión editable de trabajo en Word](informes/fase-3/Informe_GroupFlow_Fase3.docx)
- [Informe de las fases 1 y 2](informes/fases-1-y-2/Informe_IHC_Joel_Benjamin.pdf)

## Usar el código

El sitio está desarrollado en HTML, CSS y JavaScript. Los archivos de la raíz contienen la versión más reciente del código.

Para abrirlo con un servidor local, ejecuta desde esta carpeta:

```sh
python -m http.server 8000
```

Después abre [GroupFlow local](http://localhost:8000/).

Cada navegador guarda su propia copia del proyecto. Las actividades y el equipo se conservan al recargar la página en ese mismo navegador.

## Funciones

- Nombre del proyecto e integrantes configurables.
- Creación, edición, asignación y eliminación de actividades.
- Búsqueda y filtros por responsable, estado y plazo.
- Selección de fechas por año, mes y día, desde hoy hasta dos años después.
- Registro de avances y solicitudes de revisión.
- Confirmación antes de aprobar o solicitar correcciones.
- Historial de versiones, recuperación de cambios y restauración de actividades eliminadas.
- Eliminación de integrantes con reasignación de sus actividades o conservación sin responsable.
- Preparación de entrega, finalización y reapertura del proyecto.
- Eliminación del proyecto con confirmación.

La versión del código de la raíz incorpora la gestión de eliminaciones y el cierre del proyecto. Su actualización en Sites quedó pendiente durante el desarrollo. La carpeta [versiones/v2-publicada](versiones/v2-publicada/) conserva el código de la última publicación confirmada, que se usó para las comparaciones del informe.

## Contenido del repositorio

| Carpeta o archivo | Contenido |
|---|---|
| `index.html`, `style.css`, `app.js`, `mark.svg` | Código actual de GroupFlow |
| [versiones/v1](versiones/v1/) | Prototipo original de la entrega anterior |
| [versiones/v2-publicada](versiones/v2-publicada/) | Copia de la última versión cuya publicación se confirmó |
| [informes](informes/) | Informes académicos en PDF y Word |
| [evidencias/heuristica](evidencias/heuristica/) | Consolidación de los 13 problemas reportados por compañeros |
| [evidencias/antes-despues](evidencias/antes-despues/) | Capturas comparativas de ambas versiones |
| [evidencias/consentimientos](evidencias/consentimientos/) | Copias con datos personales y firmas ocultos |
| [evidencias/sus](evidencias/sus/) | Capturas de respuestas de P1, P2 y P3 |
| [evaluacion](evaluacion/) | Respuestas, cálculos SUS, tiempos y trazabilidad |
| [documentacion/pauta](documentacion/pauta/) | Pauta de la Fase 3 aportada para preparar la entrega |

## Resultados de la evaluación

Los participantes fueron estudiantes universitarios con experiencia en trabajos grupales. Según lo informado por el equipo, recorrieron la creación del proyecto, la asignación de actividades y la revisión de tareas.

| Participante | Tiempo total del recorrido | Errores reportados | SUS |
|---|---:|---:|---:|
| P1 | 55 s | 0 | 80 |
| P2 | 82 s | 0 | 72,5 |
| P3 | 69 s | 0 | 75 |
| Promedio | 68,67 s | 0 | 75,83 |

Las respuestas SUS están fechadas el 7 de diciembre de 2026. Los tiempos corresponden al recorrido completo. Los campos de tiempo por tarea, fecha de sesión y ayuda recibida permanecen vacíos en el CSV porque esos datos no fueron aportados.

Las capturas de comparación se prepararon con datos de ilustración. Los consentimientos se identifican como A, B y C hasta que el equipo complete su correspondencia con P1, P2 y P3 en su registro privado.

## Versiones e historia del trabajo

El repositorio reúne los materiales disponibles de las fases anteriores y la iteración de Fase 3. Su fecha de creación corresponde a la incorporación a GitHub. La historia previa del desarrollo del sitio se conserva en [documentacion/historial-desarrollo.txt](documentacion/historial-desarrollo.txt).

La documentación indica el uso de ChatGPT con Codex para apoyar la implementación, las comprobaciones técnicas, la preparación del cuestionario compartido y la redacción del informe. Los registros de participantes fueron aportados por el equipo.
