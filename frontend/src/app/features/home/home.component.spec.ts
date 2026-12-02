import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExerciseResponse } from '../../core/models/exercise-response';
import { HomeComponent } from './home.component';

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
    createdAt: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(API_URL).flush([]);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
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

    http.expectOne({ method: 'GET', url: API_URL }).flush([sample({ id: 7, alias: 'luna_42' })]);

    expect(component.notice()).toContain('Práctica registrada');
    expect(component.total()).toBe(1);
  });

  it('muestra el estado vacío de la lista', () => {
    const emptyState = fixture.nativeElement.querySelector('[data-testid="empty-state"]');
    expect(emptyState).not.toBeNull();
  });
});
