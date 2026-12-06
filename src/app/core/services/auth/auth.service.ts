import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, switchMap, throwError } from 'rxjs';

import { AuthResult } from '@features/auth/models/auth-result.model';
import { AuthUser } from '@features/auth/models/auth.model';
import { JsonServerUser } from '@core/models/json-server-user.model';
import { LocalStorageService } from '@core/services/local-storage/local-storage.service';
import { UserRole } from '@shared/types/type';
import { environment } from '@environments/environment';

export const STORAGE_KEY = 'freshmarket_user';
const USERS_API_URL = `${environment.apiUrl}/users`;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storageService = inject(LocalStorageService);
  private readonly _currentUser = signal<AuthUser | null>(this.storageService.loadFromStorage());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);
  readonly isAdmin = computed(() => this._currentUser()?.role === 'admin');

  private mapRole(role: JsonServerUser['role']): UserRole {
    return role === 'ADMIN' ? 'admin' : 'client';
  }

  private persistSession(id: string, fullName: string, email: string, role: UserRole): void {
    const user: AuthUser = { id, fullName, email, role };
    this._currentUser.set(user);
    this.storageService.saveToStorage(user);
  }

  login(email: string, password: string): Observable<AuthResult> {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return of({ success: false, error: 'Veuillez saisir une adresse e-mail valide.' });
    }

    if (!password || password.length < 6) {
      return of({
        success: false,
        error: 'Le mot de passe doit contenir au moins 6 caractères.',
      });
    }

    const params = new HttpParams().set('email', normalizedEmail);

    return this.http.get<JsonServerUser[]>(USERS_API_URL, { params }).pipe(
      catchError((err: unknown) =>
        this.handleHttpError(err, 'Impossible de vérifier les identifiants sur le serveur.'),
      ),
      map((users): AuthResult => {
        const matchedUser = users.find(
          (u) => u.email.trim().toLowerCase() === normalizedEmail && u.password === password,
        );

        if (!matchedUser) {
          return { success: false, error: 'Adresse e-mail ou mot de passe incorrect.' };
        }

        this.persistSession(
          matchedUser.id as string,
          matchedUser.fullName,
          matchedUser.email,
          this.mapRole(matchedUser.role),
        );
        return { success: true };
      }),
      catchError((err: unknown): Observable<AuthResult> => {
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Une erreur est survenue lors de la connexion.';
        return of({ success: false, error: message });
      }),
    );
  }

  register(fullName: string, email: string, password: string): Observable<AuthResult> {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = fullName.trim();

    if (!normalizedName) {
      return of({ success: false, error: 'Veuillez saisir votre nom complet.' });
    }

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return of({ success: false, error: 'Veuillez saisir une adresse e-mail valide.' });
    }

    if (!password || password.length < 6) {
      return of({
        success: false,
        error: 'Le mot de passe doit contenir au moins 6 caractères.',
      });
    }

    const params = new HttpParams().set('email', normalizedEmail);

    return this.http.get<JsonServerUser[]>(USERS_API_URL, { params }).pipe(
      catchError((err: unknown) =>
        this.handleRegisterError(err, 'Impossible de vérifier l’adresse e-mail.'),
      ),
      switchMap((existingUsers): Observable<AuthResult> => {
        const alreadyExists = existingUsers.some((u) => u.email.toLowerCase() === normalizedEmail);

        if (alreadyExists) {
          return of({
            success: false,
            error: 'Un compte existe déjà avec cette adresse e-mail.',
          });
        }

        const newUser: Omit<JsonServerUser, 'id'> = {
          fullName: normalizedName,
          email: normalizedEmail,
          password,
          role: 'USER',
        };

        return this.http.post<JsonServerUser>(USERS_API_URL, newUser).pipe(
          catchError((err: unknown) =>
            this.handleRegisterError(err, 'Impossible de créer le compte sur le serveur.'),
          ),
          map((createdUser): AuthResult => {
            const role: UserRole = createdUser.role === 'ADMIN' ? 'admin' : 'client';
            const user: AuthUser = {
              id: createdUser.id as string,
              fullName: createdUser.fullName,
              email: createdUser.email,
              role,
            };

            this._currentUser.set(user);
            this.storageService.saveToStorage(user);

            return { success: true };
          }),
        );
      }),
      catchError((err: unknown): Observable<AuthResult> => {
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Une erreur est survenue lors de l’inscription.';
        return of({ success: false, error: message });
      }),
    );
  }

  private handleRegisterError(error: unknown, fallbackMessage: string): Observable<never> {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return throwError(
          () =>
            new Error(
              'Serveur inaccessible : vérifiez que json-server est démarré sur le port 3000.',
            ),
        );
      }

      if (error.status === 409) {
        return throwError(() => new Error('Un compte existe déjà avec cette adresse e-mail.'));
      }

      if (error.status >= 500) {
        return throwError(() => new Error('Erreur interne du serveur.'));
      }
    }

    return throwError(() => new Error(fallbackMessage));
  }

  private handleHttpError(error: unknown, fallbackMessage: string): Observable<never> {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return throwError(
          () =>
            new Error(
              'Serveur inaccessible : vérifiez que json-server est démarré sur le port 3000.',
            ),
        );
      }

      if (error.status === 409) {
        return throwError(() => new Error('Un compte existe déjà avec cette adresse e-mail.'));
      }

      if (error.status >= 500) {
        return throwError(() => new Error('Erreur interne du serveur.'));
      }
    }

    return throwError(() => new Error(fallbackMessage));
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
