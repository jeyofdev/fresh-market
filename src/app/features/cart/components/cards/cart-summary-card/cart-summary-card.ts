import { Component, input, output } from '@angular/core';

import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-cart-summary-card',
  imports: [CurrencyPipe],
  templateUrl: './cart-summary-card.html',
})
export class CartSummaryCard {
  subtotal = input.required<number>();
  deliveryFee = input.required<number>();
  total = input.required<number>();
  missingForFreeDelivery = input.required<number>();
  showCheckoutButton = input<boolean>(true);
  disabled = input<boolean>(false);

  checkout = output<void>();
}
