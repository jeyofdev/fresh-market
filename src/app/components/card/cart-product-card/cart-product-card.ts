import { Component, computed, input, output } from '@angular/core';

import { CartItemView } from '@app/model/cartItem';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-cart-product-card',
  imports: [CurrencyPipe],
  templateUrl: './cart-product-card.html',
})
export class CartProductCard {
  product = input.required<CartItemView>();
  disabled = input<boolean>(false);

  increment = output<string>();
  decrement = output<string>();
  remove = output<string>();

  readonly lineTotal = computed(() => this.product().unitPrice * this.product().quantity);
}
