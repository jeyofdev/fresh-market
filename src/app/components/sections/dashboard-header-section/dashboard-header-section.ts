import { Component, input, output } from '@angular/core';

import { Button } from '@app/components/ui/button/button/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-header-section',
  imports: [RouterLink, Button],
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
  hasBackToProduct = input<boolean>(false);
  backToProductLabel = input<string>();
}
