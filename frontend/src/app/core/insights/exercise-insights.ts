import { ExerciseResponse } from '../models/exercise-response';

export type MasteryLevel = 'reforzar' | 'practica' | 'dominado' | 'inicial';
export type TopicTrend = 'mejorando' | 'estable' | 'bajando' | 'sin-datos';
export type RecommendationTone = 'alta' | 'media' | 'baja' | 'sin-datos';

export interface TopicInsight {
  topic: string;
  attempts: number;
  correct: number;
  successRate: number;
  averageTime: number;
  frequentError: string | null;
  mastery: MasteryLevel;
  trend: TopicTrend;
  trendDelta: number;
  lastPracticedAt: string;
}

export interface PracticeRecommendation {
  topic: string | null;
  mastery: MasteryLevel | null;
  error: string | null;
  headline: string;
  reason: string;
  action: string;
  target: string;
  tone: RecommendationTone;
}

export function normalizeTopic(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function comparePracticeDates(left: string, right: string): number {
  const leftTime = new Date(left).getTime();
  const rightTime = new Date(right).getTime();
  const leftValid = !Number.isNaN(leftTime);
  const rightValid = !Number.isNaN(rightTime);

  if (!leftValid && !rightValid) {
    return 0;
  }
  if (!leftValid) {
    return 1;
  }
  if (!rightValid) {
    return -1;
  }
  return leftTime - rightTime;
}

/**
 * Comparador determinista compartido por el plan de hoy y la cola de repaso.
 * Orden: tasa de acierto ascendente, tendencia ascendente, intentos descendentes,
 * tiempo medio descendente, última práctica más antigua y tema alfabético.
 * Las fechas inválidas se colocan al final para no romper el orden.
 */
export function compareTopicInsights(left: TopicInsight, right: TopicInsight): number {
  return (
    left.successRate - right.successRate ||
    left.trendDelta - right.trendDelta ||
    right.attempts - left.attempts ||
    right.averageTime - left.averageTime ||
    comparePracticeDates(left.lastPracticedAt, right.lastPracticedAt) ||
    left.topic.localeCompare(right.topic, 'es')
  );
}

function chronological(left: ExerciseResponse, right: ExerciseResponse): number {
  const leftTime = new Date(left.createdAt).getTime();
  const rightTime = new Date(right.createdAt).getTime();
  const safeLeft = Number.isNaN(leftTime) ? 0 : leftTime;
  const safeRight = Number.isNaN(rightTime) ? 0 : rightTime;
  return safeLeft === safeRight ? left.id - right.id : safeLeft - safeRight;
}

function topError(attempts: ExerciseResponse[]): string | null {
  const errors = new Map<string, { label: string; count: number; latestIndex: number }>();

  attempts.forEach((response, index) => {
    const label = response.frequentError?.trim();
    if (!label) {
      return;
    }

    const key = label.toLocaleLowerCase('es');
    const current = errors.get(key);
    if (current) {
      current.count += 1;
      current.latestIndex = index;
    } else {
      errors.set(key, { label, count: 1, latestIndex: index });
    }
  });

  return [...errors.values()]
    .sort((left, right) => right.count - left.count || right.latestIndex - left.latestIndex)
    .at(0)?.label ?? null;
}

function masteryFor(attempts: number, successRate: number): MasteryLevel {
  if (attempts < 2) {
    return 'inicial';
  }
  if (successRate < 50) {
    return 'reforzar';
  }
  if (attempts >= 3 && successRate >= 80) {
    return 'dominado';
  }
  return 'practica';
}

function trendFor(attempts: ExerciseResponse[]): { trend: TopicTrend; delta: number } {
  if (attempts.length < 4) {
    return { trend: 'sin-datos', delta: 0 };
  }

  const midpoint = Math.floor(attempts.length / 2);
  const previous = attempts.slice(0, midpoint);
  const recent = attempts.slice(midpoint);
  const previousRate = previous.filter((response) => response.correct).length / previous.length;
  const recentRate = recent.filter((response) => response.correct).length / recent.length;
  const delta = Math.round((recentRate - previousRate) * 100);

  if (delta >= 10) {
    return { trend: 'mejorando', delta };
  }
  if (delta <= -10) {
    return { trend: 'bajando', delta };
  }
  return { trend: 'estable', delta };
}

export function buildTopicInsights(responses: ExerciseResponse[]): TopicInsight[] {
  const groups = new Map<string, ExerciseResponse[]>();

  for (const response of responses) {
    const key = normalizeTopic(response.topic) || 'sin-tema';
    const group = groups.get(key);
    if (group) {
      group.push(response);
    } else {
      groups.set(key, [response]);
    }
  }

  return [...groups.values()]
    .map((group) => {
      const attempts = [...group].sort(chronological);
      const correct = attempts.filter((response) => response.correct).length;
      const successRate = Math.round((correct / attempts.length) * 100);
      const totalTime = attempts.reduce((sum, response) => sum + response.timeSeconds, 0);
      const averageTime = Math.round((totalTime / attempts.length) * 10) / 10;
      const trend = trendFor(attempts);
      const latest = attempts[attempts.length - 1];

      return {
        topic: latest.topic.trim(),
        attempts: attempts.length,
        correct,
        successRate,
        averageTime,
        frequentError: topError(attempts),
        mastery: masteryFor(attempts.length, successRate),
        trend: trend.trend,
        trendDelta: trend.delta,
        lastPracticedAt: latest.createdAt,
      };
    })
    .sort(compareTopicInsights);
}

export function buildRecommendation(insights: TopicInsight[]): PracticeRecommendation {
  const eligible = insights.filter((insight) => insight.attempts > 0);
  if (eligible.length === 0) {
    return {
      topic: null,
      mastery: null,
      error: null,
      headline: 'Tu primera pista',
      reason: 'Registra tu primera práctica para empezar a ver patrones.',
      action: 'Elige un ejercicio en la práctica guiada o registra uno manual.',
      target: 'Meta: completar 3 prácticas para generar un plan.',
      tone: 'sin-datos',
    };
  }

  const comparable = eligible.filter((insight) => insight.attempts >= 2);
  const focus = [...eligible].sort(compareTopicInsights)[0];
  if (comparable.length === 0 || focus.attempts < 2) {
    const attemptsLabel = focus.attempts === 1 ? 'un intento' : `${focus.attempts} intentos`;
    return {
      topic: focus.topic,
      mastery: focus.mastery,
      error: focus.frequentError,
      headline: `Confirma tu punto de partida en ${focus.topic}`,
      reason: `Solo hay ${attemptsLabel} registrado en este tema.`,
      action: `Registra un intento más de ${focus.topic} para comparar tu avance.`,
      target: 'Meta: completar 2 intentos en el mismo tema.',
      tone: focus.successRate < 50 ? 'alta' : focus.successRate < 80 ? 'media' : 'baja',
    };
  }

  const weakest = focus;
  const errorText = weakest.frequentError
    ? ` El error que más se repite es “${weakest.frequentError}”.`
    : ' Aún no registraste un error frecuente en este tema.';
  const tone: RecommendationTone =
    weakest.successRate < 50 ? 'alta' : weakest.successRate < 80 ? 'media' : 'baja';

  if (weakest.successRate >= 80) {
    return {
      topic: weakest.topic,
      mastery: weakest.mastery,
      error: weakest.frequentError,
      headline: 'Mantén el nivel',
      reason: `Tu tema más flojo va en ${weakest.successRate}% de aciertos en ${weakest.attempts} intentos.${errorText}`,
      action: `Haz 1 ejercicio de ${weakest.topic} para no perder el ritmo.`,
      target: 'Meta: mantener 80% o más.',
      tone: 'baja',
    };
  }

  const targetRate = weakest.successRate < 50 ? 60 : weakest.successRate < 70 ? 70 : 80;
  return {
    topic: weakest.topic,
    mastery: weakest.mastery,
    error: weakest.frequentError,
    headline:
      weakest.mastery === 'reforzar'
        ? `Refuerza ${weakest.topic}`
        : `Consolida ${weakest.topic}`,
    reason: `${weakest.successRate}% de aciertos en ${weakest.attempts} intentos.${errorText}`,
    action: `Resuelve 2 ejercicios de ${weakest.topic} y registra el error si vuelve a aparecer.`,
    target: `Meta: llegar a ${targetRate}% en los próximos 3 intentos.`,
    tone,
  };
}
