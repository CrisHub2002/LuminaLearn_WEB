import { ComponentFixture, TestBed } from '@angular/core/testing';
import { COURSE_CATALOG } from '../../../core/catalog/course-catalog';
import { ExerciseResponse } from '../../../core/models/exercise-response';
import { LearningPathComponent } from './learning-path.component';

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
    correct: true,
    sessionId: null,
    createdAt: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

describe('LearningPathComponent', () => {
  let fixture: ComponentFixture<LearningPathComponent>;
  let component: LearningPathComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningPathComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LearningPathComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('responses', []);
    fixture.detectChanges();
  });

  it('muestra el catálogo y el estado sin ruta activa', () => {
    const cards = fixture.nativeElement.querySelectorAll('[data-testid="course-card"]');
    expect(cards.length).toBe(COURSE_CATALOG.length);
    expect(fixture.nativeElement.querySelector('[data-testid="route-empty"]')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Matemática esencial');
    expect(fixture.nativeElement.textContent).toContain('Asignar a mi ruta');
  });

  it('emite el curso elegido al asignarlo', () => {
    let assigned = '';
    component.courseAssigned.subscribe((course) => (assigned = course.id));

    const buttons = fixture.nativeElement.querySelectorAll(
      '.course-assign',
    ) as NodeListOf<HTMLButtonElement>;
    buttons[1].click();

    expect(assigned).toBe(COURSE_CATALOG[1].id);
  });

  it('muestra la ruta activa con progreso y asignaturas', () => {
    fixture.componentRef.setInput('responses', [
      sample({ id: 1, topic: 'Álgebra', correct: false }),
      sample({ id: 2, topic: 'Álgebra', correct: false }),
      sample({ id: 3, topic: 'Fracciones', correct: true }),
    ]);
    fixture.componentRef.setInput('activeCourseId', 'matematica-esencial');
    fixture.componentRef.setInput('practiceAlias', 'luna');
    fixture.detectChanges();

    const active = fixture.nativeElement.querySelector('[data-testid="active-route"]');
    expect(active).not.toBeNull();
    expect(active.textContent).toContain('Matemática esencial');
    expect(active.textContent).toContain('luna');
    expect(active.textContent).toContain('Álgebra');
    expect(fixture.nativeElement.querySelectorAll('[data-testid="route-subject"]').length).toBe(4);
  });

  it('emite el tema de una asignatura al practicar', () => {
    fixture.componentRef.setInput('activeCourseId', 'matematica-esencial');
    fixture.detectChanges();

    let topic = '';
    component.practiceRequested.subscribe((requested) => (topic = requested));

    const buttons = fixture.nativeElement.querySelectorAll(
      '.route-subject-action',
    ) as NodeListOf<HTMLButtonElement>;
    buttons[0].click();

    expect(topic).toBe(COURSE_CATALOG[0].subjects[0].topic);
  });
});
