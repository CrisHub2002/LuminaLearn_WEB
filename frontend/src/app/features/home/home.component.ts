import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { concatMap, finalize, from, toArray } from 'rxjs';
import { DEMO_ALIAS, DEMO_RESPONSES } from '../../core/demo/demo-responses';
import {
  MasteryLevel,
  RecommendationTone,
  TopicInsight,
  buildRecommendation,
  buildTopicInsights,
} from '../../core/insights/exercise-insights';
import { ExerciseResponse, ExerciseResponseRequest } from '../../core/models/exercise-response';
import { ExerciseResponseService } from '../../core/services/exercise-response.service';
import { aliasWithoutEmailOrFullName } from '../../core/validators/alias.validator';
import { PracticeCoachComponent } from './practice-coach/practice-coach.component';

@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule, PracticeCoachComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  private readonly service = inject(ExerciseResponseService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly formSection = viewChild<ElementRef<HTMLElement>>('formSection');
  private readonly dateFormatter = new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  private readonly emptyForm = {
    alias: '',
    topic: '',
    statement: '',
    answer: '',
    timeSeconds: 0,
    frequentError: '',
    masteredTopics: '',
    learningStyle: '',
    correct: false,
  };

  readonly skeletons = [1, 2, 3];
  readonly year = new Date().getFullYear();
  readonly responses = signal<ExerciseResponse[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  readonly editingId = signal<number | null>(null);
  readonly selectedAlias = signal('todos');
  readonly lastAlias = signal('');
  readonly seeding = signal(false);
  readonly initialLoadComplete = signal(false);

  readonly aliases = computed(() =>
    [...new Set(this.responses().map((response) => response.alias))].sort((left, right) =>
      left.localeCompare(right, 'es'),
    ),
  );
  readonly hasDemoData = computed(() => this.aliases().includes(DEMO_ALIAS));
  readonly scopedResponses = computed(() => {
    const alias = this.selectedAlias();
    return alias === 'todos'
      ? this.responses()
      : this.responses().filter((response) => response.alias === alias);
  });
  readonly total = computed(() => this.scopedResponses().length);
  readonly correctTotal = computed(
    () => this.scopedResponses().filter((response) => response.correct).length,
  );
  readonly successRate = computed(() => {
    const total = this.total();
    return total === 0 ? 0 : Math.round((this.correctTotal() * 100) / total);
  });
  readonly averageTime = computed(() => {
    const responses = this.scopedResponses();
    if (responses.length === 0) {
      return 0;
    }
    const totalTime = responses.reduce((sum, response) => sum + response.timeSeconds, 0);
    return Math.round((totalTime / responses.length) * 10) / 10;
  });
  readonly topicInsights = computed(() => buildTopicInsights(this.scopedResponses()));
  readonly recommendation = computed(() => buildRecommendation(this.topicInsights()));
  readonly practiceAlias = computed(() =>
    this.selectedAlias() === 'todos' ? this.lastAlias() : this.selectedAlias(),
  );

  readonly form = this.formBuilder.nonNullable.group({
    alias: ['', [Validators.required, Validators.maxLength(40), aliasWithoutEmailOrFullName()]],
    topic: ['', [Validators.required, Validators.maxLength(80)]],
    statement: ['', [Validators.required]],
    answer: ['', [Validators.required]],
    timeSeconds: [this.emptyForm.timeSeconds, [Validators.required, Validators.min(0)]],
    frequentError: ['', [Validators.maxLength(160)]],
    masteredTopics: ['', [Validators.maxLength(240)]],
    learningStyle: ['', [Validators.maxLength(40)]],
    correct: [false],
  });

  constructor() {
    effect(() => {
      if (this.loading()) {
        return;
      }
      const selected = this.selectedAlias();
      if (selected !== 'todos' && !this.aliases().includes(selected)) {
        this.selectedAlias.set('todos');
      }
    });
  }

  ngOnInit(): void {
    this.loadResponses();
  }

  loadResponses(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service
      .list()
      .pipe(
        finalize(() => {
          this.loading.set(false);
          this.initialLoadComplete.set(true);
        }),
      )
      .subscribe({
        next: (responses) => this.responses.set(responses),
        error: (error: unknown) =>
          this.error.set(this.errorMessage(error, 'No pudimos cargar las respuestas.')),
      });
  }

  submit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const id = this.editingId();
    const request = this.buildRequest();
    this.saving.set(true);
    this.error.set(null);
    this.notice.set(null);

    const operation =
      id === null ? this.service.create(request) : this.service.update(id, request);

    operation.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.lastAlias.set(request.alias);
        this.notice.set(
          id === null
            ? 'Práctica registrada. Tus indicadores ya están actualizados.'
            : 'Respuesta actualizada correctamente.',
        );
        this.resetForm();
        this.loadResponses();
      },
      error: (error: unknown) =>
        this.error.set(this.errorMessage(error, 'No pudimos guardar la respuesta.')),
    });
  }

  onPracticeSaved(alias: string): void {
    this.lastAlias.set(alias);
    this.notice.set('Práctica guiada registrada. Tu plan y tus indicadores se actualizaron.');
    this.loadResponses();
  }

  onAliasChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedAlias.set(select.value);
  }

  seedDemo(): void {
    if (this.seeding() || this.hasDemoData()) {
      return;
    }

    this.seeding.set(true);
    this.error.set(null);
    this.notice.set(null);

    from(DEMO_RESPONSES)
      .pipe(
        concatMap((request) => this.service.create(request)),
        toArray(),
        finalize(() => this.seeding.set(false)),
      )
      .subscribe({
        next: () => {
          this.selectedAlias.set(DEMO_ALIAS);
          this.notice.set('12 prácticas de ejemplo cargadas. Explora el plan y el progreso por tema.');
          this.loadResponses();
        },
        error: (error: unknown) => {
          const message = this.errorMessage(error, 'No pudimos cargar los datos de ejemplo.');
          this.loadResponses();
          this.error.set(message);
        },
      });
  }

  edit(response: ExerciseResponse): void {
    this.editingId.set(response.id);
    this.form.reset({
      alias: response.alias,
      topic: response.topic,
      statement: response.statement,
      answer: response.answer,
      timeSeconds: response.timeSeconds,
      frequentError: response.frequentError ?? '',
      masteredTopics: response.masteredTopics ?? '',
      learningStyle: response.learningStyle ?? '',
      correct: response.correct,
    });
    this.error.set(null);
    this.notice.set(null);
    this.formSection()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  remove(response: ExerciseResponse): void {
    const confirmed = window.confirm(`¿Eliminar la respuesta de ${response.alias}?`);
    if (!confirmed || this.deletingId() !== null) {
      return;
    }

    this.deletingId.set(response.id);
    this.error.set(null);
    this.notice.set(null);
    this.service
      .delete(response.id)
      .pipe(finalize(() => this.deletingId.set(null)))
      .subscribe({
        next: () => {
          this.responses.update((responses) =>
            responses.filter((item) => item.id !== response.id),
          );
          if (this.editingId() === response.id) {
            this.resetForm();
          }
          this.notice.set('Respuesta eliminada. La lista y los indicadores se actualizaron.');
        },
        error: (error: unknown) =>
          this.error.set(this.errorMessage(error, 'No pudimos eliminar la respuesta.')),
      });
  }

  dismissError(): void {
    this.error.set(null);
  }

  dismissNotice(): void {
    this.notice.set(null);
  }

  isInvalid(control: AbstractControl): boolean {
    return control.invalid && control.touched;
  }

  formatDate(value: string): string {
    return this.dateFormatter.format(new Date(value));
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

  trendLabel(topic: TopicInsight): string {
    switch (topic.trend) {
      case 'mejorando':
        return `↑ +${topic.trendDelta} pts`;
      case 'bajando':
        return `↓ ${Math.abs(topic.trendDelta)} pts`;
      case 'estable':
        return '→ Sin cambio';
      case 'sin-datos':
        return 'Aún sin tendencia';
    }
  }

  toneLabel(tone: RecommendationTone): string {
    switch (tone) {
      case 'alta':
        return 'Prioridad alta';
      case 'media':
        return 'Prioridad media';
      case 'baja':
        return 'Mantener';
      case 'sin-datos':
        return 'Primer paso';
    }
  }

  private buildRequest(): ExerciseResponseRequest {
    const value = this.form.getRawValue();
    return {
      alias: value.alias.trim(),
      topic: value.topic.trim(),
      statement: value.statement.trim(),
      answer: value.answer.trim(),
      timeSeconds: value.timeSeconds,
      frequentError: value.frequentError.trim() || null,
      masteredTopics: value.masteredTopics.trim() || null,
      learningStyle: value.learningStyle.trim() || null,
      correct: value.correct,
    };
  }

  private resetForm(): void {
    this.editingId.set(null);
    this.form.reset(this.emptyForm);
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No pudimos conectar con la API. Verifica que el backend esté en marcha.';
      }
      const body = error.error as { message?: unknown } | null;
      if (body && typeof body.message === 'string' && body.message.trim().length > 0) {
        return body.message;
      }
    }
    return `${fallback} Inténtalo de nuevo.`;
  }
}
