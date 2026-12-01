import { Component, input, output } from '@angular/core';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-logo',
  imports: [RouterLink],
  templateUrl: './logo.html',
  styleUrl: './logo.css',
})
export class Logo {
  routerLink = input<string | string[]>('/');
  brandName = input<string>('FreshMarket');
  tagline = input<string>('Primeur & Épices');
  icon = input<string>('eco');

  clicked = output<Event>();

  onClick(event: Event): void {
    this.clicked.emit(event);
  }
}
