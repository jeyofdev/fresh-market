import { Injectable, computed, inject, signal } from '@angular/core';

import { AuthUser } from '@app/model/auth.model';
import { LocalStorageService } from '@app/services/local-storage.service';
import { UserRole } from '@app/types/type';

export const STORAGE_KEY = 'freshmarket_user';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly storageService = inject(LocalStorageService);
  private readonly _currentUser = signal<AuthUser | null>(this.storageService.loadFromStorage());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);
  readonly isAdmin = computed(() => this._currentUser()?.role === 'admin');

  login(email: string, password: string): { success: boolean; error?: string } {
    const normalizedEmail = email.trim();

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return { success: false, error: 'Identifiants invalides.' };
    }

    if (!password || password.length < 6) {
      return { success: false, error: 'Identifiants invalides.' };
    }

    const role: UserRole = normalizedEmail.toLowerCase().includes('admin') ? 'admin' : 'client';
    const user: AuthUser = { email: normalizedEmail, role };

    this._currentUser.set(user);
    this.storageService.saveToStorage(user);

    return { success: true };
  }

  register(
    fullName: string,
    email: string,
    password: string,
  ): { success: boolean; error?: string } {
    const normalizedEmail = email.trim();
    const normalizedName = fullName.trim();

    if (!normalizedName) {
      return { success: false, error: 'Veuillez saisir votre nom complet.' };
    }

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return { success: false, error: 'Veuillez saisir une adresse e-mail valide.' };
    }

    if (!password || password.length < 6) {
      return { success: false, error: 'Le mot de passe doit contenir au moins 6 caractères.' };
    }

    const user: AuthUser = {
      email: normalizedEmail,
      role: 'client',
    };

    this._currentUser.set(user);
    this.storageService.saveToStorage(user);

    return { success: true };
  }

  logout(): void {
    this._currentUser.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}
