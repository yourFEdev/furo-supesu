import { TestBed } from '@angular/core/testing';
import { BaseTextareaComponent } from './base-textarea.component';

describe('BaseTextareaComponent', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<BaseTextareaComponent>>;
  let component: BaseTextareaComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseTextareaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseTextareaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use 4 rows by default', () => {
    expect(component.rows()).toBe(4);
  });

  it('should update value through writeValue', () => {
    component.writeValue('Project description');

    expect(component.value()).toBe('Project description');
  });

  it('should call onChange when textarea changes', () => {
    let emittedValue = '';

    component.registerOnChange((value) => {
      emittedValue = value;
    });

    component.handleInput({
      target: { value: 'New description' },
    } as unknown as Event);

    expect(emittedValue).toBe('New description');
  });

  it('should call onTouched when textarea loses focus', () => {
    let touched = false;

    component.registerOnTouched(() => {
      touched = true;
    });

    component.handleBlur();

    expect(touched).toBe(true);
  });

  it('should be disabled when setDisabledState is true', () => {
    component.setDisabledState(true);

    expect(component.isDisabled()).toBe(true);
  });
});
