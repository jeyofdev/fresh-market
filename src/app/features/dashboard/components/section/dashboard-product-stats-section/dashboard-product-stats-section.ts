import { Component, input } from '@angular/core';

import { ProductStatCard } from '@features/dashboard/components/card/product-stat-card/product-stat-card';

@Component({
  selector: 'app-dashboard-product-stats-section',
  imports: [ProductStatCard],
  templateUrl: './dashboard-product-stats-section.html',
})
export class DashboardProductStatsSection {
  totalProducts = input<number>(0);
  activeCategories = input<number>(0);
  stockAlerts = input<number>(0);
}
