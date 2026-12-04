import { Component, DestroyRef, computed, inject, signal, viewChild } from '@angular/core';

import { AuthCard } from '@app/components/card/auth-card/auth-card';
import { AuthConfirmation } from '@app/components/auth/auth-confirmation/auth-confirmation';
import { AuthService } from '@app/services/auth.service';
import { AuthSwitch } from '@app/components/content/auth-switch/auth-switch';
import { FormsModule } from '@angular/forms';
import { LoginCredentials } from '@app/model/login-credentials.model';
import { LoginForm } from '@app/components/form/login-form/login-form';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-login',
  imports: [FormsModule, AuthSwitch, AuthCard, AuthConfirmation, LoginForm],
  templateUrl: './login.html',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly formLoginRef = viewChild(LoginForm);

  email = signal<string>('');
  password = signal<string>('');
  loading = signal<boolean>(false);
  globalError = signal<string | null>(null);

  currentUser = this.authService.currentUser;

  roleLabel = computed(() => (this.currentUser()?.role === 'admin' ? 'Administrateur' : 'Client'));

  sessionDescription = computed(() =>
    this.currentUser()?.role === 'admin'
      ? 'Barre de navigation adaptée : Catalogue, Espace Administrateur (Produits & Catégories) et Déconnexion.'
      : 'Barre de navigation adaptée : Catalogue, Panier persistant et Déconnexion.',
  );

  fillDemoClient(): void {
    this.email.set('camille.laurent@freshmarket.fr');
    this.password.set('Camille123');
    this.resetParentFormState();
  }

  fillDemoAdmin(): void {
    this.email.set('alexandre.moreau@freshmarket.fr');
    this.password.set('Admin123');
    this.resetParentFormState();
  }

  onSubmit(credentials: LoginCredentials): void {
    this.globalError.set(null);
    this.loading.set(true);

    this.authService
      .login(credentials.email, credentials.password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.loading.set(false);
          if (!result.success) {
            this.globalError.set(result.error ?? 'Identifiants invalides.');
          }
        },
        error: () => {
          this.loading.set(false);
          this.globalError.set('Identifiants invalides.');
        },
      });
  }

  onLogout(): void {
    this.authService.logout();
    this.email.set('');
    this.password.set('');
    this.loading.set(false);
    this.resetParentFormState();
  }

  private resetParentFormState(): void {
    this.globalError.set(null);
    this.formLoginRef()?.resetFormState();
  }
}
