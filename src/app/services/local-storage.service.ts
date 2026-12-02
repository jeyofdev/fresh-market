import { AuthUser } from '@app/model/auth.model';
import { Injectable } from '@angular/core';
import { STORAGE_KEY } from '@app/services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class LocalStorageService {
  loadFromStorage(): AuthUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);

      if (!raw) return null;

      const parsed = JSON.parse(raw) as AuthUser;

      if (parsed?.email && (parsed.role === 'client' || parsed.role === 'admin')) {
        return parsed;
      }
    } catch {}
    return null;
  }

  saveToStorage(user: AuthUser): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {}
  }
}
