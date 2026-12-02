import { Component, inject, input, output, signal } from '@angular/core';

import { CategoryService } from '@app/services/category.service';
import { PriceRange } from '@app/model/price-range.model';
import { tap } from 'rxjs';

@Component({
  selector: 'app-product-filters-section',
  imports: [],
  templateUrl: './product-filters-section.html',
})
export class ProductFilters {
  private categoryService = inject(CategoryService);

  categories = signal<string[]>([]);

  selectedCategory = input<string>('all');
  priceMin = input<number | null>(null);
  priceMax = input<number | null>(null);

  categoryChange = output<string>();
  priceRangeChange = output<PriceRange>();
  resetFilters = output<void>();

  ngOnInit(): void {
    this.categoryService
      .findAll()
      .pipe(
        tap((categories) => {
          this.categories.set(categories.map((cat) => cat.id));
        }),
      )
      .subscribe();
  }

  onSelectCategory(category: string): void {
    console.log('Selected category:', category);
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
