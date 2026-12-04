import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ValidationErrors } from '@angular/forms';

import { FormErrors } from '../form-errors/form-errors';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-select-field',
  imports: [FormErrors],
  templateUrl: './select-field.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectField),
      multi: true,
    },
  ],
})
export class SelectField implements ControlValueAccessor {
  id = input.required<string>();
  name = input.required<string>();
  label = input.required<string>();
  placeholder = input<string>('Sélectionner une option');
  options = input<SelectOption[]>([]);
  required = input<boolean>(false);
  disabledInput = input<boolean>(false, { alias: 'disabled' });
  errors = input<ValidationErrors | null | undefined>(null);
  showError = input<boolean>(false);
  errorMessage = input<string>('');

  readonly value = signal<string>('');
  readonly isDisabledFromCva = signal<boolean>(false);
  readonly isDisabled = computed(() => this.disabledInput() || this.isDisabledFromCva());
  readonly errorId = computed(() => `${this.id()}-error`);
  readonly hasError = computed(
    () => this.showError() && (Boolean(this.errorMessage()) || Boolean(this.errors())),
  );

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(nextValue: unknown): void {
    this.value.set(nextValue === null || nextValue === undefined ? '' : String(nextValue));
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabledFromCva.set(isDisabled);
  }

  onSelectionChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const nextValue = target.value;
    this.value.set(nextValue);
    this.onChange(nextValue);
    this.onTouched();
  }

  onBlur(): void {
    this.onTouched();
  }
}
