import { Component, computed, input, output, signal } from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface AdminProductRow {
  id: string | number;
  title: string;
  category: string;
  price: number;
  stock: number;
  unit?: string;
}

export interface AdminCategoryFilterOption {
  id?: string | number;
  title: string;
}

@Component({
  selector: 'app-product-table',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './product-table.html',
})
export class ProductTable {
  products = input<AdminProductRow[]>([]);
  categories = input<AdminCategoryFilterOption[]>([]);
  active = input<boolean>(true);

  editProduct = output<AdminProductRow>();
  deleteProduct = output<AdminProductRow>();

  selectedCategoryFilter = signal<string>('all');

  readonly filterOptions = computed(() =>
    this.categories().map((cat) => ({
      value: String(cat.id ?? cat.title),
      key: String(cat.id ?? cat.title)
        .trim()
        .toLowerCase(),
      titleKey: cat.title.trim().toLowerCase(),
      label: cat.title,
    })),
  );

  readonly filteredProducts = computed(() => {
    const filter = this.selectedCategoryFilter();
    if (filter === 'all') {
      return this.products();
    }

    const normalizedFilter = filter.trim().toLowerCase();
    const matchedOption = this.filterOptions().find(
      (opt) => opt.key === normalizedFilter || opt.titleKey === normalizedFilter,
    );

    return this.products().filter((product) => {
      const prodCat = (product.category ?? '').trim().toLowerCase();
      if (!prodCat) return false;

      if (matchedOption) {
        return prodCat === matchedOption.key || prodCat === matchedOption.titleKey;
      }

      return prodCat === normalizedFilter;
    });
  });

  onCategoryFilterChange(value: string): void {
    this.selectedCategoryFilter.set(value);
  }
}
