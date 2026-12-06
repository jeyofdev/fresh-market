import { Component, input } from '@angular/core';

@Component({
  selector: 'app-form-global-error',
  imports: [],
  templateUrl: './form-global-error.html',
})
export class FormGlobalError {
  message = input.required<string>();
  icon = input<string>('error');
}
