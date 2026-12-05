import { Component, input } from '@angular/core';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart-empty-card',
  imports: [RouterLink],
  templateUrl: './cart-empty-card.html',
})
export class CartEmptyCard {
  title = input.required<string>();
  description = input.required<string>();
  btnLabel = input.required<string>();
}
