import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ACTIVE_COURSE_STORAGE_KEY, COURSE_CATALOG } from '../../core/catalog/course-catalog';
import { DEMO_ALIASES, DEMO_RESPONSES } from '../../core/demo/demo-responses';
import { EXERCISE_BANK } from '../../core/practice/exercise-bank';
import { ExerciseResponse } from '../../core/models/exercise-response';
import { HomeComponent } from './home.component';
import { LearningAnalyzerComponent } from './learning-analyzer/learning-analyzer.component';
import { PracticeCoachComponent } from './practice-coach/practice-coach.component';
import { PracticeSessionComponent } from './practice-session/practice-session.component';
import { ReviewPlanComponent } from './review-plan/review-plan.component';

const API_URL = 'http://localhost:8080/api/exercise-responses';

function sample(overrides: Partial<ExerciseResponse> = {}): ExerciseResponse {
  return {
    id: 1,
    alias: 'luna',
    topic: 'fracciones',
    statement: '1/2 + 1/4 = ?',
    answer: '3/4',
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

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.removeItem(ACTIVE_COURSE_STORAGE_KEY);
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne((request) => request.method === 'GET' && request.url.startsWith(API_URL)).flush([]);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  });

  it('muestra cero en los indicadores cuando no hay datos', () => {
    expect(component.total()).toBe(0);
    expect(component.successRate()).toBe(0);
    expect(component.averageTime()).toBe(0);
    expect(Number.isNaN(component.successRate())).toBeFalse();
    expect(Number.isNaN(component.averageTime())).toBeFalse();
  });

  it('calcula total, porcentaje de aciertos y tiempo medio', () => {
    component.responses.set([
      sample({ id: 1, timeSeconds: 10, correct: true }),
      sample({ id: 2, timeSeconds: 20, correct: true }),
      sample({ id: 3, timeSeconds: 30, correct: false }),
    ]);
    fixture.detectChanges();

    expect(component.total()).toBe(3);
    expect(component.correctTotal()).toBe(2);
    expect(component.successRate()).toBe(67);
    expect(component.averageTime()).toBe(20);

    const successValue = fixture.nativeElement.querySelector(
      '[data-testid="stat-success"] .stat-value',
    ) as HTMLElement;
    expect(successValue.textContent).toContain('67');
  });

  it('rechaza alias con correo o espacios y tiempos negativos', () => {
    const alias = component.form.controls.alias;
    alias.setValue('luna@example.com');
    expect(alias.hasError('aliasInvalido')).toBeTrue();

    alias.setValue('luna 42');
    expect(alias.hasError('aliasInvalido')).toBeTrue();

    alias.setValue('luna_42');
    expect(alias.hasError('aliasInvalido')).toBeFalse();

    component.form.controls.timeSeconds.setValue(-1);
    expect(component.form.controls.timeSeconds.hasError('min')).toBeTrue();
  });

  it('registra una práctica y recarga la lista', () => {
    component.form.setValue({
      alias: 'luna_42',
      topic: 'fracciones',
      statement: '1/2 + 1/4 = ?',
      answer: '3/4',
      timeSeconds: 15,
      frequentError: '',
      masteredTopics: 'suma de fracciones',
      learningStyle: 'visual',
      correct: true,
    });

    component.submit();

    const post = http.expectOne({ method: 'POST', url: API_URL });
    expect(post.request.body).toEqual(
      jasmine.objectContaining({
        alias: 'luna_42',
        timeSeconds: 15,
        frequentError: null,
        correct: true,
      }),
    );
    post.flush(sample({ id: 7, alias: 'luna_42' }));

    http
      .expectOne((request) => request.method === 'GET' && request.url.startsWith(API_URL))
      .flush([sample({ id: 7, alias: 'luna_42' })]);

    expect(component.notice()).toContain('Práctica registrada');
    expect(component.total()).toBe(1);
  });

  it('conserva el sessionId al editar y lo envía en el PUT', () => {
    const sessionId = '123e4567-e89b-42d3-a456-426614174000';
    const edited = sample({ id: 9, alias: 'luna', sessionId });
    component.responses.set([edited]);
    fixture.detectChanges();

    component.edit(edited);
    expect(component.editingId()).toBe(9);
    expect(component.editingSessionId()).toBe(sessionId);

    component.submit();
    const put = http.expectOne({ method: 'PUT', url: `${API_URL}/9` });
    expect(put.request.body.sessionId).toBe(sessionId);
    put.flush(sample({ id: 9, sessionId }));

    http
      .expectOne((request) => request.method === 'GET' && request.url.startsWith(API_URL))
      .flush([]);
    fixture.detectChanges();

    expect(component.editingSessionId()).toBeNull();
  });

  it('resetea el sessionId de edición al cancelar', () => {
    const sessionId = '123e4567-e89b-42d3-a456-426614174000';
    component.edit(sample({ id: 9, sessionId }));
    expect(component.editingSessionId()).toBe(sessionId);

    component.cancelEdit();

    expect(component.editingSessionId()).toBeNull();
  });

  it('muestra el estado vacío de la lista', () => {
    const emptyState = fixture.nativeElement.querySelector('[data-testid="empty-state"]');
    expect(emptyState).not.toBeNull();
  });

  it('filtra indicadores y lista por alias', () => {
    component.responses.set([
      sample({ id: 1, alias: 'luna', topic: 'Álgebra', correct: false, timeSeconds: 30 }),
      sample({ id: 2, alias: 'sol', topic: 'Fracciones', correct: true, timeSeconds: 10 }),
    ]);
    fixture.detectChanges();

    component.selectedAlias.set('luna');
    fixture.detectChanges();

    expect(component.total()).toBe(1);
    expect(component.successRate()).toBe(0);
    expect(component.averageTime()).toBe(30);
    expect(component.scopedResponses().length).toBe(1);
    expect(component.recommendation().topic).toBe('Álgebra');
  });

  it('muestra el plan de siguiente paso con el tema más débil', () => {
    component.responses.set([
      sample({
        id: 1,
        topic: 'Álgebra',
        correct: false,
        frequentError: 'Olvidé invertir el signo',
      }),
      sample({
        id: 2,
        topic: 'Álgebra',
        correct: false,
        frequentError: 'Olvidé invertir el signo',
      }),
      sample({ id: 3, topic: 'Fracciones', correct: true }),
    ]);
    fixture.detectChanges();

    expect(component.recommendation().tone).toBe('alta');
    expect(component.recommendation().headline).toContain('Refuerza');

    const plan = fixture.nativeElement.querySelector('[data-testid="plan-card"]') as HTMLElement;
    expect(plan.textContent).toContain('Refuerza Álgebra');
    expect(plan.textContent).toContain('Olvidé invertir el signo');
  });

  it('carga las prácticas de ejemplo y activa el primer alias de la demo', () => {
    component.seedDemo();

    for (let index = 0; index < DEMO_RESPONSES.length; index += 1) {
      const post = http.expectOne({ method: 'POST', url: API_URL });
      post.flush({});
    }

    http
      .expectOne((request) => request.method === 'GET' && request.url.startsWith(API_URL))
      .flush(DEMO_ALIASES.map((alias, index) => sample({ id: 99 + index, alias })));

    expect(component.selectedAlias()).toBe(DEMO_ALIASES[0]);
    expect(component.practiceAlias()).toBe(DEMO_ALIASES[0]);
    expect(component.hasDemoData()).toBeTrue();
    expect(component.notice()).toContain('21 prácticas de ejemplo');
  });

  it('filtra el historial por búsqueda, tema y respuestas por repasar', () => {
    component.responses.set([
      sample({
        id: 1,
        alias: 'luna',
        topic: 'Álgebra',
        statement: '2x + 3 = 11',
        correct: false,
      }),
      sample({
        id: 2,
        alias: 'luna',
        topic: 'Fracciones',
        statement: '1/2 + 1/4 = ?',
        correct: true,
      }),
      sample({
        id: 3,
        alias: 'luna',
        topic: 'Fracciones',
        statement: '3/4 - 1/4 = ?',
        correct: false,
      }),
    ]);
    fixture.detectChanges();

    component.searchTerm.set('1/2');
    fixture.detectChanges();
    expect(component.visibleResponses().map((response) => response.id)).toEqual([2]);

    component.searchTerm.set('');
    component.topicFilter.set('Fracciones');
    component.onlyIncorrect.set(true);
    fixture.detectChanges();
    expect(component.visibleResponses().map((response) => response.id)).toEqual([3]);
    expect(component.visibleCount()).toBe(1);
    expect(component.total()).toBe(3);

    component.clearHistoryFilters();
    expect(component.visibleCount()).toBe(3);
  });

  it('ordena el historial por mayor tiempo', () => {
    component.responses.set([
      sample({ id: 1, timeSeconds: 10, createdAt: '2026-01-01T10:00:00Z' }),
      sample({ id: 2, timeSeconds: 90, createdAt: '2026-01-02T10:00:00Z' }),
      sample({ id: 3, timeSeconds: 30, createdAt: '2026-01-03T10:00:00Z' }),
    ]);
    component.sortOrder.set('tiempo');
    fixture.detectChanges();

    expect(component.visibleResponses().map((response) => response.id)).toEqual([2, 3, 1]);
  });

  it('calcula actividad semanal y racha con las respuestas del alias', () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).toISOString();
    const yesterday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 1,
      12,
    ).toISOString();

    component.responses.set([
      sample({ id: 1, createdAt: today, correct: true }),
      sample({ id: 2, createdAt: yesterday, correct: false }),
    ]);
    fixture.detectChanges();

    expect(component.weeklySnapshot().attempts).toBe(2);
    expect(component.weeklySnapshot().activeDays).toBe(2);
    expect(component.weeklySnapshot().streak).toBe(2);
    expect(component.weeklySnapshot().accuracy).toBe(50);
  });

  it('filtra el banco por tema y nivel y limpia los filtros', () => {
    component.bankTopic.set('Álgebra');
    component.bankDifficulty.set('facil');
    fixture.detectChanges();

    expect(component.bankTotal).toBe(12);
    expect(component.filteredBank().map((exercise) => exercise.id)).toEqual(['algebra-1']);

    component.clearBankFilters();
    fixture.detectChanges();
    expect(component.filteredBank().length).toBe(12);
  });

  it('envía el ejercicio elegido del banco a la práctica guiada', () => {
    const coach = fixture.debugElement.query(By.directive(PracticeCoachComponent))
      .componentInstance as PracticeCoachComponent;

    component.practiceFromBank(EXERCISE_BANK[0]);
    fixture.detectChanges();

    expect(coach.exercise()?.id).toBe('algebra-1');
  });

  it('integra la sesión de práctica con el plan y recarga los indicadores al guardar', () => {
    const session = fixture.debugElement.query(By.directive(PracticeSessionComponent))
      .componentInstance as PracticeSessionComponent;

    expect(session.recommendedTopic()).toBeNull();
    expect(session.reviewTopics()).toEqual([]);

    component.responses.set([
      sample({ id: 1, topic: 'Álgebra', correct: false }),
      sample({ id: 2, topic: 'Fracciones', correct: true }),
    ]);
    fixture.detectChanges();

    expect(session.recommendedTopic()).toBe('Álgebra');
    expect(session.reviewTopics()).toEqual(['Álgebra', 'Fracciones']);

    session.saved.emit('luna_42');
    fixture.detectChanges();

    http
      .expectOne((request) => request.method === 'GET' && request.url.startsWith(API_URL))
      .flush([]);
    fixture.detectChanges();

    expect(component.lastAlias()).toBe('luna_42');
    expect(component.notice()).toContain('sesión');
  });

  it('calcula y muestra la cola de repaso priorizada', () => {
    component.responses.set([
      sample({ id: 1, topic: 'Álgebra', correct: false }),
      sample({ id: 2, topic: 'Álgebra', correct: false }),
      sample({ id: 3, topic: 'Fracciones', correct: true }),
      sample({ id: 4, topic: 'Fracciones', correct: true }),
      sample({ id: 5, topic: 'Geometría', correct: false }),
    ]);
    fixture.detectChanges();

    expect(component.reviewPlan().map((item) => item.topic)).toEqual([
      'Álgebra',
      'Geometría',
      'Fracciones',
    ]);
    expect(component.reviewTopics()).toEqual(['Álgebra', 'Geometría', 'Fracciones']);
    expect(component.recommendation().topic).toBe(component.reviewPlan()[0].topic);

    const reviewPlan = fixture.nativeElement.querySelector('app-review-plan') as HTMLElement;
    expect(reviewPlan).not.toBeNull();
    expect(reviewPlan.textContent).toContain('Primero en tu cola');
    expect(reviewPlan.textContent).toContain('Álgebra');
    expect(reviewPlan.textContent).toContain('Prioridad alta');
  });

  it('inicia la sesión con el tema de la tarjeta elegida de la cola', () => {
    component.responses.set([
      sample({ id: 1, topic: 'Álgebra', correct: false }),
      sample({ id: 2, topic: 'Fracciones', correct: true }),
    ]);
    component.lastAlias.set('luna');
    fixture.detectChanges();

    const reviewDebug = fixture.debugElement.query(By.directive(ReviewPlanComponent));
    const buttons = reviewDebug.nativeElement.querySelectorAll(
      '.review-start',
    ) as NodeListOf<HTMLButtonElement>;
    expect(buttons.length).toBe(2);

    buttons[1].click();
    fixture.detectChanges();

    const session = fixture.debugElement.query(By.directive(PracticeSessionComponent))
      .componentInstance as PracticeSessionComponent;
    expect(session.phase()).toBe('active');
    expect(session.form.controls.alias.value).toBe('luna');
    expect(session.form.controls.focusTopic.value).toBe('Fracciones');
    expect(session.exercise()?.topic).toBe('Fracciones');

    session.restart();
  });

  it('recalcula la cola de repaso después de guardar una sesión', () => {
    component.responses.set([
      sample({ id: 1, topic: 'Álgebra', correct: false }),
      sample({ id: 2, topic: 'Fracciones', correct: true }),
    ]);
    fixture.detectChanges();
    expect(component.reviewPlan()[0].topic).toBe('Álgebra');

    const session = fixture.debugElement.query(By.directive(PracticeSessionComponent))
      .componentInstance as PracticeSessionComponent;
    session.saved.emit('luna');

    http
      .expectOne((request) => request.method === 'GET' && request.url.startsWith(API_URL))
      .flush([
        sample({ id: 1, topic: 'Álgebra', correct: false }),
        sample({ id: 2, topic: 'Fracciones', correct: true }),
        sample({ id: 3, topic: 'Álgebra', correct: true }),
        sample({ id: 4, topic: 'Fracciones', correct: false }),
        sample({ id: 5, topic: 'Fracciones', correct: false }),
      ]);
    fixture.detectChanges();

    expect(component.reviewPlan()[0].topic).toBe('Fracciones');
    expect(component.reviewPlan()[0].successRate).toBe(33);
    expect(component.reviewTopics()[0]).toBe('Fracciones');
  });

  it('limita la ruta y el coach al alias que se usará para practicar', () => {
    component.responses.set([
      sample({ id: 1, alias: 'luna', topic: 'Álgebra' }),
      sample({ id: 2, alias: 'sol', topic: 'Geometría' }),
    ]);
    component.lastAlias.set('luna');
    fixture.detectChanges();

    expect(component.journeyResponses().map((response) => response.id)).toEqual([1]);
  });

  it('asigna una ruta, la persiste y muestra el progreso del alias visible', () => {
    component.responses.set([sample({ id: 1, topic: 'Álgebra', correct: false })]);
    fixture.detectChanges();

    component.assignCourse(COURSE_CATALOG[0]);
    fixture.detectChanges();

    expect(component.activeCourseId()).toBe(COURSE_CATALOG[0].id);
    expect(component.activeCourse()?.name).toBe('Matemática esencial');
    expect(localStorage.getItem(ACTIVE_COURSE_STORAGE_KEY)).toBe(COURSE_CATALOG[0].id);
    expect(component.notice()).toContain('Ruta');
    expect(fixture.nativeElement.querySelector('#ruta')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[data-testid="active-route"]')).not.toBeNull();
  });

  it('restaura la ruta activa desde localStorage', () => {
    localStorage.setItem(ACTIVE_COURSE_STORAGE_KEY, 'algebra-paso-a-paso');

    component.ngOnInit();
    http
      .expectOne((request) => request.method === 'GET' && request.url.startsWith(API_URL))
      .flush([]);

    expect(component.activeCourseId()).toBe('algebra-paso-a-paso');
    expect(component.activeCourse()?.name).toBe('Álgebra paso a paso');
  });

  it('descarta una ruta desconocida guardada en localStorage', () => {
    localStorage.setItem(ACTIVE_COURSE_STORAGE_KEY, 'curso-retirado');

    component.ngOnInit();
    http
      .expectOne((request) => request.method === 'GET' && request.url.startsWith(API_URL))
      .flush([]);

    expect(component.activeCourseId()).toBeNull();
    expect(localStorage.getItem(ACTIVE_COURSE_STORAGE_KEY)).toBeNull();
  });

  it('inicia una sesión desde una asignatura de la ruta con el alias activo', () => {
    component.responses.set([sample({ id: 1, alias: 'luna', topic: 'Fracciones' })]);
    component.lastAlias.set('luna');
    fixture.detectChanges();

    component.onCoursePractice('Fracciones');
    fixture.detectChanges();

    const session = fixture.debugElement.query(By.directive(PracticeSessionComponent))
      .componentInstance as PracticeSessionComponent;
    expect(session.phase()).toBe('active');
    expect(session.form.controls.alias.value).toBe('luna');
    expect(session.form.controls.focusTopic.value).toBe('Fracciones');
    session.restart();
  });

  it('expone la ruta y el coach en la navegación principal', () => {
    expect(fixture.nativeElement.querySelector('.main-nav a[href="#ruta"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.main-nav a[href="#coach"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-learning-path')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('app-learning-analyzer')).not.toBeNull();
  });

  it('enlaza la navegación y el plan con la sección de sesión', () => {
    expect(fixture.nativeElement.querySelector('.main-nav a[href="#sesion"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.plan-actions a[href="#sesion"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('#sesion')).not.toBeNull();
  });

  it('navega entre las vistas del workspace y marca la vista activa', () => {
    const routeLink = fixture.nativeElement.querySelector(
      '.main-nav a[href="#ruta"]',
    ) as HTMLAnchorElement;

    routeLink.click();
    fixture.detectChanges();

    expect(component.activeView()).toBe('ruta');
    expect(component.activeViewLabel()).toBe('Mi ruta');
    expect(window.location.hash).toBe('#ruta');
    expect(routeLink.getAttribute('aria-current')).toBe('page');
    expect(routeLink.classList).toContain('is-active');
  });

  it('conecta las acciones de los componentes con las vistas del workspace', () => {
    const session = fixture.debugElement.query(By.directive(PracticeSessionComponent))
      .componentInstance as PracticeSessionComponent;
    session.backToPlan.emit();
    fixture.detectChanges();
    expect(component.activeView()).toBe('progreso');

    const reviewPlan = fixture.debugElement.query(By.directive(ReviewPlanComponent))
      .componentInstance as ReviewPlanComponent;
    reviewPlan.registerPractice.emit();
    fixture.detectChanges();
    expect(component.activeView()).toBe('practica');
    expect(component.practiceMode()).toBe('manual');

    const analyzer = fixture.debugElement.query(By.directive(LearningAnalyzerComponent))
      .componentInstance as LearningAnalyzerComponent;
    analyzer.registerPractice.emit();
    fixture.detectChanges();
    expect(component.activeView()).toBe('practica');
    expect(component.practiceMode()).toBe('manual');
  });

  it('restaura la vista desde el hash y responde a cambios externos', () => {
    window.history.replaceState(null, '', '#ruta');
    component.ngOnInit();
    http
      .expectOne((request) => request.method === 'GET' && request.url.startsWith(API_URL))
      .flush([]);
    fixture.detectChanges();

    expect(component.activeView()).toBe('ruta');

    window.history.replaceState(null, '', '#sesion');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    fixture.detectChanges();

    expect(component.activeView()).toBe('practica');
    expect(component.practiceMode()).toBe('sesion');

    window.history.replaceState(null, '', '#coach');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    fixture.detectChanges();

    expect(component.activeView()).toBe('coach');
  });

  it('cambia de modo de práctica y conserva el estado de los paneles', () => {
    const coach = fixture.debugElement.query(By.directive(PracticeCoachComponent))
      .componentInstance as PracticeCoachComponent;

    component.practiceFromBank(EXERCISE_BANK[0]);
    fixture.detectChanges();
    expect(coach.exercise()?.id).toBe('algebra-1');
    expect(component.practiceMode()).toBe('guiada');

    const sessionTab = fixture.nativeElement.querySelector(
      '#practice-tab-sesion',
    ) as HTMLButtonElement;
    sessionTab.click();
    fixture.detectChanges();

    expect(component.practiceMode()).toBe('sesion');
    expect(sessionTab.getAttribute('aria-selected')).toBe('true');
    const sessionPanel = fixture.nativeElement.querySelector(
      '[aria-labelledby="practice-tab-sesion"]',
    ) as HTMLElement;
    expect(sessionPanel.classList).not.toContain('is-hidden');

    const guidedTab = fixture.nativeElement.querySelector(
      '#practice-tab-guiada',
    ) as HTMLButtonElement;
    guidedTab.click();
    fixture.detectChanges();
    expect(coach.exercise()?.id).toBe('algebra-1');
  });

  it('calcula la cobertura del análisis con los intentos del alias activo', () => {
    expect(component.analysisReadiness()).toBe(0);
    expect(component.hasJourneyData()).toBeFalse();

    component.responses.set([
      sample({ id: 1, topic: 'Álgebra', correct: false }),
      sample({ id: 2, topic: 'Fracciones', correct: true }),
      sample({ id: 3, topic: 'Geometría', correct: false }),
    ]);
    fixture.detectChanges();

    expect(component.hasJourneyData()).toBeTrue();
    expect(component.analysisReadiness()).toBeGreaterThan(0);
    expect(component.analysisReadiness()).toBeLessThanOrEqual(100);
    const intelligence = fixture.nativeElement.querySelector(
      '.intelligence-card',
    ) as HTMLElement;
    expect(intelligence.textContent).toContain('Señales listas para analizar');
    expect(intelligence.textContent).toContain('sin IA');
  });
});
