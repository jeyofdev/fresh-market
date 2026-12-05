import { Component, computed, effect, input, output, signal } from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductPagination } from '@app/components/pagination/pagination';
import { SelectField } from '@app/components/ui/form/select-field/select-field';
import { TableCell } from '@app/components/ui/table/table-cell/table-cell';
import { TableHead } from '@app/components/ui/table/table-head/table-head';
import { TableRowActions } from '@app/components/ui/table/table-row-actions/table-row-actions';
import { TableRowEmpty } from '@app/components/ui/table/table-row-empty/table-row-empty';
import { TableTitle } from '@app/components/ui/table/table-title/table-title';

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
  imports: [
    CurrencyPipe,
    FormsModule,
    ProductPagination,
    TableHead,
    TableCell,
    TableRowActions,
    TableRowEmpty,
    SelectField,
    TableTitle,
  ],
  templateUrl: './product-table.html',
})
export class ProductTable {
  products = input<AdminProductRow[]>([]);
  categories = input<AdminCategoryFilterOption[]>([]);
  active = input<boolean>(true);
  pageSize = input<number>(8);

  editProduct = output<AdminProductRow>();
  deleteProduct = output<AdminProductRow>();

  selectedCategoryFilter = signal<string>('all');
  currentPage = signal<number>(1);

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

  readonly categorySelectOptions = computed(() => [
    { value: 'all', label: 'Toutes les catégories' },
    ...this.filterOptions().map((opt) => ({
      value: opt.value,
      label: opt.label,
    })),
  ]);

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

  readonly totalPages = computed(() => {
    const size = Math.max(1, this.pageSize());
    return Math.max(1, Math.ceil(this.filteredProducts().length / size));
  });

  readonly paginatedProducts = computed(() => {
    const size = Math.max(1, this.pageSize());
    const page = Math.min(Math.max(1, this.currentPage()), this.totalPages());
    const start = (page - 1) * size;
    return this.filteredProducts().slice(start, start + size);
  });

  constructor() {
    effect(() => {
      this.selectedCategoryFilter();
      this.pageSize();
      this.currentPage.set(1);
    });

    effect(() => {
      const maxPage = this.totalPages();
      if (this.currentPage() > maxPage) {
        this.currentPage.set(maxPage);
      }
    });
  }

  onCategoryFilterChange(value: string): void {
    this.selectedCategoryFilter.set(value);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }
}
