import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

let nextFieldId = 0;

@Component({
  selector: 'app-auth-form-field',
  imports: [],
  templateUrl: './auth-form-field.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AuthFormField),
      multi: true,
    },
  ],
})
export class AuthFormField implements ControlValueAccessor {
  private readonly uid = ++nextFieldId;

  label = input.required<string>();
  icon = input.required<string>();
  type = input<'text' | 'email' | 'password'>('text');
  placeholder = input<string>('');
  autocomplete = input<string>('off');
  errorMessage = input<string>('');
  showError = input<boolean>(false);
  togglePassword = input<boolean>(false);

  readonly value = signal<string>('');
  readonly isDisabled = signal<boolean>(false);
  readonly passwordVisible = signal<boolean>(false);

  readonly inputId = computed(() => `fm-field-${this.uid}`);
  readonly errorId = computed(() => `${this.inputId()}-error`);

  readonly resolvedType = computed<'text' | 'email' | 'password'>(() => {
    if (this.type() === 'password' && this.togglePassword()) {
      return this.passwordVisible() ? 'text' : 'password';
    }
    return this.type();
  });

  readonly hasError = computed(() => this.showError() && Boolean(this.errorMessage()));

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
    const nextValue = (event.target as HTMLInputElement).value;
    this.value.set(nextValue);
    this.onChange(nextValue);
  }

  onBlur(): void {
    this.onTouched();
  }

  toggleVisibility(): void {
    this.passwordVisible.update((visible) => !visible);
  }
}
