import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseBadgeComponent } from './base-badge.component';

describe('BaseBadgeComponent', () => {
  let component: BaseBadgeComponent;
  let fixture: ComponentFixture<BaseBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseBadgeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use neutral variant by default', () => {
    expect(component.variant()).toBe('neutral');
  });

  it('should apply success variant', () => {
    fixture.componentRef.setInput('variant', 'success');
    fixture.detectChanges();

    expect(component.badgeClasses).toContain('bg-green-50');
  });

  it('should apply danger variant', () => {
    fixture.componentRef.setInput('variant', 'danger');
    fixture.detectChanges();

    expect(component.badgeClasses).toContain('bg-red-50');
  });

  it('should display dot when enabled', () => {
    fixture.componentRef.setInput('dot', true);
    fixture.detectChanges();

    const dot = fixture.nativeElement.querySelector('span span');

    expect(dot).not.toBeNull();
  });

  it('should not display dot by default', () => {
    const dot = fixture.nativeElement.querySelector('span span');

    expect(dot).toBeNull();
  });
});
