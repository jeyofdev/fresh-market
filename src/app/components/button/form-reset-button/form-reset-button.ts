import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-form-reset-button',
  imports: [],
  templateUrl: './form-reset-button.html',
})
export class FormResetButton {
  label = input.required<string>();
  disabled = input<boolean>(false);

  cancelled = output<void>();

  onClick(): void {
    if (!this.disabled()) {
      this.cancelled.emit();
    }
  }
}
