import { Component, input } from '@angular/core';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-order-confirmed-card',
  imports: [RouterLink],
  templateUrl: './order-confirmed-card.html',
})
export class OrderConfirmedCard {
  title = input.required<string>();
  btnLabel = input.required<string>();
}
