import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReviewPlanItem } from '../../../core/insights/review-plan';
import { ReviewPlanComponent } from './review-plan.component';

function item(overrides: Partial<ReviewPlanItem> = {}): ReviewPlanItem {
  return {
    topic: 'Álgebra',
    priority: 'alta',
    reason: 'Acertaste 40% en 3 intentos. Tendencia estable: tu precisión se mantiene.',
    action: 'Resuelve 2 ejercicios de Álgebra y registra el error si vuelve a aparecer.',
    target: 'Meta: llegar a 60% en los próximos 3 intentos.',
    mastery: 'reforzar',
    attempts: 3,
    successRate: 40,
    trend: 'estable',
    trendDelta: 0,
    lastPracticedAt: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

describe('ReviewPlanComponent', () => {
  let fixture: ComponentFixture<ReviewPlanComponent>;
  let component: ReviewPlanComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewPlanComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewPlanComponent);
    component = fixture.componentInstance;
  });

  it('renderiza como máximo tres tarjetas aunque reciba más elementos', () => {
    const plan = [
      item({ topic: 'Álgebra' }),
      item({ topic: 'Fracciones', priority: 'media', successRate: 60, attempts: 2 }),
      item({ topic: 'Geometría', priority: 'baja', successRate: 85, attempts: 4 }),
      item({ topic: 'Biología', priority: 'media', successRate: 70, attempts: 3 }),
    ];

    fixture.componentRef.setInput('plan', plan);
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('[data-testid="review-plan-item"]');
    expect(cards.length).toBe(3);
    expect(fixture.nativeElement.textContent).not.toContain('Biología');
  });

  it('destaca visual y textualmente el primer tema de la cola', () => {
    fixture.componentRef.setInput('plan', [
      item({ topic: 'Álgebra' }),
      item({ topic: 'Fracciones', priority: 'media', successRate: 60 }),
    ]);
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll(
      '[data-testid="review-plan-item"]',
    ) as NodeListOf<HTMLElement>;
    expect(cards[0].classList).toContain('is-featured');
    expect(cards[1].classList).not.toContain('is-featured');
    expect(cards[0].textContent).toContain('Primero en tu cola');
    expect(cards[1].textContent).toContain('Posición 2 de 2');
  });

  it('muestra la prioridad con texto además del color', () => {
    fixture.componentRef.setInput('plan', [
      item({ topic: 'Álgebra', priority: 'alta', successRate: 40 }),
      item({ topic: 'Fracciones', priority: 'media', successRate: 60 }),
      item({ topic: 'Geometría', priority: 'baja', successRate: 85 }),
    ]);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Prioridad alta');
    expect(text).toContain('Prioridad media');
    expect(text).toContain('Prioridad baja');
    expect(
      fixture.nativeElement.querySelector('.review-priority[data-priority="alta"]'),
    ).not.toBeNull();
  });

  it('emite el tema exacto de la tarjeta al pulsar Iniciar sesión', () => {
    fixture.componentRef.setInput('plan', [
      item({ topic: 'Álgebra' }),
      item({ topic: 'Fracciones', priority: 'media', successRate: 60 }),
    ]);
    fixture.detectChanges();

    let requested = '';
    component.practiceRequested.subscribe((topic) => (requested = topic));

    const buttons = fixture.nativeElement.querySelectorAll(
      '.review-start',
    ) as NodeListOf<HTMLButtonElement>;
    buttons[1].click();

    expect(requested).toBe('Fracciones');
  });

  it('muestra un estado vacío con una acción para registrar la primera práctica', () => {
    fixture.componentRef.setInput('plan', []);
    fixture.detectChanges();

    const empty = fixture.nativeElement.querySelector(
      '[data-testid="review-plan-empty"]',
    ) as HTMLElement;
    expect(empty).not.toBeNull();
    expect(empty.getAttribute('role')).toBe('status');
    expect(empty.textContent).toContain('Tu cola de repaso está vacía');

    let requested = false;
    component.registerPractice.subscribe(() => (requested = true));
    const action = empty.querySelector('button') as HTMLButtonElement;
    expect(action.textContent).toContain('Registrar mi primera práctica');
    action.click();
    expect(requested).toBeTrue();
    expect(fixture.nativeElement.querySelector('.review-list')).toBeNull();
  });

  it('mantiene una jerarquía semántica de encabezados y lista ordenada', () => {
    fixture.componentRef.setInput('plan', [
      item({ topic: 'Álgebra' }),
      item({ topic: 'Fracciones', priority: 'media', successRate: 60 }),
    ]);
    fixture.detectChanges();

    const section = fixture.nativeElement.querySelector('section.review-plan') as HTMLElement;
    const title = section.querySelector('h3') as HTMLElement;
    expect(section.getAttribute('aria-labelledby')).toBe('review-plan-title');
    expect(title.id).toBe('review-plan-title');

    const list = section.querySelector('ol.review-list') as HTMLOListElement;
    expect(list).not.toBeNull();
    expect(list.children.length).toBe(2);
    expect(list.querySelectorAll('li h4').length).toBe(2);
  });

  it('expone etiquetas accesibles y datos completos en cada tarjeta', () => {
    fixture.componentRef.setInput('plan', [
      item({
        topic: 'Álgebra',
        attempts: 3,
        successRate: 40,
        trend: 'mejorando',
        trendDelta: 20,
      }),
    ]);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.review-start') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Iniciar sesión de práctica de Álgebra');
    expect(button.textContent).toContain('Iniciar sesión');

    const cardText = fixture.nativeElement.textContent;
    expect(cardText).toContain('3');
    expect(cardText).toContain('40%');
    expect(cardText).toContain('Mejorando (+20 pts)');
    expect(cardText).toContain('Reforzar');
    expect(cardText).toContain('Meta: llegar a 60%');
  });
});
