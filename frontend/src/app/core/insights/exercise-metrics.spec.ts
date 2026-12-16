import {
  buildResponsesCsv,
  buildWeeklySnapshot,
  formatMinutes,
} from './exercise-metrics';
import { ExerciseResponse } from '../models/exercise-response';

function response(overrides: Partial<ExerciseResponse> = {}): ExerciseResponse {
  return {
    id: 1,
    alias: 'luna',
    topic: 'Álgebra',
    statement: '2x + 3 = 11',
    answer: 'x = 4',
    timeSeconds: 30,
    frequentError: null,
    masteredTopics: null,
    learningStyle: null,
    correct: true,
    sessionId: null,
    createdAt: new Date(2026, 11, 3, 10).toISOString(),
    ...overrides,
  };
}

function localIso(year: number, month: number, day: number): string {
  return new Date(year, month, day, 10).toISOString();
}

describe('exercise metrics', () => {
  it('construye el resumen de los últimos siete días y la racha', () => {
    const now = new Date(2026, 11, 3, 18);
    const snapshot = buildWeeklySnapshot(
      [
        response({ id: 1, createdAt: localIso(2026, 11, 3), correct: true, timeSeconds: 60 }),
        response({ id: 2, createdAt: localIso(2026, 11, 2), correct: false, timeSeconds: 120 }),
        response({ id: 3, createdAt: localIso(2026, 11, 1), correct: true, timeSeconds: 30 }),
        response({ id: 4, createdAt: localIso(2026, 10, 26), correct: true, timeSeconds: 50 }),
      ],
      now,
      3,
    );

    expect(snapshot.attempts).toBe(3);
    expect(snapshot.correct).toBe(2);
    expect(snapshot.accuracy).toBe(67);
    expect(snapshot.activeDays).toBe(3);
    expect(snapshot.streak).toBe(3);
    expect(snapshot.goalProgress).toBe(100);
    expect(snapshot.goalRemaining).toBe(0);
    expect(snapshot.previousAttempts).toBe(1);
    expect(snapshot.attemptsDelta).toBe(2);
    expect(snapshot.accuracyDelta).toBe(-33);
    expect(snapshot.days[6].isToday).toBeTrue();
  });

  it('mantiene la racha si hoy todavía no hay actividad pero ayer sí', () => {
    const now = new Date(2026, 11, 3, 18);
    const snapshot = buildWeeklySnapshot(
      [
        response({ id: 1, createdAt: localIso(2026, 11, 2) }),
        response({ id: 2, createdAt: localIso(2026, 11, 1) }),
      ],
      now,
    );

    expect(snapshot.streak).toBe(2);
    expect(snapshot.activeDays).toBe(2);
  });

  it('calcula la meta semanal y deja la comparación sin base cuando no hay historial previo', () => {
    const now = new Date(2026, 11, 3, 18);
    const snapshot = buildWeeklySnapshot(
      [response({ createdAt: localIso(2026, 11, 3) })],
      now,
      4,
    );

    expect(snapshot.goal).toBe(4);
    expect(snapshot.goalProgress).toBe(25);
    expect(snapshot.goalRemaining).toBe(3);
    expect(snapshot.accuracyDelta).toBeNull();
  });

  it('exporta las respuestas a CSV escapando comillas y comas', () => {
    const csv = buildResponsesCsv([
      response({
        alias: 'Lu, "Luna"',
        statement: '¿Cuánto es 1/2 + 1/4?',
        frequentError: 'Sumó los denominadores',
        correct: false,
      }),
    ]);

    expect(csv).toContain('id,alias,tema,enunciado,respuesta');
    expect(csv).toContain('"Lu, ""Luna"""');
    expect(csv).toContain('"no"');
    expect(csv).toContain('"Sumó los denominadores"');
  });

  it('formatea segundos y minutos para la interfaz', () => {
    expect(formatMinutes(45)).toBe('45 s');
    expect(formatMinutes(90)).toBe('1.5 min');
  });
});
