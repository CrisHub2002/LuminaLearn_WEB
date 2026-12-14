import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MasteryLevel } from '../../../core/insights/exercise-insights';
import {
  REVIEW_PLAN_LIMIT,
  ReviewPlanItem,
  ReviewPlanPriority,
} from '../../../core/insights/review-plan';

@Component({
  selector: 'app-review-plan',
  templateUrl: './review-plan.component.html',
  styleUrl: './review-plan.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewPlanComponent {
  readonly plan = input.required<readonly ReviewPlanItem[]>();
  readonly practiceRequested = output<string>();
  readonly registerPractice = output<void>();

  readonly visiblePlan = computed(() => this.plan().slice(0, REVIEW_PLAN_LIMIT));

  priorityLabel(priority: ReviewPlanPriority): string {
    switch (priority) {
      case 'alta':
        return 'Prioridad alta';
      case 'media':
        return 'Prioridad media';
      case 'baja':
        return 'Prioridad baja';
    }
  }

  masteryLabel(mastery: MasteryLevel): string {
    switch (mastery) {
      case 'reforzar':
        return 'Reforzar';
      case 'practica':
        return 'En práctica';
      case 'dominado':
        return 'Dominado';
      case 'inicial':
        return 'Inicial';
    }
  }

  trendLabel(item: ReviewPlanItem): string {
    switch (item.trend) {
      case 'mejorando':
        return `Mejorando (+${item.trendDelta} pts)`;
      case 'bajando':
        return `Bajando (${item.trendDelta} pts)`;
      case 'estable':
        return 'Estable';
      case 'sin-datos':
        return 'Sin tendencia aún';
    }
  }

  requestPractice(topic: string): void {
    this.practiceRequested.emit(topic);
  }
}
