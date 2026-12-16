import { ExerciseResponse } from '../models/exercise-response';
import {
  buildRecommendation,
  buildTopicInsights,
  normalizeTopic,
} from './exercise-insights';

function sample(overrides: Partial<ExerciseResponse> = {}): ExerciseResponse {
  return {
    id: 1,
    alias: 'luna',
    topic: 'álgebra',
    statement: '2x + 3 = 11',
    answer: 'x = 4',
    timeSeconds: 10,
    frequentError: null,
    masteredTopics: null,
    learningStyle: null,
    correct: true,
    sessionId: null,
    createdAt: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

describe('exercise insights', () => {
  it('agrupa temas sin distinguir mayúsculas ni acentos', () => {
    const insights = buildTopicInsights([
      sample({ id: 1, topic: 'Álgebra', correct: false, timeSeconds: 10 }),
      sample({ id: 2, topic: 'algebra', correct: true, timeSeconds: 20 }),
      sample({ id: 3, topic: 'Álgebra', correct: true, timeSeconds: 30 }),
      sample({ id: 4, topic: 'Fracciones', correct: true, timeSeconds: 40 }),
    ]);

    expect(insights.length).toBe(2);
    expect(insights[0].topic).toBe('Álgebra');
    expect(insights[0].attempts).toBe(3);
    expect(insights[0].correct).toBe(2);
    expect(insights[0].successRate).toBe(67);
    expect(insights[0].averageTime).toBe(20);
    expect(insights[0].mastery).toBe('practica');
    expect(insights[0].frequentError).toBeNull();
  });

  it('detecta el error más repetido y una tendencia positiva', () => {
    const responses = [
      sample({ id: 1, correct: false, frequentError: 'signo' }),
      sample({ id: 2, correct: false, frequentError: 'signo' }),
      sample({ id: 3, correct: true }),
      sample({ id: 4, correct: true }),
      sample({ id: 5, correct: false, frequentError: 'signo' }),
      sample({ id: 6, correct: true }),
    ];

    const [insight] = buildTopicInsights(responses);
    expect(insight.frequentError).toBe('signo');
    expect(insight.successRate).toBe(50);
    expect(insight.trend).toBe('mejorando');
    expect(insight.trendDelta).toBeGreaterThan(0);
  });

  it('marca un tema como dominado con tres aciertos', () => {
    const insights = buildTopicInsights([
      sample({ id: 1, correct: true }),
      sample({ id: 2, correct: true }),
      sample({ id: 3, correct: true }),
    ]);

    expect(insights[0].mastery).toBe('dominado');
    expect(insights[0].trend).toBe('sin-datos');
  });

  it('recomienda el tema más débil con una acción concreta', () => {
    const insights = buildTopicInsights([
      sample({ id: 1, topic: 'Álgebra', correct: false, frequentError: 'signo' }),
      sample({ id: 2, topic: 'Álgebra', correct: false, frequentError: 'signo' }),
      sample({ id: 3, topic: 'Fracciones', correct: true }),
      sample({ id: 4, topic: 'Fracciones', correct: true }),
    ]);
    const recommendation = buildRecommendation(insights);

    expect(recommendation.topic).toBe('Álgebra');
    expect(recommendation.headline).toContain('Refuerza');
    expect(recommendation.reason).toContain('0%');
    expect(recommendation.reason).toContain('signo');
    expect(recommendation.action).toContain('2 ejercicios');
    expect(recommendation.target).toContain('60%');
    expect(recommendation.tone).toBe('alta');
  });

  it('devuelve un plan inicial cuando no hay datos', () => {
    const recommendation = buildRecommendation([]);

    expect(recommendation.topic).toBeNull();
    expect(recommendation.headline).toBe('Tu primera pista');
    expect(recommendation.tone).toBe('sin-datos');
  });

  it('pide confirmar el punto de partida con un solo intento', () => {
    const recommendation = buildRecommendation(buildTopicInsights([sample()]));

    expect(recommendation.topic).toBe('álgebra');
    expect(recommendation.headline).toContain('Confirma');
    expect(recommendation.target).toContain('2 intentos');
  });

  it('normaliza tema con acentos y espacios', () => {
    expect(normalizeTopic('  Álgebra  ')).toBe('algebra');
  });
});
