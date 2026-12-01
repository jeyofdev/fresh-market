import { Component, input, output } from '@angular/core';
import {
  PriceRange,
  ProductFilters,
} from '@app/components/sections/product-filters/product-filters';

import { ProductList } from '@app/components/list/product-list/product-list';
import { ProductPagination } from '@app/components/pagination/product-pagination/product-pagination';

export type SortOption = 'default' | 'price-asc' | 'price-desc';

@Component({
  selector: 'app-product-list-section',
  imports: [ProductFilters, ProductList, ProductPagination],
  templateUrl: './product-list-section.html',
  styleUrl: './product-list-section.css',
})
export class ProductListSection {
  totalResults = input<number>(8);
  sortBy = input<SortOption>('default');
  searchQuery = input<string>('');
  categories = input<string[]>(['Fruits', 'Légumes', 'Épices']);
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

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as SortOption;
    this.sortChange.emit(value);
  }

  onMobileSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchChange.emit(value);
  }
}
