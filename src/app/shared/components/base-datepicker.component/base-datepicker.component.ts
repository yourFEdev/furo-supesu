import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  selector: 'app-base-datepicker',
  standalone: true,
  imports: [MatFormFieldModule, MatInputModule, MatDatepickerModule, MatNativeDateModule],
  templateUrl: './base-datepicker.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => BaseDatepickerComponent),
      multi: true,
    },
  ],
})
export class BaseDatepickerComponent implements ControlValueAccessor {
  label = input('');
  placeholder = input('Select date');
  hint = input('');
  errorMessage = input('');
  invalid = input(false);
  required = input(false);
  disabled = input(false);

  min = input<Date | null>(null);
  max = input<Date | null>(null);

  value = signal<Date | null>(null);
  formDisabled = signal(false);

  isDisabled = computed(() => this.disabled() || this.formDisabled());

  private onChange: (value: Date | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: Date | string | null): void {
    if (!value) {
      this.value.set(null);
      return;
    }

    const date = value instanceof Date ? value : new Date(`${value}T00:00:00`);

    this.value.set(Number.isNaN(date.getTime()) ? null : date);
  }

  registerOnChange(fn: (value: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  handleDateChange(value: Date | null): void {
    this.value.set(value);
    this.onChange(value);
  }

  handleBlur(): void {
    this.onTouched();
  }
}
