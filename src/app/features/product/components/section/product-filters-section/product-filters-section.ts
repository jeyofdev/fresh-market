import { Component, effect, inject, input, output, signal } from '@angular/core';

import { CategoryService } from '@features/category/services/category.service';
import { PriceRange } from '@shared/models/price-range.model';
import { tap } from 'rxjs';

@Component({
  selector: 'app-product-filters-section',
  imports: [],
  templateUrl: './product-filters-section.html',
})
export class ProductFilters {
  private categoryService = inject(CategoryService);

  categories = signal<string[]>([]);

  searchQuery = input<string>('');
  selectedCategory = input<string>('all');
  priceMin = input<number | null>(null);
  priceMax = input<number | null>(null);

  draftSearch = signal<string>('');

  searchChange = output<string>();
  categoryChange = output<string>();
  priceRangeChange = output<PriceRange>();
  resetFilters = output<void>();

  constructor() {
    effect(() => {
      this.draftSearch.set(this.searchQuery());
    });
  }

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

  onSearchDraftInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.draftSearch.set(value);

    if (value === '' && this.searchQuery() !== '') {
      this.searchChange.emit('');
    }
  }

  onSearchEnter(event: Event): void {
    event.preventDefault();
    this.searchChange.emit(this.draftSearch().trim());
  }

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
    this.draftSearch.set('');
    this.resetFilters.emit();
  }
}
