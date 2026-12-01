import { Component, input, output, signal } from '@angular/core';

import { Logo } from '@app/components/ui/logo/logo';
import { LucideAngularModule } from 'lucide-angular';
import { NavLink } from '@app/components/header/nav-link/nav-link';
import { RouterLink } from '@angular/router';

type ActiveRouteType = 'home' | 'panier' | 'connexion';

@Component({
  selector: 'app-navbar',
  imports: [LucideAngularModule, RouterLink, Logo, NavLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  searchQuery = input<string>('');
  cartCount = input<number>(2);
  activeRoute = input<ActiveRouteType>('home');

  navigate = output<ActiveRouteType>();

  onNavClick(event: Event, route: ActiveRouteType): void {
    event.preventDefault();
    this.navigate.emit(route);
  }
}
