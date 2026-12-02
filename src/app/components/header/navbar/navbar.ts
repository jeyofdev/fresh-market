import { ActiveRouteType, HeaderVariant } from '@app/types/type';
import { Component, input, output } from '@angular/core';

import { Logo } from '@app/components/ui/logo/logo';
import { LucideAngularModule } from 'lucide-angular';
import { NavLink } from '@app/components/header/nav-link/nav-link';
import { RouterLink } from '@angular/router';
import { SearchBar } from '@app/components/header/search-bar/search-bar';

@Component({
  selector: 'app-navbar',
  imports: [LucideAngularModule, RouterLink, Logo, NavLink, SearchBar],
  templateUrl: './navbar.html',
})
export class Navbar {
  variant = input<HeaderVariant>('default');
  searchQuery = input<string>('');
  cartCount = input<number>(2);
  activeRoute = input<ActiveRouteType>('');

  searchChange = output<string>();
  navigate = output<ActiveRouteType>();

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchChange.emit(target.value);
    console.log('Search input changed:', target.value);
  }

  onNavClick(event: Event, route: ActiveRouteType): void {
    event.preventDefault();
    this.navigate.emit(route);
  }
}
