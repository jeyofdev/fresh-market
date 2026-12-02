import { Component, input } from '@angular/core';

@Component({
  selector: 'app-form-submit-button',
  imports: [],
  templateUrl: './form-submit-button.html',
})
export class FormSubmitButton {
  label = input.required<string>();
  icon = input<string>('login');
  loading = input<boolean>(false);
  disabled = input<boolean>(false);
}
