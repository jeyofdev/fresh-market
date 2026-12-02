import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { AuthCard } from '@app/components/card/auth-card/auth-card';
import { AuthConfirmation } from '@app/components/auth/auth-confirmation/auth-confirmation';
import { AuthFormField } from '@app/components/form/auth-form-field/auth-form-field';
import { AuthService } from '@app/services/auth.service';
import { AuthSwitch } from '@app/components/content/auth-switch/auth-switch';
import { FormGlobalError } from '@app/components/error/form-global-error/form-global-error';
import { FormSubmitButton } from '@app/components/button/form-submit-button/form-submit-button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [
    FormsModule,
    RouterLink,
    AuthSwitch,
    AuthCard,
    AuthFormField,
    FormSubmitButton,
    AuthConfirmation,
    FormGlobalError,
  ],
  templateUrl: './register.html',
})
export class Register {
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  fullName = signal<string>('');
  email = signal<string>('');
  password = signal<string>('');
  confirmPassword = signal<string>('');
  showPassword = signal<boolean>(false);
  submitted = signal<boolean>(false);
  loading = signal<boolean>(false);
  globalError = signal<string | null>(null);

  currentUser = this.authService.currentUser;

  roleLabel = computed(() => (this.currentUser()?.role === 'admin' ? 'Administrateur' : 'Client'));

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  onSubmit(form: NgForm): void {
    this.submitted.set(true);
    this.globalError.set(null);

    console.log('Form state:', {
      invalid: form.invalid,
      controls: form.controls,
      values: {
        fullName: this.fullName(),
        email: this.email(),
        password: this.password(),
        confirmPassword: this.confirmPassword(),
      },
    });

    if (this.password() !== this.confirmPassword()) {
      this.globalError.set('Les mots de passe ne correspondent pas.');
      return;
    }

    if (form.invalid) {
      form.control.markAllAsTouched();
      this.globalError.set('Veuillez corriger les champs en erreur.');
      return;
    }

    this.loading.set(true);

    this.authService.register(this.fullName(), this.email(), this.password()).subscribe({
      next: (result) => {
        this.loading.set(false);
        if (!result.success) {
          this.globalError.set(result.error ?? 'Impossible de créer le compte.');
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.globalError.set('Impossible de créer le compte.');
      },
    });
  }

  onLogout(): void {
    this.authService.logout();
    this.fullName.set('');
    this.email.set('');
    this.password.set('');
    this.confirmPassword.set('');
    this.submitted.set(false);
    this.loading.set(false);
    this.globalError.set(null);
  }
}
