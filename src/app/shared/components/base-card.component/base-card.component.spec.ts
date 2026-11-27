import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseCardComponent } from './base-card.component';

describe('BaseCardComponent', () => {
  let fixture: ComponentFixture<BaseCardComponent>;
  let component: BaseCardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use default padding', () => {
    expect(component.padding()).toBe('md');
  });

  it('should use default variant', () => {
    expect(component.variant()).toBe('default');
  });

  it('should apply large padding', () => {
    fixture.componentRef.setInput('padding', 'lg');
    fixture.detectChanges();

    expect(component.cardClasses).toContain('p-6');
  });

  it('should apply outlined variant', () => {
    fixture.componentRef.setInput('variant', 'outlined');
    fixture.detectChanges();

    expect(component.cardClasses).toContain('border-slate-300');
  });

  it('should apply hover styles when hoverable', () => {
    fixture.componentRef.setInput('hoverable', true);
    fixture.detectChanges();

    expect(component.cardClasses).toContain('hover:shadow-md');
  });
});
