# Delta for planificador-sesiones-estudio

## ADDED Requirements

### Requirement: Crear sesión de estudio planificada
El sistema MUST permitir a un usuario autenticado crear una sesión de estudio planificada con asignatura (opcional, elegida entre sus asignaturas), tema/objetivo, duración estimada y fecha.

#### Scenario: Creación válida
- GIVEN un usuario autenticado con asignaturas existentes
- WHEN envía el formulario con `topic` no vacío, `scheduled_date` válida y `duration_minutes` mayor que 0
- THEN el sistema crea la sesión asociada al `user_id` del usuario con `completed = false`
- AND persiste `subject_id` cuando se selecciona una asignatura propia
- AND la sesión aparece en `/planificador` tras la revalidación

#### Scenario: Creación sin asignatura
- GIVEN un usuario autenticado
- WHEN crea una sesión válida sin seleccionar asignatura
- THEN el sistema crea la sesión con `subject_id = null`
- AND la sesión sigue siendo visible para ese usuario

#### Scenario: Validación de campos obligatorios
- GIVEN un usuario autenticado
- WHEN intenta crear una sesión sin `topic` o sin `scheduled_date` o con `duration_minutes` inválida
- THEN el sistema no crea la sesión
- AND muestra un mensaje de error accesible

### Requirement: Listar sesiones planificadas propias
El sistema MUST mostrar solo las sesiones planificadas del usuario autenticado, ordenadas por fecha programada ascendente (con desempate estable por hora/creación).

#### Scenario: Lista con sesiones
- GIVEN un usuario autenticado con sesiones planificadas
- WHEN visita `/planificador`
- THEN ve cada sesión con asignatura (si tiene), tema/objetivo, fecha programada, duración estimada y estado
- AND no ve sesiones de otros usuarios

#### Scenario: Estado vacío
- GIVEN un usuario autenticado sin sesiones planificadas
- WHEN visita `/planificador`
- THEN ve un estado vacío que indica cómo añadir la primera sesión

### Requirement: Marcar sesión como completada
El sistema MUST permitir al usuario marcar una sesión propia como completada y revertirla a pendiente.

#### Scenario: Marcar completada
- GIVEN una sesión pendiente del usuario
- WHEN pulsa la acción de completar
- THEN la sesión queda con `completed = true`
- AND la UI refleja el estado completado

#### Scenario: Reabrir sesión
- GIVEN una sesión completada del usuario
- WHEN pulsa la acción de reabrir
- THEN la sesión queda con `completed = false`
- AND la UI refleja el estado pendiente

### Requirement: Eliminar sesión planificada
El sistema MUST permitir al usuario eliminar una sesión propia.

#### Scenario: Eliminación
- GIVEN una sesión del usuario
- WHEN ejecuta la acción de eliminar
- THEN la sesión se elimina y deja de mostrarse en `/planificador`

### Requirement: Aislamiento de datos por usuario
El sistema MUST restringir lectura y escritura de sesiones a su propietario mediante RLS de Supabase y filtros por `user_id` en mutaciones.

#### Scenario: Acceso no autorizado
- GIVEN un usuario A autenticado
- WHEN intenta leer, actualizar o eliminar una sesión cuyo `user_id` pertenece al usuario B
- THEN la operación no devuelve ni modifica datos del usuario B
- AND las políticas RLS de `planner_events` impiden la operación

### Requirement: Compatibilidad de datos existentes
La migración MUST preservar los eventos existentes de `planner_events` y dejar el esquema compatible con el código actual durante el despliegue.

#### Scenario: Backfill de filas existentes
- GIVEN filas existentes en `planner_events` con `title` y `starts_at`
- WHEN se aplica la migración
- THEN `topic` queda poblado con un valor no vacío (derivado de `title` o valor seguro por defecto)
- AND `scheduled_date` queda poblado desde `starts_at`
- AND `completed` queda en `false`
- AND las filas siguen siendo válidas y visibles para su propietario

#### Scenario: Compatibilidad de escritura
- GIVEN el nuevo flujo de creación/toggle
- WHEN se crea una sesión nueva
- THEN el sistema rellena también los campos de compatibilidad requeridos (`title` y `starts_at`) para no romper lecturas o constraints existentes
