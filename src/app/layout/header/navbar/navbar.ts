import { ActiveRouteType, HeaderVariant } from '@shared/types/type';
import { Component, inject, input, output } from '@angular/core';

import { AuthService } from '@core/services/auth/auth.service';
import { Logo } from '@shared/ui/logo/logo';
import { LucideAngularModule } from 'lucide-angular';
import { NavLink } from '@layout/header/nav-link/nav-link';
import { RouterLink } from '@angular/router';
import { SearchBar } from '@layout/header/search-bar/search-bar';

@Component({
  selector: 'app-navbar',
  imports: [LucideAngularModule, RouterLink, Logo, NavLink, SearchBar],
  templateUrl: './navbar.html',
})
export class Navbar {
  private readonly authService = inject(AuthService);

  variant = input<HeaderVariant>('default');
  searchQuery = input<string>('');
  cartCount = input<number>(2);
  activeRoute = input<ActiveRouteType>('');
  clientLabel = input<string>();
  adminLabel = input<string>('Admin');
  adminRoute = input<string>('/dashboard');

  searchChange = output<string>();
  navigate = output<ActiveRouteType>();
  logout = output<void>();
  connectedUser = this.authService.currentUser;

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchChange.emit(target.value);
  }

  onNavClick(event: Event, route: ActiveRouteType): void {
    event.preventDefault();
    this.navigate.emit(route);
  }

  onLogoutClick(): void {
    this.logout.emit();
  }
}
