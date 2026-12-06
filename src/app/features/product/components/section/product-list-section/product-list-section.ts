import { Component, computed, inject, input, output, signal } from '@angular/core';
import { map, tap } from 'rxjs';

import { CategoryService } from '@features/category/services/category.service';
import { PriceRange } from '@shared/models/price-range.model';
import { ProductFilters } from '@features/product/components/section/product-filters-section/product-filters-section';
import { ProductList } from '@features/product/components/product-list/product-list';
import { ProductPagination } from '@shared/ui/pagination/pagination';
import { SortOption } from '@shared/types/type';

@Component({
  selector: 'app-product-list-section',
  imports: [ProductFilters, ProductList, ProductPagination],
  templateUrl: './product-list-section.html',
})
export class ProductListSection {
  private categoryService = inject(CategoryService);

  categories = signal<string[]>([]);

  totalResults = input<number>(8);
  sortBy = input<SortOption>('default');
  searchQuery = input<string>('');
  selectedCategory = input<string>('all');
  priceMin = input<number | null>(null);
  priceMax = input<number | null>(null);
  isEmpty = input<boolean>(false);
  currentPage = input<number>(1);
  totalPages = input<number>(2);

  sortChange = output<SortOption>();
  searchChange = output<string>();
  categoryChange = output<string>();
  priceRangeChange = output<PriceRange>();
  resetFilters = output<void>();
  pageChange = output<number>();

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

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as SortOption;
    this.sortChange.emit(value);
  }

  onMobileSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchChange.emit(value);
  }
}
