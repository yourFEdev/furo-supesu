import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseSkeletonComponent } from './base-skeleton.component';

describe('BaseSkeletonComponent', () => {
  let fixture: ComponentFixture<BaseSkeletonComponent>;
  let component: BaseSkeletonComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseSkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseSkeletonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use text variant by default', () => {
    expect(component.variant()).toBe('text');
  });

  it('should apply circle variant', () => {
    fixture.componentRef.setInput('variant', 'circle');

    expect(component.skeletonClasses).toContain('rounded-full');
  });

  it('should apply rect variant', () => {
    fixture.componentRef.setInput('variant', 'rect');

    expect(component.skeletonClasses).toContain('rounded-xl');
  });

  it('should apply animation by default', () => {
    expect(component.skeletonClasses).toContain('animate-pulse');
  });

  it('should remove animation when disabled', () => {
    fixture.componentRef.setInput('animate', false);

    expect(component.skeletonClasses).not.toContain('animate-pulse');
  });

  it('should apply custom width and height', () => {
    fixture.componentRef.setInput('width', '200px');
    fixture.componentRef.setInput('height', '50px');
    fixture.detectChanges();

    const element = fixture.nativeElement.querySelector('div');

    expect(element.style.width).toBe('200px');
    expect(element.style.height).toBe('50px');
  });
});
