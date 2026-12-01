import { ActiveRouteType, Navbar } from './components/header/navbar/navbar';
import { Component, signal } from '@angular/core';

import { Footer } from './components/footer/footer';
import { HlmButtonImports } from '@app/components/ui/button/src';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HlmButtonImports, Navbar, Footer],
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('fresh-market');

  searchTerm = signal('');
  itemsCount = signal(2);
  currentRoute = signal<ActiveRouteType>('');

  onNavigate(route: ActiveRouteType): void {
    this.currentRoute.set(route);
  }
}
