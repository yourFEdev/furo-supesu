import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseDialogComponent } from './base-dialog.component';

describe('BaseDialogComponent', () => {
  let fixture: ComponentFixture<BaseDialogComponent>;
  let component: BaseDialogComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be closed by default', () => {
    expect(component.open()).toBe(false);
  });

  it('should not render dialog when closed', () => {
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('should render dialog when open', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();
  });

  it('should display title and description', () => {
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('title', 'Create Project');
    fixture.componentRef.setInput('description', 'Add a new project');

    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Create Project');
    expect(element.textContent).toContain('Add a new project');
  });

  it('should apply large dialog size', () => {
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();

    expect(component.dialogClasses).toContain('max-w-2xl');
  });

  it('should emit closeRequested when requestClose is called', () => {
    let emitted = false;

    component.closeRequested.subscribe(() => {
      emitted = true;
    });

    component.requestClose();

    expect(emitted).toBe(true);
  });

  it('should not emit closeRequested when backdrop closing is disabled', () => {
    let emitted = false;

    component.closeRequested.subscribe(() => {
      emitted = true;
    });

    fixture.componentRef.setInput('closeOnBackdrop', false);

    const backdrop = document.createElement('div');

    component.onBackdropClick({
      target: backdrop,
      currentTarget: backdrop,
    } as unknown as MouseEvent);

    expect(emitted).toBe(false);
  });
});
