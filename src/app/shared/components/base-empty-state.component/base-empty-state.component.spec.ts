import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseEmptyStateComponent } from './base-empty-state.component';

describe('BaseEmptyStateComponent', () => {
  let fixture: ComponentFixture<BaseEmptyStateComponent>;
  let component: BaseEmptyStateComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseEmptyStateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseEmptyStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use default title', () => {
    expect(component.title()).toBe('No data found');
  });

  it('should use default description', () => {
    expect(component.description()).toBe('There is nothing to display here yet.');
  });

  it('should display custom title and description', () => {
    fixture.componentRef.setInput('title', 'No projects yet');
    fixture.componentRef.setInput('description', 'Create your first project.');

    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('No projects yet');
    expect(element.textContent).toContain('Create your first project.');
  });

  it('should not render action button without actionLabel', () => {
    const button = fixture.nativeElement.querySelector('button');

    expect(button).toBeNull();
  });

  it('should render action button when actionLabel exists', () => {
    fixture.componentRef.setInput('actionLabel', 'Create Project');
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button');

    expect(button).toBeTruthy();
    expect(button.textContent).toContain('Create Project');
  });

  it('should emit actionClick when button is clicked', () => {
    fixture.componentRef.setInput('actionLabel', 'Create Project');
    fixture.detectChanges();

    let emitted = false;

    component.actionClick.subscribe(() => {
      emitted = true;
    });

    const button = fixture.nativeElement.querySelector('button');
    button.click();

    expect(emitted).toBe(true);
  });
});
