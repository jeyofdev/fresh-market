import { Component, computed, forwardRef, input, output, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ValidationErrors } from '@angular/forms';

import { FormErrors } from '../../form-errors/form-errors';
import { TextFieldType } from '@shared/types/type';

let nextTextFieldId = 0;

@Component({
  selector: 'app-text-field',
  imports: [FormErrors],
  templateUrl: './text-field.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextField),
      multi: true,
    },
  ],
})
export class TextField implements ControlValueAccessor {
  private readonly uid = ++nextTextFieldId;

  id = input<string | undefined>(undefined);
  name = input<string>('');
  label = input.required<string>();
  type = input<TextFieldType>('text');
  placeholder = input<string>('');
  autocomplete = input<string>('off');
  required = input<boolean>(false);
  errors = input<ValidationErrors | null | undefined>(null);
  errorMessage = input<string>('');
  showError = input<boolean>(false);

  blurred = output<void>();

  readonly value = signal<string>('');
  readonly isDisabled = signal<boolean>(false);

  readonly inputId = computed(() => this.id() || `fm-text-${this.uid}`);
  readonly errorId = computed(() => `${this.inputId()}-error`);
  readonly hasError = computed(
    () => this.showError() && (Boolean(this.errorMessage()) || Boolean(this.errors())),
  );

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: unknown): void {
    this.value.set(value === null || value === undefined ? '' : String(value));
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  onInput(event: Event): void {
    const nextValue = (event.target as HTMLInputElement).value;
    this.value.set(nextValue);
    this.onChange(nextValue);
  }

  onBlur(): void {
    this.onTouched();
    this.blurred.emit();
  }
}
