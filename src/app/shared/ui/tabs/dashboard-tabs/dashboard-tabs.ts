import { Component, input, model } from '@angular/core';

import { AdminTab } from '@shared/types/type';
import { DashboardTab } from '../dashboard-tab/dashboard-tab';

@Component({
  selector: 'app-dashboard-tabs',
  imports: [DashboardTab],
  templateUrl: './dashboard-tabs.html',
})
export class DashboardTabs {
  activeTab = model<AdminTab>('products');
  ariaLabel = input<string>("Sections d'administration");
  productsLabel = input<string>('Produits');
  categoriesLabel = input<string>('Catégories');

  selectTab(tab: AdminTab): void {
    this.activeTab.set(tab);
  }
}
