import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PracticeCoachComponent } from './practice-coach.component';

const API_URL = 'http://localhost:8080/api/exercise-responses';

describe('PracticeCoachComponent', () => {
  let fixture: ComponentFixture<PracticeCoachComponent>;
  let component: PracticeCoachComponent;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PracticeCoachComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PracticeCoachComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('recommendedTopic', 'Álgebra');
    fixture.componentRef.setInput('masteryLevel', 'reforzar');
    fixture.componentRef.setInput('defaultAlias', 'luna');
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    http.verify();
  });

  it('elige un ejercicio del tema recomendado y precarga el alias', () => {
    expect(component.exercise()?.topic).toBe('Álgebra');
    expect(component.exercise()?.difficulty).toBe('facil');
    expect(component.form.controls.alias.value).toBe('luna');
  });

  it('registra un intento correcto y emite el alias', () => {
    const exercise = component.exercise();
    expect(exercise).not.toBeNull();
    if (!exercise) {
      return;
    }

    let savedAlias = '';
    component.saved.subscribe((alias) => (savedAlias = alias));
    component.form.controls.alias.setValue('luna');
    component.form.controls.option.setValue(exercise.correctOption);
    component.submit();

    const post = http.expectOne({ method: 'POST', url: API_URL });
    expect(post.request.body).toEqual(
      jasmine.objectContaining({
        alias: 'luna',
        topic: 'Álgebra',
        answer: exercise.options[exercise.correctOption],
        correct: true,
        frequentError: null,
      }),
    );
    expect(post.request.body.timeSeconds).toBeGreaterThanOrEqual(1);

    post.flush({});
    fixture.detectChanges();

    expect(component.feedback()?.correct).toBeTrue();
    expect(savedAlias).toBe('luna');
  });

  it('guarda la pista del error cuando la respuesta es incorrecta', () => {
    const exercise = component.exercise();
    expect(exercise).not.toBeNull();
    if (!exercise) {
      return;
    }

    const wrongOption = exercise.correctOption === 0 ? 1 : 0;
    component.form.controls.alias.setValue('luna');
    component.form.controls.option.setValue(wrongOption);
    component.submit();

    const post = http.expectOne({ method: 'POST', url: API_URL });
    expect(post.request.body.correct).toBeFalse();
    expect(post.request.body.frequentError).toBe(exercise.errorHint);

    post.flush({});
    fixture.detectChanges();

    expect(component.feedback()?.correct).toBeFalse();
    expect(component.feedback()?.correctAnswer).toBe(exercise.options[exercise.correctOption]);
  });

  it('muestra el mensaje de la API si el guardado falla', () => {
    const exercise = component.exercise();
    expect(exercise).not.toBeNull();
    if (!exercise) {
      return;
    }

    component.form.controls.alias.setValue('luna');
    component.form.controls.option.setValue(exercise.correctOption);
    component.submit();

    const post = http.expectOne({ method: 'POST', url: API_URL });
    post.flush(
      { message: 'El alias no es válido.' },
      { status: 400, statusText: 'Bad Request' },
    );
    fixture.detectChanges();

    expect(component.error()).toContain('El alias no es válido.');
    expect(component.feedback()).toBeNull();
  });
});
