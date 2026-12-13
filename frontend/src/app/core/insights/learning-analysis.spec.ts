import { COURSE_CATALOG } from '../catalog/course-catalog';
import { ExerciseResponse } from '../models/exercise-response';
import { buildLearningAnalysis } from './learning-analysis';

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
    correct: false,
    sessionId: null,
    createdAt: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

describe('learning-analysis', () => {
  it('devuelve null cuando no hay intentos', () => {
    expect(buildLearningAnalysis([])).toBeNull();
  });

  it('elige el tema foco, la evidencia y los ejercicios del tema', () => {
    const analysis = buildLearningAnalysis([
      sample({ id: 1, topic: 'Álgebra', correct: false, frequentError: 'No invierto el signo' }),
      sample({ id: 2, topic: 'Álgebra', correct: false, frequentError: 'No invierto el signo' }),
      sample({ id: 3, topic: 'Fracciones', correct: true }),
      sample({ id: 4, topic: 'Fracciones', correct: true }),
      sample({ id: 5, topic: 'Geometría', correct: true }),
    ]);

    expect(analysis).not.toBeNull();
    expect(analysis?.focus.topic).toBe('Álgebra');
    expect(analysis?.focus.successRate).toBe(0);
    expect(analysis?.strength?.topic).toBe('Fracciones');
    expect(analysis?.evidence[0]).toContain('Álgebra');
    expect(analysis?.evidence.join(' ')).toContain('No invierto el signo');
    expect(analysis?.exercises.length).toBeGreaterThan(0);
    expect(analysis?.exercises.length).toBeLessThanOrEqual(2);
    expect(analysis?.exercises.every((exercise) => exercise.topic === 'Álgebra')).toBeTrue();
    expect(analysis?.course?.id).toBe('algebra-paso-a-paso');
  });

  it('respeta el curso activo cuando contiene el tema foco', () => {
    const preferred = COURSE_CATALOG[0];
    const analysis = buildLearningAnalysis(
      [
        sample({ id: 1, topic: 'Álgebra', correct: false }),
        sample({ id: 2, topic: 'Álgebra', correct: false }),
      ],
      preferred,
    );

    expect(analysis?.course?.id).toBe(preferred.id);
  });

  it('no inventa un punto fuerte con un solo intento', () => {
    const analysis = buildLearningAnalysis([
      sample({ id: 1, topic: 'Fracciones', correct: false }),
    ]);

    expect(analysis?.strength).toBeNull();
    expect(analysis?.evidence.join(' ')).toContain('Un solo intento');
  });
});
