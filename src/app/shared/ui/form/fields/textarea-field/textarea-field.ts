import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ValidationErrors } from '@angular/forms';

import { FormErrors } from '../../form-errors/form-errors';

let nextTextareaFieldId = 0;

@Component({
  selector: 'app-textarea-field',
  imports: [FormErrors],
  templateUrl: './textarea-field.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextareaField),
      multi: true,
    },
  ],
})
export class TextareaField implements ControlValueAccessor {
  private readonly uid = ++nextTextareaFieldId;

  id = input.required<string>();
  name = input.required<string>();
  label = input.required<string>();
  rows = input<number>(2);
  placeholder = input<string>('');
  required = input<boolean>(false);
  errors = input<ValidationErrors | null | undefined>(null);
  errorMessage = input<string>('');
  showError = input<boolean>(false);

  readonly value = signal<string>('');
  readonly isDisabled = signal<boolean>(false);

  readonly inputId = computed(() => this.id() || `fm-textarea-${this.uid}`);
  readonly errorId = computed(() => `${this.inputId()}-error`);
  readonly hasError = computed(
    () => this.showError() && (Boolean(this.errorMessage()) || Boolean(this.errors())),
  );

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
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
    const nextValue = (event.target as HTMLTextAreaElement).value;
    this.value.set(nextValue);
    this.onChange(nextValue);
  }

  onBlur(): void {
    this.onTouched();
  }
}
