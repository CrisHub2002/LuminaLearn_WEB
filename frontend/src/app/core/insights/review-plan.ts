import {
  MasteryLevel,
  TopicInsight,
  TopicTrend,
  compareTopicInsights,
} from './exercise-insights';

export type ReviewPlanPriority = 'alta' | 'media' | 'baja';

export interface ReviewPlanItem {
  readonly topic: string;
  readonly priority: ReviewPlanPriority;
  readonly reason: string;
  readonly action: string;
  readonly target: string;
  readonly mastery: MasteryLevel;
  readonly attempts: number;
  readonly successRate: number;
  readonly trend: TopicTrend;
  readonly trendDelta: number;
  readonly lastPracticedAt: string;
}

export const REVIEW_PLAN_LIMIT = 3;

export function priorityFor(successRate: number): ReviewPlanPriority {
  if (successRate < 50) {
    return 'alta';
  }
  if (successRate < 80) {
    return 'media';
  }
  return 'baja';
}

function trendReason(insight: TopicInsight): string {
  switch (insight.trend) {
    case 'mejorando':
      return `Tendencia alcista: +${insight.trendDelta} puntos frente a tus primeros intentos.`;
    case 'bajando':
      return `Tendencia descendente: ${insight.trendDelta} puntos frente a tus primeros intentos.`;
    case 'estable':
      return 'Tendencia estable: tu precisión se mantiene.';
    case 'sin-datos':
      return 'Aún sin tendencia: necesitas al menos cuatro intentos para comparar.';
  }
}

function reasonFor(insight: TopicInsight): string {
  const attemptsLabel = insight.attempts === 1 ? 'intento' : 'intentos';
  const base = `Acertaste ${insight.successRate}% en ${insight.attempts} ${attemptsLabel}. ${trendReason(insight)}`;
  return insight.frequentError
    ? `${base} El error que más se repite es “${insight.frequentError}”.`
    : base;
}

function actionFor(insight: TopicInsight, priority: ReviewPlanPriority): string {
  if (priority === 'baja') {
    return `Haz 1 ejercicio de ${insight.topic} para mantener el nivel.`;
  }
  return `Resuelve 2 ejercicios de ${insight.topic} y registra el error si vuelve a aparecer.`;
}

function targetFor(insight: TopicInsight, priority: ReviewPlanPriority): string {
  if (priority === 'baja') {
    return 'Meta: mantener 80% o más.';
  }
  const targetRate = insight.successRate < 50 ? 60 : insight.successRate < 70 ? 70 : 80;
  return `Meta: llegar a ${targetRate}% en los próximos 3 intentos.`;
}

function toReviewPlanItem(insight: TopicInsight): ReviewPlanItem {
  const priority = priorityFor(insight.successRate);
  return {
    topic: insight.topic,
    priority,
    reason: reasonFor(insight),
    action: actionFor(insight, priority),
    target: targetFor(insight, priority),
    mastery: insight.mastery,
    attempts: insight.attempts,
    successRate: insight.successRate,
    trend: insight.trend,
    trendDelta: insight.trendDelta,
    lastPracticedAt: insight.lastPracticedAt,
  };
}

/**
 * Construye la cola de repaso con los temas que ya tienen al menos un intento.
 * Aplica el comparador compartido con `buildRecommendation()`: el primer tema
 * de la cola y el foco del plan de hoy coinciden, incluso cuando el tema con
 * menos aciertos tiene un solo intento.
 */
export function buildReviewPlan(insights: TopicInsight[], limit = REVIEW_PLAN_LIMIT): ReviewPlanItem[] {
  const safeLimit = Math.max(0, Math.floor(limit));
  if (safeLimit === 0) {
    return [];
  }

  const eligible = insights.filter((insight) => insight.attempts > 0);
  const sorted = [...eligible].sort(compareTopicInsights);

  return sorted.slice(0, safeLimit).map(toReviewPlanItem);
}
