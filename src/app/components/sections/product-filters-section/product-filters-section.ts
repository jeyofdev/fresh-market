import { Component, input, output } from '@angular/core';

import { PriceRange } from '@app/model/price-range.model';

@Component({
  selector: 'app-product-filters',
  imports: [],
  templateUrl: './product-filters-section.html',
})
export class ProductFilters {
  categories = input<string[]>(['Fruits', 'Légumes', 'Épices']);
  selectedCategory = input<string>('all');
  priceMin = input<number | null>(null);
  priceMax = input<number | null>(null);

  categoryChange = output<string>();
  priceRangeChange = output<PriceRange>();
  resetFilters = output<void>();

  onSelectCategory(category: string): void {
    this.categoryChange.emit(category);
  }

  onMinInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const min = raw === '' ? null : Number(raw);
    this.priceRangeChange.emit({ min, max: this.priceMax() });
  }

  onMaxInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const max = raw === '' ? null : Number(raw);
    this.priceRangeChange.emit({ min: this.priceMin(), max });
  }

  onReset(): void {
    this.resetFilters.emit();
  }
}
