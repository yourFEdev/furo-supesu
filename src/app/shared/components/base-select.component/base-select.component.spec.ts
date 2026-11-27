import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseSelectComponent } from './base-select.component';

describe('BaseSelectComponent', () => {
  let fixture: ComponentFixture<BaseSelectComponent>;
  let component: BaseSelectComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseSelectComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have empty value by default', () => {
    expect(component.value()).toBe('');
  });

  it('should receive options from input', () => {
    fixture.componentRef.setInput('options', [
      { label: 'Todo', value: 'todo' },
      { label: 'Completed', value: 'completed' },
    ]);

    fixture.detectChanges();

    expect(component.options().length).toBe(2);
  });

  it('should update value through writeValue', () => {
    component.writeValue('completed');

    expect(component.value()).toBe('completed');
  });

  it('should call onChange when selection changes', () => {
    let emittedValue = '';

    component.registerOnChange((value) => {
      emittedValue = value;
    });

    component.handleChange({
      target: { value: 'in_progress' },
    } as unknown as Event);

    expect(emittedValue).toBe('in_progress');
  });

  it('should call onTouched when select loses focus', () => {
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
