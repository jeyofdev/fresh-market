import { Component, computed, input, output } from '@angular/core';

import { ProductFormMode } from '@app/types/type';

@Component({
  selector: 'app-dashboard-breadcrump',
  imports: [],
  templateUrl: './dashboard-breadcrump.html',
})
export class DashbordBreadcrump {
  mode = input<ProductFormMode>('edit');
  reference = input<string | undefined>(undefined);
  backLabel = input<string>('Retour à la liste des produits');
  backHref = input<string>('#admin');

  back = output<void>();

  readonly modeLabel = computed(() =>
    this.mode() === 'edit' ? 'Mode : Modification' : 'Mode : Création',
  );

  onBackClick(event: MouseEvent): void {
    event.preventDefault();
    this.back.emit();
  }
}
