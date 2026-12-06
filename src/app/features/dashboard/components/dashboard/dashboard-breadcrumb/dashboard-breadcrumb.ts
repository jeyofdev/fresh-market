import { Component, computed, input, output } from '@angular/core';

import { ProductFormMode } from '@shared/types/type';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-breadcrumb',
  imports: [RouterLink],
  templateUrl: './dashboard-breadcrumb.html',
})
export class DashboardBreadcrumb {
  mode = input<ProductFormMode>('edit');
  reference = input<string | undefined>(undefined);
  backLabel = input<string>('Retour à la liste des produits');

  back = output<void>();

  readonly modeLabel = computed(() =>
    this.mode() === 'edit' ? 'Mode : Modification' : 'Mode : Création',
  );

  onBackClick(event: MouseEvent): void {
    event.preventDefault();
    this.back.emit();
  }
}
