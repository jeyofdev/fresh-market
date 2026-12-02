import { Component, computed, inject, input, output, signal } from '@angular/core';
import { map, tap } from 'rxjs';

import { CategoryService } from '@app/services/category.service';
import { PriceRange } from '@app/model/price-range.model';
import { ProductFilters } from '@app/components/sections/product-filters-section/product-filters-section';
import { ProductList } from '@app/components/list/product-list/product-list';
import { ProductPagination } from '@app/components/pagination/product-pagination/product-pagination';
import { SortOption } from '@app/types/type';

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
