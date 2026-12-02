import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-dashboard-header-section',
  imports: [],
  templateUrl: './dashboard-header-section.html',
})
export class DashboardHeader {
  title = input<string>('Gestion du catalogue');
  description = input<string>(
    'Pilotez les produits, les tarifs, les niveaux de stock et les catégories du magasin.',
  );
  actionLabel = input<string>('Ajouter un produit');
  actionIcon = input<string>('add');
  buttonId = input<string>('open-add-product-btn');

  actionClick = output<void>();
}
