# MiProfeIA

Plataforma web educativa dirigida a estudiantes de ESO, Bachillerato y Formación Profesional.

## Objetivo

Ayudar a los estudiantes a organizar su aprendizaje, planificar sus horas de estudio, practicar ejercicios y realizar un seguimiento de su progreso académico.

## Público destinatario

Estudiantes de ESO, Bachillerato y Formación Profesional.

## Funcionalidades

- **Dashboard personalizado**: resumen de progreso, tareas pendientes, horas y plan del día.
- **Gestión de asignaturas**: materias, temas, profesores y próximas evaluaciones.
- **Planificador semanal**: bloques de estudio organizados por día y asignatura.
- **Tareas y exámenes**: control de entregas, prioridades y estado de completitud.
- **Ejercicios de práctica**: ejercicios de demostración con corrección y feedback inmediato.
- **Seguimiento del progreso**: indicadores por asignatura, nota media, horas y tendencias.

## Tecnologías

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- ESLint

## Estructura principal

```text
app/
  page.tsx                 # Landing page
  (app)/                   # Área de la aplicación con layout compartido
    dashboard/
    asignaturas/
    planificador/
    tareas/
    ejercicios/
    progreso/
components/                # Componentes UI y layout
lib/                       # Datos de demo y tipos
```

## Ejecución del proyecto

Instalar dependencias:

```bash
npm install
```

Ejecutar en desarrollo:

```bash
npm run dev
```

Compilar para producción:

```bash
npm run build
npm run start
```

Lint:

```bash
npm run lint
```
