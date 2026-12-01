import { Component, input } from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { Product } from '@app/model/product.model';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe],
  templateUrl: './product-card.html',
})
export class ProductCard {
  product = input.required<Product>();
}
