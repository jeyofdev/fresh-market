import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-dashboard-header-section',
  imports: [],
  templateUrl: './dashboard-header-section.html',
})
export class DashboardHeader {
  title = input.required<string>();
  description = input.required<string>();
  hasCTA = input<boolean>(false);
  ctaLabel = input<string>('Ajouter un produit');
  ctaIcon = input<string>('add');
  buttonId = input<string>('open-add-product-btn');
  ctaClick = output<void>();
}
