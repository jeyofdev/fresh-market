import { ActiveRouteType, HeaderVariant } from '@app/types/type';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { catchError, filter, map, of, startWith } from 'rxjs';

import { AuthService } from '@app/services/auth.service';
import { AuthUser } from '@app/model/auth.model';
import { CartService } from '@app/services/cart.service';
import { Footer } from './components/footer/footer';
import { HlmButtonImports } from '@app/components/ui/button/src';
import { Navbar } from './components/header/navbar/navbar';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HlmButtonImports, Navbar, Footer],
  templateUrl: './app.html',
})
export class App {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  protected readonly title = signal('fresh-market');
  readonly connectedUser = this.authService.currentUser;

  readonly isLoginPage = computed(() => this.currentUrl() === 'auth/login');
  readonly showFooter = computed(() => !this.isLoginPage());

  searchTerm = signal('');

  private readonly rawUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  readonly currentUrl = computed(() =>
    this.rawUrl()
      .split('?')[0]
      .replace(/^\/+|\/+$/g, ''),
  );

  readonly currentRoute = computed<ActiveRouteType>(() => {
    const clean = this.currentUrl();
    if (clean === '' || clean.startsWith('catalogue')) return '';
    if (clean.startsWith('cart')) return 'cart' as ActiveRouteType;
    if (clean.startsWith('connexion') || clean.startsWith('auth/login')) {
      return 'connexion' as ActiveRouteType;
    }
    return clean as ActiveRouteType;
  });

  readonly navbarVariant = computed<HeaderVariant>(() => {
    if (this.currentUrl().startsWith('auth')) {
      return 'auth';
    }

    const user = this.connectedUser();
    const role = user?.role?.toString().trim().toLowerCase();

    if (user && role === 'admin') {
      return 'admin';
    }

    if (user && role === 'client') {
      return 'client' as HeaderVariant;
    }

    return 'default';
  });

  readonly itemsCount = computed(() => {
    if (!this.authService.isAuthenticated()) {
      return 0;
    }
    return this.cartService.cartCount();
  });

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      const userId = user?.id;

      if (!user || userId === undefined || userId === null || String(userId).trim() === '') {
        this.cartService.activeCart.set(null);
        return;
      }

      this.cartService
        .findById(String(userId))
        .pipe(catchError(() => of(undefined)))
        .subscribe();
    });
  }

  onNavigate(route: ActiveRouteType): void {
    void this.router.navigate([route ? `/${route}` : '/']);
  }

  onLogout(): void {
    this.authService.logout();
    void this.router.navigate(['/auth/login']);
  }
}
