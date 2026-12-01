import { Component, signal } from '@angular/core';

import { HlmButtonImports } from '@app/components/ui/button/src';
import { Navbar } from './components/header/navbar/navbar';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HlmButtonImports, Navbar],
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('fresh-market');

  searchTerm = signal('');
  itemsCount = signal(2);
  currentRoute = signal<'catalogue' | 'panier' | 'connexion'>('catalogue');

  onNavigate(route: 'catalogue' | 'panier' | 'connexion'): void {
    this.currentRoute.set(route);
  }
}
