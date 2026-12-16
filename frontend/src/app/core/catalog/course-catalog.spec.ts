import { ExerciseResponse } from '../models/exercise-response';
import {
  COURSE_CATALOG,
  buildCourseProgress,
  courseForTopic,
  findCourse,
  masteryLabel,
} from './course-catalog';

function sample(overrides: Partial<ExerciseResponse> = {}): ExerciseResponse {
  return {
    id: 1,
    alias: 'luna',
    topic: 'Álgebra',
    statement: '2x + 3 = 11',
    answer: 'x = 4',
    timeSeconds: 20,
    frequentError: null,
    masteredTopics: null,
    learningStyle: null,
    correct: true,
    sessionId: null,
    createdAt: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

describe('course-catalog', () => {
  const course = COURSE_CATALOG[0];

  it('mantiene al menos tres cursos con asignaturas enlazadas al banco', () => {
    expect(COURSE_CATALOG.length).toBeGreaterThanOrEqual(3);
    for (const item of COURSE_CATALOG) {
      expect(item.subjects.length).toBeGreaterThan(0);
      for (const subject of item.subjects) {
        expect(subject.topic.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('calcula un curso sin intentos como estado inicial', () => {
    const progress = buildCourseProgress(course, []);

    expect(progress.attempts).toBe(0);
    expect(progress.completion).toBe(0);
    expect(progress.status).toBe('sin-iniciar');
    expect(progress.nextSubject?.subject.name).toBe(course.subjects[0].name);
  });

  it('calcula avance parcial y elige la asignatura con menor acierto', () => {
    const progress = buildCourseProgress(course, [
      sample({ id: 1, topic: 'Álgebra', correct: false }),
      sample({ id: 2, topic: 'Álgebra', correct: false }),
      sample({ id: 3, topic: 'Fracciones', correct: true }),
    ]);

    expect(progress.attempts).toBe(3);
    expect(progress.successRate).toBe(33);
    expect(progress.status).toBe('en-curso');
    expect(progress.completion).toBeGreaterThan(0);
    expect(progress.completion).toBeLessThan(100);
    expect(progress.nextSubject?.subject.name).toBe('Álgebra');
  });

  it('marca la ruta como completada cuando todas las asignaturas están dominadas', () => {
    const responses: ExerciseResponse[] = [];
    let id = 1;
    for (const subject of course.subjects) {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        responses.push(
          sample({
            id,
            topic: subject.topic,
            correct: true,
            timeSeconds: 12,
          }),
        );
        id += 1;
      }
    }

    const progress = buildCourseProgress(course, responses);

    expect(progress.attempts).toBe(course.subjects.length * 3);
    expect(progress.successRate).toBe(100);
    expect(progress.completion).toBe(100);
    expect(progress.status).toBe('completado');
  });

  it('encuentra un curso por tema y tolera temas desconocidos', () => {
    expect(courseForTopic('fracciones')?.id).toBe('numeros-en-accion');
    expect(courseForTopic('tema inexistente')).toBeNull();
    expect(findCourse('no-existe')).toBeNull();
    expect(findCourse('matematica-esencial')?.name).toBe('Matemática esencial');
  });

  it('expone etiquetas legibles de dominio', () => {
    expect(masteryLabel('inicial')).toBe('Inicial');
    expect(masteryLabel('reforzar')).toBe('Reforzar');
    expect(masteryLabel('practica')).toBe('En práctica');
    expect(masteryLabel('dominado')).toBe('Dominado');
  });
});
