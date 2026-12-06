import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-checkbox-field',
  imports: [],
  templateUrl: './checkbox-field.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CheckboxField),
      multi: true,
    },
  ],
})
export class CheckboxField implements ControlValueAccessor {
  id = input.required<string>();
  name = input.required<string>();
  label = input.required<string>();
  required = input<boolean>(false);
  disabledInput = input<boolean>(false, { alias: 'disabled' });
  showError = input<boolean>(false);
  errorMessage = input<string>('');

  readonly checked = signal<boolean>(false);
  readonly isDisabledFromCva = signal<boolean>(false);
  readonly isDisabled = computed(() => this.disabledInput() || this.isDisabledFromCva());

  private onChange: (val: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(nextValue: unknown): void {
    this.checked.set(Boolean(nextValue));
  }

  registerOnChange(fn: (val: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabledFromCva.set(isDisabled);
  }

  onCheckboxChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const nextValue = target.checked;
    this.checked.set(nextValue);
    this.onChange(nextValue);
    this.onTouched();
  }

  onBlur(): void {
    this.onTouched();
  }
}
