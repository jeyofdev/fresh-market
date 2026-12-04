import { Component, input, model, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { AuthFormField } from '@app/components/ui/form/auth-form-field/auth-form-field';
import { FormGlobalError } from '@app/components/error/form-global-error/form-global-error';
import { FormSubmitButton } from '@app/components/button/form-submit-button/form-submit-button';
import { LoginCredentials } from '@app/model/login-credentials.model';

@Component({
  selector: 'app-login-form',
  imports: [FormsModule, FormGlobalError, AuthFormField, FormSubmitButton],
  templateUrl: './login-form.html',
})
export class LoginForm {
  email = model<string>('');
  password = model<string>('');

  loading = input<boolean>(false);
  globalError = input<string | null>(null);
  submitted = signal<boolean>(false);

  submitLogin = output<LoginCredentials>();
  clearError = output<void>();

  onSubmit(form: NgForm): void {
    this.submitted.set(true);
    this.clearError.emit();

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.submitLogin.emit({
      email: this.email(),
      password: this.password(),
    });
  }

  resetFormState(form?: NgForm): void {
    this.submitted.set(false);
    form?.control.markAsPristine();
    form?.control.markAsUntouched();
  }
}
