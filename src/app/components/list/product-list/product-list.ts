import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-product-list',
  imports: [],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList {
  isEmpty = input<boolean>(false);

  resetFilters = output<void>();

  onReset(): void {
    this.resetFilters.emit();
  }
}
