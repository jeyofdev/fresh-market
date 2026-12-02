import { Component, computed, inject, signal } from '@angular/core';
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
  selector: 'app-login',
  imports: [FormsModule, RouterLink, AuthSwitch, AuthCard, AuthFormField, FormSubmitButton, AuthConfirmation, FormGlobalError],
  templateUrl: './login.html',
})
export class Login {
  readonly authService = inject(AuthService);

  email = signal<string>('');
  password = signal<string>('');
  showPassword = signal<boolean>(false);
  submitted = signal<boolean>(false);
  globalError = signal<string | null>(null);

  currentUser = this.authService.currentUser;

  roleLabel = computed(() => (this.currentUser()?.role === 'admin' ? 'Administrateur' : 'Client'));

  sessionDescription = computed(() =>
    this.currentUser()?.role === 'admin'
      ? 'Barre de navigation adaptée : Catalogue, Espace Administrateur (Produits & Catégories) et Déconnexion.'
      : 'Barre de navigation adaptée : Catalogue, Panier persistant et Déconnexion.',
  );

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  fillDemoClient(form?: NgForm): void {
    this.email.set('client@freshmarket.fr');
    this.password.set('client123');
    this.resetFormState(form);
  }

  fillDemoAdmin(form?: NgForm): void {
    this.email.set('admin@freshmarket.fr');
    this.password.set('admin123');
    this.resetFormState(form);
  }

  onSubmit(form: NgForm): void {
    this.submitted.set(true);
    this.globalError.set(null);

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const result = this.authService.login(this.email(), this.password());

    if (!result.success) {
      this.globalError.set(result.error ?? 'Identifiants invalides.');
    }
  }

  onLogout(form?: NgForm): void {
    this.authService.logout();
    this.email.set('');
    this.password.set('');
    this.resetFormState(form);
  }

  private resetFormState(form?: NgForm): void {
    this.submitted.set(false);
    this.globalError.set(null);
    form?.control.markAsPristine();
    form?.control.markAsUntouched();
  }
}
