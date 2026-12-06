import { Component, input } from '@angular/core';

import { ProductStatVariant } from '@shared/types/type';

@Component({
  selector: 'app-product-stat-card',
  imports: [],
  templateUrl: './product-stat-card.html',
})
export class ProductStatCard {
  label = input.required<string>();
  value = input.required<number | string>();
  icon = input.required<string>();
  valueId = input<string | undefined>(undefined);
  variant = input<ProductStatVariant>('default');
}
