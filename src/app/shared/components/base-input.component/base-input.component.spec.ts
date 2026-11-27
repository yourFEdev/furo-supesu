import { TestBed } from '@angular/core/testing';
import { BaseInputComponent } from './base-input.component';

describe('BaseInputComponent', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<BaseInputComponent>>;
  let component: BaseInputComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseInputComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use text type by default', () => {
    expect(component.type()).toBe('text');
  });

  it('should update value through writeValue', () => {
    component.writeValue('Andre');

    expect(component.value()).toBe('Andre');
  });

  it('should call onChange when input changes', () => {
    let emittedValue = '';

    component.registerOnChange((value) => {
      emittedValue = value;
    });

    component.handleInput({
      target: { value: 'Flowspace' },
    } as unknown as Event);

    expect(emittedValue).toBe('Flowspace');
  });

  it('should call onTouched when input loses focus', () => {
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
