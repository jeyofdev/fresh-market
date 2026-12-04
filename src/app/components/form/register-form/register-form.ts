import { Component, effect, input, model, output, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { AuthFormField } from '@app/components/ui/form/auth-form-field/auth-form-field';
import { FormGlobalError } from '@app/components/error/form-global-error/form-global-error';
import { FormSubmitButton } from '@app/components/button/form-submit-button/form-submit-button';
import { RegisterCredentials } from '@app/model/register-credentials.model';

@Component({
  selector: 'app-register-form',
  imports: [FormsModule, FormGlobalError, AuthFormField, FormSubmitButton],
  templateUrl: './register-form.html',
})
export class RegisterForm {
  private readonly registerForm = viewChild<NgForm>('registerForm');

  fullName = model<string>('');
  email = model<string>('');
  password = model<string>('');
  confirmPassword = model<string>('');

  loading = input<boolean>(false);
  globalError = input<string | null>(null);
  resetTrigger = input<number>(0);

  submitted = signal<boolean>(false);
  localError = signal<string | null>(null);

  submitRegister = output<RegisterCredentials>();
  clearError = output<void>();

  constructor() {
    effect(() => {
      const trigger = this.resetTrigger();
      if (trigger > 0) {
        this.submitted.set(false);
        this.localError.set(null);
        const form = this.registerForm();
        form?.control.markAsPristine();
        form?.control.markAsUntouched();
      }
    });
  }

  onSubmit(form: NgForm): void {
    this.submitted.set(true);
    this.localError.set(null);
    this.clearError.emit();

    if (this.password() !== this.confirmPassword()) {
      this.localError.set('Les mots de passe ne correspondent pas.');
      return;
    }

    if (form.invalid) {
      form.control.markAllAsTouched();
      this.localError.set('Veuillez corriger les champs en erreur.');
      return;
    }

    this.submitRegister.emit({
      fullName: this.fullName().trim(),
      email: this.email().trim(),
      password: this.password(),
    });
  }
}
