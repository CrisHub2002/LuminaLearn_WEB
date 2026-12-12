import { buildRecommendation, compareTopicInsights, TopicInsight } from './exercise-insights';
import { buildReviewPlan, priorityFor } from './review-plan';

function insight(overrides: Partial<TopicInsight> = {}): TopicInsight {
  return {
    topic: 'Álgebra',
    attempts: 2,
    correct: 1,
    successRate: 50,
    averageTime: 20,
    frequentError: null,
    mastery: 'practica',
    trend: 'sin-datos',
    trendDelta: 0,
    lastPracticedAt: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

describe('review plan', () => {
  it('devuelve una cola vacía cuando no hay temas con intentos', () => {
    expect(buildReviewPlan([])).toEqual([]);
    expect(buildReviewPlan([insight({ attempts: 0, successRate: 0 })])).toEqual([]);
  });

  it('incluye como máximo tres temas por defecto', () => {
    const plan = buildReviewPlan([
      insight({ topic: 'Uno', attempts: 3, successRate: 10 }),
      insight({ topic: 'Dos', attempts: 3, successRate: 20 }),
      insight({ topic: 'Tres', attempts: 3, successRate: 30 }),
      insight({ topic: 'Cuatro', attempts: 3, successRate: 40 }),
    ]);

    expect(plan.length).toBe(3);
    expect(plan.map((item) => item.topic)).toEqual(['Uno', 'Dos', 'Tres']);
  });

  it('respeta un límite distinto y el límite cero', () => {
    const insights = [
      insight({ topic: 'Uno', successRate: 10 }),
      insight({ topic: 'Dos', successRate: 20 }),
      insight({ topic: 'Tres', successRate: 30 }),
    ];

    expect(buildReviewPlan(insights, 2).map((item) => item.topic)).toEqual(['Uno', 'Dos']);
    expect(buildReviewPlan(insights, 0)).toEqual([]);
  });

  it('ordena por tasa de acierto ascendente', () => {
    const plan = buildReviewPlan([
      insight({ topic: 'Consolidado', successRate: 80 }),
      insight({ topic: 'En riesgo', successRate: 30 }),
      insight({ topic: 'Intermedio', successRate: 55 }),
    ]);

    expect(plan.map((item) => item.topic)).toEqual(['En riesgo', 'Intermedio', 'Consolidado']);
  });

  it('desempata por tendencia ascendente', () => {
    const plan = buildReviewPlan([
      insight({ topic: 'Mejorando', successRate: 50, trendDelta: 20 }),
      insight({ topic: 'Bajando', successRate: 50, trendDelta: -10 }),
      insight({ topic: 'Estable', successRate: 50, trendDelta: 0 }),
    ]);

    expect(plan.map((item) => item.topic)).toEqual(['Bajando', 'Estable', 'Mejorando']);
  });

  it('desempata por más intentos, luego por tiempo medio descendente', () => {
    const sameRate = 50;
    const plan = buildReviewPlan([
      insight({
        topic: 'Pocos intentos',
        attempts: 2,
        successRate: sameRate,
        averageTime: 40,
        lastPracticedAt: '2026-01-01T10:00:00Z',
      }),
      insight({
        topic: 'Muchos intentos lentos',
        attempts: 4,
        successRate: sameRate,
        averageTime: 35,
        lastPracticedAt: '2026-01-01T10:00:00Z',
      }),
      insight({
        topic: 'Muchos intentos rápidos',
        attempts: 4,
        successRate: sameRate,
        averageTime: 12,
        lastPracticedAt: '2026-01-01T10:00:00Z',
      }),
    ]);

    expect(plan.map((item) => item.topic)).toEqual([
      'Muchos intentos lentos',
      'Muchos intentos rápidos',
      'Pocos intentos',
    ]);
  });

  it('desempata por la última práctica más antigua y deja las fechas inválidas al final', () => {
    const plan = buildReviewPlan([
      insight({ topic: 'Fecha inválida', lastPracticedAt: 'sin-fecha' }),
      insight({ topic: 'Reciente', lastPracticedAt: '2026-02-01T10:00:00Z' }),
      insight({ topic: 'Antigua', lastPracticedAt: '2026-01-01T10:00:00Z' }),
    ]);

    expect(plan.map((item) => item.topic)).toEqual(['Antigua', 'Reciente', 'Fecha inválida']);
  });

  it('desempata alfabéticamente con localeCompare español', () => {
    const plan = buildReviewPlan([
      insight({ topic: 'Fracciones', lastPracticedAt: '2026-01-01T10:00:00Z' }),
      insight({ topic: 'Álgebra', lastPracticedAt: '2026-01-01T10:00:00Z' }),
    ]);

    expect(plan.map((item) => item.topic)).toEqual(['Álgebra', 'Fracciones']);
  });

  it('asigna prioridad alta por debajo de 50%, media entre 50 y 79 y baja desde 80%', () => {
    expect(priorityFor(0)).toBe('alta');
    expect(priorityFor(49)).toBe('alta');
    expect(priorityFor(50)).toBe('media');
    expect(priorityFor(79)).toBe('media');
    expect(priorityFor(80)).toBe('baja');
    expect(priorityFor(100)).toBe('baja');
  });

  it('explica el motivo con porcentaje, intentos, tendencia y error frecuente', () => {
    const [item] = buildReviewPlan([
      insight({
        topic: 'Álgebra',
        attempts: 3,
        correct: 1,
        successRate: 40,
        frequentError: 'olvidé invertir el signo',
        trend: 'mejorando',
        trendDelta: 20,
      }),
    ]);

    expect(item.priority).toBe('alta');
    expect(item.reason).toContain('40%');
    expect(item.reason).toContain('3 intentos');
    expect(item.reason).toContain('Tendencia alcista');
    expect(item.reason).toContain('+20');
    expect(item.reason).toContain('olvidé invertir el signo');
    expect(item.action).toContain('2 ejercicios');
    expect(item.target).toContain('60%');
  });

  it('propone mantener el nivel con un ejercicio cuando la prioridad es baja', () => {
    const [item] = buildReviewPlan([
      insight({
        topic: 'Fracciones',
        attempts: 3,
        correct: 3,
        successRate: 85,
        mastery: 'dominado',
        trend: 'estable',
        trendDelta: 0,
      }),
    ]);

    expect(item.priority).toBe('baja');
    expect(item.action).toContain('1 ejercicio');
    expect(item.action).toContain('mantener el nivel');
    expect(item.target).toContain('mantener 80%');
  });

  it('conserva los indicadores de cada tema en el elemento de la cola', () => {
    const [item] = buildReviewPlan([
      insight({
        topic: 'Geometría',
        attempts: 4,
        successRate: 75,
        mastery: 'practica',
        trend: 'bajando',
        trendDelta: -15,
        lastPracticedAt: '2026-03-04T10:00:00Z',
      }),
    ]);

    expect(item).toEqual(
      jasmine.objectContaining({
        topic: 'Geometría',
        priority: 'media',
        mastery: 'practica',
        attempts: 4,
        successRate: 75,
        trend: 'bajando',
        trendDelta: -15,
        lastPracticedAt: '2026-03-04T10:00:00Z',
      }),
    );
  });

  it('muestra los temas disponibles sin inventar comparación con un solo intento', () => {
    const insights = [
      insight({ topic: 'Álgebra', attempts: 1, correct: 0, successRate: 0, mastery: 'inicial' }),
      insight({ topic: 'Fracciones', attempts: 1, correct: 1, successRate: 100, mastery: 'inicial' }),
    ];

    const plan = buildReviewPlan(insights);
    const recommendation = buildRecommendation(insights);

    expect(plan.map((item) => item.topic)).toEqual(['Álgebra', 'Fracciones']);
    expect(plan[0].reason).toContain('Aún sin tendencia');
    expect(recommendation.headline).toContain('Confirma');
    expect(recommendation.topic).toBe('Álgebra');
  });

  it('ordena un tema de un solo intento por su tasa antes que los comparables', () => {
    const insights = [
      insight({
        topic: 'Álgebra',
        attempts: 1,
        correct: 0,
        successRate: 0,
        mastery: 'inicial',
        trend: 'sin-datos',
        trendDelta: 0,
        lastPracticedAt: '2026-01-01T10:00:00Z',
      }),
      insight({
        topic: 'Fracciones',
        attempts: 2,
        correct: 1,
        successRate: 40,
        mastery: 'reforzar',
        trend: 'bajando',
        trendDelta: -20,
        lastPracticedAt: '2026-02-01T10:00:00Z',
      }),
      insight({
        topic: 'Geometría',
        attempts: 3,
        correct: 2,
        successRate: 60,
        mastery: 'practica',
        lastPracticedAt: '2026-03-01T10:00:00Z',
      }),
    ];

    const plan = buildReviewPlan(insights);
    const recommendation = buildRecommendation(insights);

    expect(plan.map((item) => item.topic)).toEqual(['Álgebra', 'Fracciones', 'Geometría']);
    expect(recommendation.topic).toBe(plan[0].topic);
    expect(recommendation.headline).toContain('Confirma');
  });

  it('mantiene la prioridad del plan alineada con la cola cuando el foco tiene un solo intento', () => {
    const insights = [
      insight({
        topic: 'Álgebra',
        attempts: 1,
        correct: 0,
        successRate: 0,
        mastery: 'inicial',
        trend: 'sin-datos',
        trendDelta: 0,
      }),
      insight({ topic: 'Fracciones', attempts: 2, successRate: 50 }),
      insight({ topic: 'Geometría', attempts: 2, successRate: 50 }),
    ];

    const plan = buildReviewPlan(insights);
    const recommendation = buildRecommendation(insights);

    expect(plan[0].topic).toBe('Álgebra');
    expect(plan[0].priority).toBe('alta');
    expect(recommendation.topic).toBe(plan[0].topic);
    expect(recommendation.tone).toBe('alta');
  });

  it('hace coincidir la cola y el plan de hoy con temas comparables', () => {
    const insights = [
      insight({
        topic: 'Álgebra',
        attempts: 2,
        correct: 1,
        successRate: 40,
        mastery: 'reforzar',
        trend: 'bajando',
        trendDelta: -20,
      }),
      insight({
        topic: 'Fracciones',
        attempts: 3,
        correct: 0,
        successRate: 20,
        mastery: 'reforzar',
        trend: 'bajando',
        trendDelta: -10,
      }),
      insight({
        topic: 'Geometría',
        attempts: 3,
        correct: 2,
        successRate: 60,
        mastery: 'practica',
      }),
    ];

    const plan = buildReviewPlan(insights);
    const recommendation = buildRecommendation(insights);

    expect(plan.map((item) => item.topic)).toEqual(['Fracciones', 'Álgebra', 'Geometría']);
    expect(recommendation.topic).toBe(plan[0].topic);
    expect(recommendation.headline).toContain('Refuerza');
  });

  it('mantiene el orden del comparador compartido entre cola y recomendación', () => {
    const insights = [
      insight({ topic: 'Tema A', attempts: 3, successRate: 40, trendDelta: 10 }),
      insight({ topic: 'Tema B', attempts: 3, successRate: 40, trendDelta: -10 }),
      insight({ topic: 'Tema C', attempts: 3, successRate: 40, trendDelta: 0 }),
    ];

    const plan = buildReviewPlan(insights);
    const recommendation = buildRecommendation(insights);

    expect(plan.map((item) => item.topic)).toEqual(['Tema B', 'Tema C', 'Tema A']);
    expect(recommendation.topic).toBe(plan[0].topic);
    expect([...insights].sort(compareTopicInsights)[0].topic).toBe(plan[0].topic);
  });
});
