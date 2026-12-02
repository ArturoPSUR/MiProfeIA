export type NivelEducativo = "ESO" | "Bachillerato" | "FP";

export interface Asignatura {
  id: string;
  nombre: string;
  nivel: NivelEducativo;
  profesor: string;
  color: string;
  descripcion: string;
  temas: string[];
  progreso: number; // 0-100
  proximaEvaluacion?: string;
}

export interface BloqueEstudio {
  id: string;
  dia: "Lunes" | "Martes" | "Miércoles" | "Jueves" | "Viernes" | "Sábado" | "Domingo";
  horaInicio: string;
  horaFin: string;
  asignaturaId: string;
  objetivo: string;
}

export interface Tarea {
  id: string;
  titulo: string;
  asignaturaId: string;
  tipo: "Tarea" | "Examen" | "Proyecto";
  fechaEntrega: string; // ISO date
  prioridad: "Alta" | "Media" | "Baja";
  completada: boolean;
  descripcion: string;
}

export interface Ejercicio {
  id: string;
  asignaturaId: string;
  enunciado: string;
  opciones: string[];
  respuestaCorrecta: number; // index
  explicacion: string;
  dificultad: "Fácil" | "Media" | "Difícil";
}

export interface ProgresoAsignatura {
  asignaturaId: string;
  temasCompletados: number;
  temasTotales: number;
  notaMedia: number;
  horasEstudiadas: number;
  tendencia: "subiendo" | "estable" | "bajando";
}

export interface Estudiante {
  nombre: string;
  curso: string;
  nivel: NivelEducativo;
  objetivoSemanalHoras: number;
  horasEstudiadasSemana: number;
  rachaDias: number;
}
