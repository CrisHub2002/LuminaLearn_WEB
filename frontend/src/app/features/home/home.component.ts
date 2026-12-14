import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { concatMap, finalize, from, toArray } from 'rxjs';
import {
  ACTIVE_COURSE_STORAGE_KEY,
  Course,
  buildCourseProgress,
  findCourse,
} from '../../core/catalog/course-catalog';
import { DEMO_ALIAS, DEMO_ALIASES, DEMO_RESPONSES } from '../../core/demo/demo-responses';
import {
  DailyActivity,
  buildResponsesCsv,
  buildWeeklySnapshot,
  formatMinutes,
  WEEKLY_GOAL,
} from '../../core/insights/exercise-metrics';
import {
  MasteryLevel,
  RecommendationTone,
  TopicInsight,
  buildRecommendation,
  buildTopicInsights,
  normalizeTopic,
} from '../../core/insights/exercise-insights';
import { buildReviewPlan } from '../../core/insights/review-plan';
import { ExerciseResponse, ExerciseResponseRequest } from '../../core/models/exercise-response';
import {
  EXERCISE_BANK,
  PracticeDifficulty,
  PracticeExercise,
} from '../../core/practice/exercise-bank';
import { ExerciseResponseService } from '../../core/services/exercise-response.service';
import { aliasWithoutEmailOrFullName } from '../../core/validators/alias.validator';
import { LearningAnalyzerComponent } from './learning-analyzer/learning-analyzer.component';
import { LearningPathComponent } from './learning-path/learning-path.component';
import { PracticeCoachComponent } from './practice-coach/practice-coach.component';
import { PracticeSessionComponent } from './practice-session/practice-session.component';
import { ReviewPlanComponent } from './review-plan/review-plan.component';

type ResponseSortOrder = 'recientes' | 'antiguas' | 'tiempo';
type WorkspaceView = 'hoy' | 'ruta' | 'coach' | 'practica' | 'progreso' | 'historial';
type PracticeMode = 'guiada' | 'sesion' | 'manual' | 'banco';

interface WorkspaceNavItem {
  readonly id: WorkspaceView;
  readonly label: string;
  readonly anchor: string;
}

interface PracticeModeItem {
  readonly id: PracticeMode;
  readonly label: string;
  readonly hint: string;
  readonly anchor: string;
}

interface WorkspaceHashTarget {
  readonly view: WorkspaceView;
  readonly anchor: string;
  readonly mode?: PracticeMode;
}

@Component({
  selector: 'app-home',
  imports: [
    ReactiveFormsModule,
    LearningPathComponent,
    LearningAnalyzerComponent,
    PracticeCoachComponent,
    PracticeSessionComponent,
    ReviewPlanComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly service = inject(ExerciseResponseService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly practiceCoach = viewChild(PracticeCoachComponent);
  private readonly practiceSession = viewChild(PracticeSessionComponent);
  private readonly learningAnalyzer = viewChild(LearningAnalyzerComponent);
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
  readonly weeklyGoal = WEEKLY_GOAL;
  readonly bankTotal = EXERCISE_BANK.length;
  readonly year = new Date().getFullYear();
  readonly workspaceViews: readonly WorkspaceNavItem[] = [
    { id: 'hoy', label: 'Hoy', anchor: 'hoy' },
    { id: 'ruta', label: 'Mi ruta', anchor: 'ruta' },
    { id: 'coach', label: 'Coach', anchor: 'vista-coach' },
    { id: 'practica', label: 'Práctica', anchor: 'practica-hub' },
    { id: 'progreso', label: 'Progreso', anchor: 'progreso' },
    { id: 'historial', label: 'Historial', anchor: 'respuestas' },
  ];
  readonly practiceModes: readonly PracticeModeItem[] = [
    { id: 'guiada', label: 'Guiada', hint: 'Un reto con pista', anchor: 'practica-guiada' },
    { id: 'sesion', label: 'Sesión de 5', hint: 'Secuencia adaptativa', anchor: 'sesion' },
    { id: 'manual', label: 'Registro manual', hint: 'Control total', anchor: 'practica' },
    { id: 'banco', label: 'Banco', hint: 'Explora ejercicios', anchor: 'banco' },
  ];
  private readonly hashTargets: Readonly<Record<string, WorkspaceHashTarget>> = {
    hoy: { view: 'hoy', anchor: 'hoy' },
    ruta: { view: 'ruta', anchor: 'ruta' },
    'catalogo-rutas': { view: 'ruta', anchor: 'catalogo-rutas' },
    coach: { view: 'coach', anchor: 'vista-coach' },
    'vista-coach': { view: 'coach', anchor: 'vista-coach' },
    'practica-hub': { view: 'practica', anchor: 'practica-hub' },
    practica: { view: 'practica', mode: 'manual', anchor: 'practica' },
    'practica-guiada': { view: 'practica', mode: 'guiada', anchor: 'practica-guiada' },
    sesion: { view: 'practica', mode: 'sesion', anchor: 'sesion' },
    banco: { view: 'practica', mode: 'banco', anchor: 'banco' },
    progreso: { view: 'progreso', anchor: 'progreso' },
    respuestas: { view: 'historial', anchor: 'respuestas' },
  };
  private readonly hashChangeHandler = (): void => this.syncViewFromHash(true);
  private hashListenerAttached = false;
  readonly activeView = signal<WorkspaceView>('hoy');
  readonly practiceMode = signal<PracticeMode>('guiada');
  readonly activeViewLabel = computed(
    () => this.workspaceViews.find((view) => view.id === this.activeView())?.label ?? 'Hoy',
  );
  readonly analysisReadiness = computed(() => {
    const responses = this.journeyResponses().length;
    if (responses === 0) {
      return 0;
    }
    const topics = new Set(this.journeyResponses().map((response) => normalizeTopic(response.topic))).size;
    return Math.min(100, 35 + responses * 4 + topics * 8);
  });
  readonly hasJourneyData = computed(() => this.journeyResponses().length > 0);
  readonly responses = signal<ExerciseResponse[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  readonly editingId = signal<number | null>(null);
  readonly editingSessionId = signal<string | null>(null);
  readonly selectedAlias = signal('');
  readonly lastAlias = signal('');
  readonly seeding = signal(false);
  readonly initialLoadComplete = signal(false);
  readonly searchTerm = signal('');
  readonly topicFilter = signal('todos');
  readonly onlyIncorrect = signal(false);
  readonly sortOrder = signal<ResponseSortOrder>('recientes');
  readonly bankTopic = signal('todos');
  readonly bankDifficulty = signal<'todas' | PracticeDifficulty>('todas');
  readonly activeCourseId = signal<string | null>(null);

  readonly activeCourse = computed(() => findCourse(this.activeCourseId()));
  readonly aliases = computed(() =>
    [...new Set(this.responses().map((response) => response.alias))].sort((left, right) =>
      left.localeCompare(right, 'es'),
    ),
  );
  readonly hasDemoData = computed(() =>
    DEMO_ALIASES.every((alias) => this.aliases().includes(alias)),
  );
  readonly scopedResponses = computed(() => {
    const alias = this.selectedAlias();
    return alias ? this.responses().filter((response) => response.alias === alias) : [];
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
  readonly reviewPlan = computed(() => buildReviewPlan(this.topicInsights()));
  readonly reviewTopics = computed(() => this.reviewPlan().map((item) => item.topic));
  readonly practiceAlias = computed(() => this.selectedAlias() || this.preferredAlias());
  readonly journeyResponses = computed(() => {
    const alias = this.practiceAlias();
    return alias
      ? this.responses().filter((response) => response.alias === alias)
      : [];
  });
  readonly activeCourseProgress = computed(() => {
    const course = this.activeCourse();
    return course ? buildCourseProgress(course, this.journeyResponses()) : null;
  });
  readonly availableTopics = computed(() =>
    [...new Set(this.scopedResponses().map((response) => response.topic.trim()))]
      .filter((topic) => topic.length > 0)
      .sort((left, right) => left.localeCompare(right, 'es')),
  );
  readonly visibleResponses = computed(() => {
    const query = normalizeTopic(this.searchTerm());
    const topic = normalizeTopic(this.topicFilter());
    const onlyIncorrect = this.onlyIncorrect();
    const filtered = this.scopedResponses().filter((response) => {
      if (onlyIncorrect && response.correct) {
        return false;
      }
      if (topic && topic !== 'todos' && normalizeTopic(response.topic) !== topic) {
        return false;
      }
      if (!query) {
        return true;
      }
      return normalizeTopic(
        [
          response.alias,
          response.topic,
          response.statement,
          response.answer,
          response.frequentError ?? '',
          response.masteredTopics ?? '',
        ].join(' '),
      ).includes(query);
    });

    return [...filtered].sort((left, right) => {
      if (this.sortOrder() === 'tiempo') {
        return right.timeSeconds - left.timeSeconds || right.id - left.id;
      }
      const leftDate = new Date(left.createdAt).getTime();
      const rightDate = new Date(right.createdAt).getTime();
      const direction = this.sortOrder() === 'antiguas' ? 1 : -1;
      return (leftDate - rightDate) * direction || (left.id - right.id) * direction;
    });
  });
  readonly visibleCount = computed(() => this.visibleResponses().length);
  readonly hasHistoryFilters = computed(
    () =>
      this.searchTerm().trim().length > 0 ||
      this.topicFilter() !== 'todos' ||
      this.onlyIncorrect() ||
      this.sortOrder() !== 'recientes',
  );
  readonly weeklySnapshot = computed(() => buildWeeklySnapshot(this.scopedResponses()));
  readonly weeklyBarMax = computed(() =>
    Math.max(1, ...this.weeklySnapshot().days.map((day) => day.attempts)),
  );
  readonly bankTopics = [...new Set(EXERCISE_BANK.map((exercise) => exercise.topic))].sort(
    (left, right) => left.localeCompare(right, 'es'),
  );
  readonly bankProgress = computed(() => {
    const progress = new Map<string, { attempts: number; correct: number }>();

    for (const response of this.scopedResponses()) {
      const key = this.bankKey(response.topic, response.statement);
      const current = progress.get(key) ?? { attempts: 0, correct: 0 };
      current.attempts += 1;
      if (response.correct) {
        current.correct += 1;
      }
      progress.set(key, current);
    }

    return progress;
  });
  readonly filteredBank = computed(() => {
    const topic = normalizeTopic(this.bankTopic());
    const difficulty = this.bankDifficulty();
    return EXERCISE_BANK.filter((exercise) => {
      const matchesTopic = topic === 'todos' || normalizeTopic(exercise.topic) === topic;
      const matchesDifficulty = difficulty === 'todas' || exercise.difficulty === difficulty;
      return matchesTopic && matchesDifficulty;
    });
  });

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
      if (!selected || !this.aliases().includes(selected)) {
        this.selectedAlias.set(this.preferredAlias());
      }
    });

    effect(() => {
      if (this.loading()) {
        return;
      }
      const selected = this.topicFilter();
      if (selected === 'todos') {
        return;
      }
      const exists = this.availableTopics().some(
        (topic) => normalizeTopic(topic) === normalizeTopic(selected),
      );
      if (!exists) {
        this.topicFilter.set('todos');
      }
    });
  }

  ngOnInit(): void {
    this.restoreActiveCourse();
    this.syncViewFromHash(false);
    this.loadResponses();
    if (typeof window !== 'undefined' && !this.hashListenerAttached) {
      window.addEventListener('hashchange', this.hashChangeHandler);
      this.hashListenerAttached = true;
    }
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined' && this.hashListenerAttached) {
      window.removeEventListener('hashchange', this.hashChangeHandler);
      this.hashListenerAttached = false;
    }
  }

  loadResponses(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service
      .list()
      .pipe(
        finalize(() => {
          const firstLoad = !this.initialLoadComplete();
          this.loading.set(false);
          this.initialLoadComplete.set(true);
          if (firstLoad && typeof window !== 'undefined' && window.location.hash) {
            this.syncViewFromHash(true);
          }
        }),
      )
      .subscribe({
        next: (responses) => {
          this.responses.set(responses);
          if (!this.lastAlias()) {
            const preferred = responses.find((response) =>
              DEMO_ALIASES.some((alias) => alias === response.alias),
            );
            if (preferred) {
              this.lastAlias.set(preferred.alias);
            }
          }
          const selected = this.selectedAlias();
          if (!selected || !this.aliases().includes(selected)) {
            this.selectedAlias.set(this.preferredAlias());
          }
        },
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
        this.selectedAlias.set(request.alias);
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
    this.selectedAlias.set(alias);
    this.notice.set('Práctica guiada registrada. Tu plan y tus indicadores se actualizaron.');
    this.loadResponses();
  }

  onSessionSaved(alias: string): void {
    this.lastAlias.set(alias);
    this.selectedAlias.set(alias);
    this.notice.set('Intento de la sesión guardado. Tu plan y tus indicadores se actualizaron.');
    this.loadResponses();
  }

  onReviewPractice(topic: string): void {
    this.startPracticeSession(topic);
    this.openPractice('sesion');
  }

  onCoursePractice(topic: string): void {
    this.startPracticeSession(topic);
    this.openPractice('sesion');
  }

  onCoachSession(topic: string): void {
    this.startPracticeSession(topic);
    this.openPractice('sesion');
  }

  assignCourse(course: Course): void {
    this.activeCourseId.set(course.id);
    try {
      localStorage.setItem(ACTIVE_COURSE_STORAGE_KEY, course.id);
    } catch {
      // El navegador puede bloquear el almacenamiento; la ruta sigue activa en esta sesión.
    }
    this.notice.set(
      `Ruta "${course.name}" asignada. Tu avance se calculará con el alias visible.`,
    );
  }

  openView(view: WorkspaceView, anchor: string, event?: Event): void {
    event?.preventDefault();
    this.activeView.set(view);
    this.updateHash(anchor);
    this.scheduleScroll(anchor);
  }

  openPractice(mode: PracticeMode, event?: Event): void {
    event?.preventDefault();
    const target = this.practiceModes.find((item) => item.id === mode)?.anchor ?? 'practica-hub';
    this.activeView.set('practica');
    this.practiceMode.set(mode);
    this.updateHash(target);
    this.scheduleScroll(target);
  }

  setPracticeMode(mode: PracticeMode): void {
    this.practiceMode.set(mode);
    const target = this.practiceModes.find((item) => item.id === mode)?.anchor ?? 'practica-hub';
    this.updateHash(target);
  }

  openCoachAnalysis(): void {
    if (!this.hasJourneyData()) {
      return;
    }
    this.activeView.set('coach');
    this.updateHash('vista-coach');
    this.scheduleScroll('vista-coach');
    setTimeout(() => this.learningAnalyzer()?.runAnalysis(), 120);
  }

  onAliasChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedAlias.set(select.value);
    if (select.value) {
      this.lastAlias.set(select.value);
    }
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  onTopicFilterChange(event: Event): void {
    this.topicFilter.set((event.target as HTMLSelectElement).value);
  }

  onOnlyIncorrectChange(event: Event): void {
    this.onlyIncorrect.set((event.target as HTMLInputElement).checked);
  }

  onSortChange(event: Event): void {
    this.sortOrder.set((event.target as HTMLSelectElement).value as ResponseSortOrder);
  }

  clearHistoryFilters(): void {
    this.searchTerm.set('');
    this.topicFilter.set('todos');
    this.onlyIncorrect.set(false);
    this.sortOrder.set('recientes');
  }

  onBankTopicChange(event: Event): void {
    this.bankTopic.set((event.target as HTMLSelectElement).value);
  }

  onBankDifficultyChange(event: Event): void {
    this.bankDifficulty.set((event.target as HTMLSelectElement).value as 'todas' | PracticeDifficulty);
  }

  clearBankFilters(): void {
    this.bankTopic.set('todos');
    this.bankDifficulty.set('todas');
  }

  difficultyLabel(difficulty: PracticeDifficulty): string {
    switch (difficulty) {
      case 'facil':
        return 'Fácil';
      case 'media':
        return 'Media';
      case 'dificil':
        return 'Difícil';
    }
  }

  practiceFromBank(exercise: PracticeExercise): void {
    this.openPractice('guiada');
    this.practiceCoach()?.startExercise(exercise);
  }

  exportCsv(): void {
    const responses = this.visibleResponses();
    if (responses.length === 0) {
      this.notice.set('No hay respuestas visibles para exportar.');
      return;
    }

    const blob = new Blob([`\uFEFF${buildResponsesCsv(responses)}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lumina-learn-respuestas-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    this.notice.set(`${responses.length} respuestas exportadas a CSV.`);
  }

  weeklyBarHeight(day: DailyActivity): number {
    if (day.attempts === 0) {
      return 0;
    }
    return Math.max(12, Math.round((day.attempts * 100) / this.weeklyBarMax()));
  }

  correctShare(day: DailyActivity): number {
    return day.attempts === 0 ? 0 : Math.round((day.correct * 100) / day.attempts);
  }

  duration(totalSeconds: number): string {
    return formatMinutes(totalSeconds);
  }

  bankAttempts(exercise: PracticeExercise): number {
    return this.bankProgress().get(this.bankKey(exercise.topic, exercise.statement))?.attempts ?? 0;
  }

  bankAccuracy(exercise: PracticeExercise): number {
    const progress = this.bankProgress().get(this.bankKey(exercise.topic, exercise.statement));
    return progress && progress.attempts > 0
      ? Math.round((progress.correct * 100) / progress.attempts)
      : 0;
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
          this.lastAlias.set(DEMO_ALIAS);
          this.notice.set('21 prácticas de ejemplo cargadas. Explora el plan y el progreso por tema.');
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
    this.editingSessionId.set(response.sessionId);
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
    this.openPractice('manual');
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

  private startPracticeSession(topic: string): void {
    this.practiceSession()?.start(topic, this.practiceAlias());
  }

  private preferredAlias(): string {
    const aliases = this.aliases();
    const last = this.lastAlias();
    if (last && aliases.includes(last)) {
      return last;
    }
    return DEMO_ALIASES.find((alias) => aliases.includes(alias)) ?? aliases[0] ?? '';
  }

  private syncViewFromHash(scroll: boolean): void {
    if (typeof window === 'undefined') {
      return;
    }
    const hash = window.location.hash.replace(/^#/, '').trim();
    const target = this.hashTargets[hash];
    if (!target) {
      return;
    }
    this.activeView.set(target.view);
    if (target.mode) {
      this.practiceMode.set(target.mode);
    }
    if (scroll) {
      this.scheduleScroll(target.anchor);
    }
  }

  private updateHash(anchor: string): void {
    if (typeof window === 'undefined' || !anchor || window.location.hash === `#${anchor}`) {
      return;
    }
    try {
      window.history.replaceState(null, '', `#${anchor}`);
    } catch {
      // La navegación por vistas sigue funcionando aunque el navegador bloquee el historial.
    }
  }

  private scheduleScroll(anchor: string): void {
    setTimeout(() => {
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  }

  private restoreActiveCourse(): void {
    try {
      const stored = localStorage.getItem(ACTIVE_COURSE_STORAGE_KEY);
      if (stored && findCourse(stored)) {
        this.activeCourseId.set(stored);
      } else if (stored) {
        localStorage.removeItem(ACTIVE_COURSE_STORAGE_KEY);
      }
    } catch {
      // La app funciona sin persistencia si el navegador bloquea localStorage.
    }
  }

  private bankKey(topic: string, statement: string): string {
    return `${normalizeTopic(topic)}|${normalizeTopic(statement)}`;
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
      sessionId: this.editingSessionId(),
    };
  }

  private resetForm(): void {
    this.editingId.set(null);
    this.editingSessionId.set(null);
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
