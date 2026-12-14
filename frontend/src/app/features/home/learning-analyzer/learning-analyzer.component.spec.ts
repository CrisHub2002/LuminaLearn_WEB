import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { COURSE_CATALOG } from '../../../core/catalog/course-catalog';
import { ExerciseResponse } from '../../../core/models/exercise-response';
import { LearningAnalyzerComponent } from './learning-analyzer.component';

function sample(overrides: Partial<ExerciseResponse> = {}): ExerciseResponse {
  return {
    id: 1,
    alias: 'luna',
    topic: 'Álgebra',
    statement: '2x + 3 = 11',
    answer: 'x = 4',
    timeSeconds: 20,
    frequentError: 'No invierto el signo',
    masteredTopics: null,
    learningStyle: null,
    correct: false,
    sessionId: null,
    createdAt: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

describe('LearningAnalyzerComponent', () => {
  let fixture: ComponentFixture<LearningAnalyzerComponent>;
  let component: LearningAnalyzerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningAnalyzerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LearningAnalyzerComponent);
    component = fixture.componentInstance;
  });

  it('muestra el estado vacío y desactiva el análisis sin datos', () => {
    fixture.componentRef.setInput('responses', []);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="coach-empty"]')).not.toBeNull();
    const button = fixture.nativeElement.querySelector('.coach-run') as HTMLButtonElement;
    expect(button.disabled).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('Simulación determinista · sin IA');

    let requested = false;
    component.registerPractice.subscribe(() => (requested = true));
    const action = fixture.nativeElement.querySelector(
      '[data-testid="coach-empty"] button',
    ) as HTMLButtonElement;
    expect(action.textContent).toContain('Registrar una práctica');
    action.click();
    expect(requested).toBeTrue();
  });

  it('muestra el estado listo con datos y sin iniciar la simulación', () => {
    fixture.componentRef.setInput('responses', [sample()]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="coach-idle"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[data-testid="coach-result"]')).toBeNull();
    const button = fixture.nativeElement.querySelector('.coach-run') as HTMLButtonElement;
    expect(button.disabled).toBeFalse();
  });

  it('simula las etapas y muestra un resultado determinista', fakeAsync(() => {
    fixture.componentRef.setInput('responses', [
      sample({ id: 1, topic: 'Álgebra' }),
      sample({ id: 2, topic: 'Álgebra' }),
      sample({ id: 3, topic: 'Fracciones', correct: true }),
      sample({ id: 4, topic: 'Fracciones', correct: true }),
    ]);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.coach-run') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    expect(component.scanState()).toBe('scanning');
    expect(component.progress()).toBe(25);
    expect(fixture.nativeElement.querySelector('[data-testid="coach-loading"]')).not.toBeNull();

    tick(2600);
    fixture.detectChanges();

    expect(component.scanState()).toBe('done');
    expect(component.progress()).toBe(100);
    expect(fixture.nativeElement.querySelector('[data-testid="coach-result"]')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Tu siguiente foco es Álgebra');
    expect(fixture.nativeElement.textContent).toContain('Ejercicios sugeridos');
    expect(fixture.nativeElement.textContent).toContain('reglas, no IA');
  }));

  it('emite el tema foco al iniciar la sesión y el curso al asignarlo', fakeAsync(() => {
    fixture.componentRef.setInput('responses', [
      sample({ id: 1, topic: 'Álgebra' }),
      sample({ id: 2, topic: 'Álgebra' }),
      sample({ id: 3, topic: 'Fracciones', correct: true }),
    ]);
    fixture.detectChanges();
    component.runAnalysis();
    tick(2600);
    fixture.detectChanges();

    let sessionTopic = '';
    let assignedCourse = '';
    component.startSession.subscribe((topic) => (sessionTopic = topic));
    component.assignCourse.subscribe((course) => (assignedCourse = course.id));

    const assign = fixture.nativeElement.querySelector('.coach-assign') as HTMLButtonElement;
    assign.click();
    fixture.detectChanges();

    const start = fixture.nativeElement.querySelector('.coach-start') as HTMLButtonElement;
    start.click();
    fixture.detectChanges();

    expect(sessionTopic).toBe('Álgebra');
    expect(assignedCourse).toBe('algebra-paso-a-paso');
  }));

  it('vuelve a analizar desde el resultado', fakeAsync(() => {
    fixture.componentRef.setInput('responses', [sample()]);
    fixture.detectChanges();
    component.runAnalysis();
    tick(2600);
    fixture.detectChanges();

    const reset = fixture.nativeElement.querySelector('.coach-reset') as HTMLButtonElement;
    reset.click();
    fixture.detectChanges();

    expect(component.scanState()).toBe('idle');
    expect(fixture.nativeElement.querySelector('[data-testid="coach-result"]')).toBeNull();
  }));

  it('usa el curso activo si contiene el tema foco', fakeAsync(() => {
    fixture.componentRef.setInput('responses', [
      sample({ id: 1, topic: 'Álgebra' }),
      sample({ id: 2, topic: 'Álgebra' }),
    ]);
    fixture.componentRef.setInput('activeCourse', COURSE_CATALOG[0]);
    fixture.detectChanges();
    component.runAnalysis();
    tick(2600);
    fixture.detectChanges();

    expect(component.visibleAnalysis()?.course?.id).toBe(COURSE_CATALOG[0].id);
  }));
});
