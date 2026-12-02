import { Component, signal } from '@angular/core';

import { DashboardHeader } from '@app/components/sections/dashboard-header-section/dashboard-header-section';

@Component({
  selector: 'app-dashboard-home',
  imports: [DashboardHeader],
  templateUrl: './dashboard-home.html',
})
export class DashboardHome {
  openAddProductModal(): void {
    console.log('open');
  }
}
