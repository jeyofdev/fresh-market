import { Component, DestroyRef, computed, inject, signal } from '@angular/core';

import { AuthCard } from '@features/auth/components/cards/auth-card/auth-card';
import { AuthConfirmation } from '@features/auth/components/auth-confirmation/auth-confirmation';
import { AuthService } from '@core/services/auth/auth.service';
import { AuthSwitch } from '@features/auth/components/auth-switch/auth-switch';
import { FormsModule } from '@angular/forms';
import { RegisterCredentials } from '@features/auth/models/register-credentials.model';
import { RegisterForm } from '@features/auth/components/forms/register-form/register-form';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-register',
  imports: [FormsModule, AuthSwitch, AuthCard, AuthConfirmation, RegisterForm],
  templateUrl: './register.html',
})
export class Register {
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  fullName = signal<string>('');
  email = signal<string>('');
  password = signal<string>('');
  confirmPassword = signal<string>('');
  loading = signal<boolean>(false);
  globalError = signal<string | null>(null);
  resetTrigger = signal<number>(0);

  currentUser = this.authService.currentUser;

  roleLabel = computed(() => (this.currentUser()?.role === 'admin' ? 'Administrateur' : 'Client'));

  onSubmit(credentials: RegisterCredentials): void {
    this.globalError.set(null);
    this.loading.set(true);

    this.authService
      .register(credentials.fullName, credentials.email, credentials.password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.loading.set(false);
          if (!result.success) {
            this.globalError.set(result.error ?? 'Impossible de créer le compte.');
          }
        },
        error: () => {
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
    this.loading.set(false);
    this.globalError.set(null);
    this.resetTrigger.update((n) => n + 1);
  }
}
