import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseDatepickerComponent } from './base-datepicker.component';

describe('BaseDatepickerComponent', () => {
  let fixture: ComponentFixture<BaseDatepickerComponent>;
  let component: BaseDatepickerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseDatepickerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseDatepickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have null value by default', () => {
    expect(component.value()).toBe(null);
  });

  it('should update value through writeValue', () => {
    const date = new Date(2026, 10, 27);

    component.writeValue(date);

    expect(component.value()).toEqual(date);
  });

  it('should accept date string through writeValue', () => {
    component.writeValue('2026-11-27');

    expect(component.value()?.getFullYear()).toBe(2026);
    expect(component.value()?.getMonth()).toBe(10);
    expect(component.value()?.getDate()).toBe(27);
  });

  it('should return null for invalid date string', () => {
    component.writeValue('invalid-date');

    expect(component.value()).toBe(null);
  });

  it('should call onChange when date changes', () => {
    let emittedValue: Date | null = null;
    const date = new Date(2026, 10, 27);

    component.registerOnChange((value) => {
      emittedValue = value;
    });

    component.handleDateChange(date);

    expect(emittedValue).toEqual(date);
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
