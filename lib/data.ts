import type {
  Asignatura,
  BloqueEstudio,
  Ejercicio,
  Estudiante,
  ProgresoAsignatura,
  Tarea,
} from "./types";

export const estudiante: Estudiante = {
  nombre: "Usuario",
  curso: "2º Bachillerato",
  nivel: "Bachillerato",
  objetivoSemanalHoras: 20,
  horasEstudiadasSemana: 14,
  rachaDias: 5,
};

export const asignaturas: Asignatura[] = [
  {
    id: "matematicas",
    nombre: "Matemáticas II",
    nivel: "Bachillerato",
    profesor: "Profesor/a",
    color: "#2563eb",
    descripcion: "Análisis, álgebra lineal y probabilidad para 2º de Bachillerato.",
    temas: ["Límites y continuidad", "Derivadas", "Integrales", "Matrices", "Probabilidad"],
    progreso: 68,
    proximaEvaluacion: "2026-12-10",
  },
  {
    id: "lengua",
    nombre: "Lengua y Literatura",
    nivel: "Bachillerato",
    profesor: "Profesor/a",
    color: "#dc2626",
    descripcion: "Comentario de texto, literatura contemporánea y comunicación escrita.",
    temas: ["Comentario crítico", "Generación del 27", "Narrativa actual", "Sintaxis avanzada"],
    progreso: 74,
    proximaEvaluacion: "2026-12-14",
  },
  {
    id: "historia",
    nombre: "Historia de España",
    nivel: "Bachillerato",
    profesor: "Profesor/a",
    color: "#d97706",
    descripcion: "Historia contemporánea de España desde el siglo XIX hasta la actualidad.",
    temas: ["Crisis del Antiguo Régimen", "Segunda República", "Guerra Civil", "Transición democrática"],
    progreso: 55,
    proximaEvaluacion: "2026-12-18",
  },
  {
    id: "ingles",
    nombre: "Inglés",
    nivel: "Bachillerato",
    profesor: "Profesor/a",
    color: "#059669",
    descripcion: "Comprensión oral, escritura académica y preparación de exámenes B2.",
    temas: ["Reading comprehension", "Writing essays", "Listening B2", "Conditionals & modals"],
    progreso: 82,
    proximaEvaluacion: "2026-12-08",
  },
  {
    id: "fisica",
    nombre: "Física",
    nivel: "Bachillerato",
    profesor: "Profesor/a",
    color: "#7c3aed",
    descripcion: "Mecánica, electromagnetismo y física moderna.",
    temas: ["Cinemática", "Dinámica", "Campo eléctrico", "Ondas", "Física cuántica"],
    progreso: 61,
    proximaEvaluacion: "2026-12-15",
  },
  {
    id: "tecnologia",
    nombre: "Tecnología Industrial II",
    nivel: "Bachillerato",
    profesor: "Profesor/a",
    color: "#0891b2",
    descripcion: "Materiales, máquinas, circuitos y procesos industriales.",
    temas: ["Materiales", "Neumática", "Circuitos digitales", "Control automático"],
    progreso: 47,
    proximaEvaluacion: "2026-12-20",
  },
];

export const planSemanal: BloqueEstudio[] = [
  { id: "b1", dia: "Lunes", horaInicio: "16:00", horaFin: "17:30", asignaturaId: "matematicas", objetivo: "Repasar integrales definidas" },
  { id: "b2", dia: "Lunes", horaInicio: "18:00", horaFin: "19:00", asignaturaId: "ingles", objetivo: "Listening practice B2" },
  { id: "b3", dia: "Martes", horaInicio: "16:00", horaFin: "17:00", asignaturaId: "lengua", objetivo: "Comentario de texto" },
  { id: "b4", dia: "Martes", horaInicio: "17:30", horaFin: "19:00", asignaturaId: "fisica", objetivo: "Problemas de campo eléctrico" },
  { id: "b5", dia: "Miércoles", horaInicio: "16:00", horaFin: "17:30", asignaturaId: "historia", objetivo: "Esquema Guerra Civil" },
  { id: "b6", dia: "Miércoles", horaInicio: "18:00", horaFin: "19:00", asignaturaId: "matematicas", objetivo: "Ejercicios de matrices" },
  { id: "b7", dia: "Jueves", horaInicio: "16:00", horaFin: "17:30", asignaturaId: "tecnologia", objetivo: "Circuitos digitales" },
  { id: "b8", dia: "Jueves", horaInicio: "18:00", horaFin: "19:00", asignaturaId: "ingles", objetivo: "Writing: opinion essay" },
  { id: "b9", dia: "Viernes", horaInicio: "16:00", horaFin: "17:00", asignaturaId: "lengua", objetivo: "Lectura Generación del 27" },
  { id: "b10", dia: "Viernes", horaInicio: "17:30", horaFin: "18:30", asignaturaId: "fisica", objetivo: "Repaso de ondas" },
  { id: "b11", dia: "Sábado", horaInicio: "10:00", horaFin: "11:30", asignaturaId: "matematicas", objetivo: "Simulacro de examen" },
  { id: "b12", dia: "Domingo", horaInicio: "11:00", horaFin: "12:00", asignaturaId: "historia", objetivo: "Repaso semanal" },
];

export const tareas: Tarea[] = [
  { id: "t1", titulo: "Relación de integrales", asignaturaId: "matematicas", tipo: "Tarea", fechaEntrega: "2026-12-03", prioridad: "Alta", completada: false, descripcion: "Resolver los ejercicios 1-15 del tema 3." },
  { id: "t2", titulo: "Examen de campo eléctrico", asignaturaId: "fisica", tipo: "Examen", fechaEntrega: "2026-12-15", prioridad: "Alta", completada: false, descripcion: "Temas 4 y 5: campo eléctrico y potencial." },
  { id: "t3", titulo: "Comentario de texto", asignaturaId: "lengua", tipo: "Tarea", fechaEntrega: "2026-12-04", prioridad: "Media", completada: false, descripcion: "Comentario crítico sobre un texto argumentativo." },
  { id: "t4", titulo: "Essay: technology and society", asignaturaId: "ingles", tipo: "Tarea", fechaEntrega: "2026-12-05", prioridad: "Media", completada: true, descripcion: "Redacción de 200-250 palabras." },
  { id: "t5", titulo: "Examen Historia - Guerra Civil", asignaturaId: "historia", tipo: "Examen", fechaEntrega: "2026-12-18", prioridad: "Alta", completada: false, descripcion: "Bloque de Guerra Civil y franquismo inicial." },
  { id: "t6", titulo: "Proyecto circuito digital", asignaturaId: "tecnologia", tipo: "Proyecto", fechaEntrega: "2026-12-20", prioridad: "Media", completada: false, descripcion: "Diseño y simulación de un contador binario." },
  { id: "t7", titulo: "Ejercicios de matrices", asignaturaId: "matematicas", tipo: "Tarea", fechaEntrega: "2026-12-06", prioridad: "Baja", completada: true, descripcion: "Hoja de ejercicios de operaciones con matrices." },
  { id: "t8", titulo: "Listening test B2", asignaturaId: "ingles", tipo: "Examen", fechaEntrega: "2026-12-08", prioridad: "Alta", completada: false, descripcion: "Prueba de comprensión auditiva nivel B2." },
];

export const ejercicios: Ejercicio[] = [
  {
    id: "e1",
    asignaturaId: "matematicas",
    enunciado: "¿Cuál es la derivada de f(x) = 3x² + 2x - 5?",
    opciones: ["6x + 2", "3x + 2", "6x - 5", "x² + 2"],
    respuestaCorrecta: 0,
    explicacion: "Se aplica la regla de potencia: d/dx(3x²)=6x, d/dx(2x)=2, d/dx(-5)=0.",
    dificultad: "Fácil",
  },
  {
    id: "e2",
    asignaturaId: "matematicas",
    enunciado: "Si A es una matriz 2x3 y B es 3x2, ¿qué dimensión tiene A·B?",
    opciones: ["3x3", "2x2", "2x3", "No se puede multiplicar"],
    respuestaCorrecta: 1,
    explicacion: "El producto de una matriz m×n por n×p da como resultado una matriz m×p.",
    dificultad: "Media",
  },
  {
    id: "e3",
    asignaturaId: "lengua",
    enunciado: "¿Qué figura retórica consiste en la exageración de una cualidad?",
    opciones: ["Metáfora", "Hipérbole", "Anáfora", "Sinestesia"],
    respuestaCorrecta: 1,
    explicacion: "La hipérbole exagera de forma intencionada para enfatizar una idea o sentimiento.",
    dificultad: "Fácil",
  },
  {
    id: "e4",
    asignaturaId: "historia",
    enunciado: "¿En qué año comenzó la Guerra Civil Española?",
    opciones: ["1931", "1936", "1939", "1945"],
    respuestaCorrecta: 1,
    explicacion: "La Guerra Civil Española comenzó el 17 de julio de 1936 tras el golpe militar.",
    dificultad: "Fácil",
  },
  {
    id: "e5",
    asignaturaId: "ingles",
    enunciado: "Choose the correct sentence:",
    opciones: [
      "If I would have time, I would travel more.",
      "If I had time, I would travel more.",
      "If I have time, I would travel more.",
      "If I had time, I will travel more.",
    ],
    respuestaCorrecta: 1,
    explicacion: "Second conditional: If + past simple, would + infinitive.",
    dificultad: "Media",
  },
  {
    id: "e6",
    asignaturaId: "fisica",
    enunciado: "¿Qué unidad se utiliza para medir el campo eléctrico en el SI?",
    opciones: ["Newton (N)", "Voltio (V)", "Newton por culombio (N/C)", "Julio (J)"],
    respuestaCorrecta: 2,
    explicacion: "El campo eléctrico se mide en N/C, equivalente también a V/m.",
    dificultad: "Media",
  },
];

export const progresoPorAsignatura: ProgresoAsignatura[] = [
  { asignaturaId: "matematicas", temasCompletados: 3, temasTotales: 5, notaMedia: 7.4, horasEstudiadas: 12, tendencia: "subiendo" },
  { asignaturaId: "lengua", temasCompletados: 3, temasTotales: 4, notaMedia: 8.1, horasEstudiadas: 9, tendencia: "estable" },
  { asignaturaId: "historia", temasCompletados: 2, temasTotales: 4, notaMedia: 6.8, horasEstudiadas: 7, tendencia: "subiendo" },
  { asignaturaId: "ingles", temasCompletados: 3, temasTotales: 4, notaMedia: 8.6, horasEstudiadas: 8, tendencia: "estable" },
  { asignaturaId: "fisica", temasCompletados: 3, temasTotales: 5, notaMedia: 7.0, horasEstudiadas: 10, tendencia: "bajando" },
  { asignaturaId: "tecnologia", temasCompletados: 2, temasTotales: 4, notaMedia: 6.5, horasEstudiadas: 6, tendencia: "subiendo" },
];

export const diasSemana = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;

export function getAsignatura(id: string) {
  return asignaturas.find((a) => a.id === id);
}

export function formatFecha(fechaIso: string) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(fechaIso + "T00:00:00"));
}

export function formatFechaCorta(fechaIso: string) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
  }).format(new Date(fechaIso + "T00:00:00"));
}
