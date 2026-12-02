import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { ActiveRouteType } from '@app/types/type';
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
  private readonly router = inject(Router);
  protected readonly title = signal('fresh-market');
  readonly isLoginPage = computed(() => this.currentUrl() === 'auth/login');
  readonly showFooter = computed(() => !this.isLoginPage());

  searchTerm = signal('');
  itemsCount = signal(2);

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
    if (clean.startsWith('panier')) return 'panier' as ActiveRouteType;
    if (clean.startsWith('connexion') || clean.startsWith('auth/login')) {
      return 'connexion' as ActiveRouteType;
    }
    return clean as ActiveRouteType;
  });

  onNavigate(route: ActiveRouteType): void {
    this.router.navigate([route ? `/${route}` : '/']);
  }
}
