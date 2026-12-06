import { Component, computed, effect, input, output, signal } from '@angular/core';

import { Category } from '@features/category/models/category.model';
import { DashboardCategoryRow } from '@features/dashboard/models/dashboard-category-row.model';
import { DashboardProductRow } from '@features/dashboard/models/dashboard-product-row.model';
import { FormsModule } from '@angular/forms';
import { ProductTable } from '@features/dashboard/components/table/product-table/product-table';
import { RouterLink } from '@angular/router';

export type AdminTab = 'products' | 'categories';

@Component({
  selector: 'app-dashboard-products-section',
  imports: [FormsModule, ProductTable, RouterLink],
  templateUrl: './dashboard-products-section.html',
})
export class DashboardProductsSection {
  products = input<DashboardProductRow[]>([]);
  categories = input<DashboardCategoryRow[]>([]);
  initialTab = input<AdminTab>('products');

  editProduct = output<DashboardProductRow>();
  deleteProduct = output<DashboardProductRow>();
  saveCategory = output<{ name: string; editingId?: string | number }>();
  deleteCategory = output<DashboardCategoryRow>();

  activeTab = signal<AdminTab>('products');
  selectedCategoryFilter = signal<string>('all');

  categoryTitleInput = signal<string>('');
  editingCategoryId = signal<string | number | undefined>(undefined);

  constructor() {
    effect(() => {
      this.activeTab.set(this.initialTab());
    });
  }

  readonly productShowcaseCategories = computed<Category[]>(() =>
    this.categories().map((cat, index) => ({
      id:
        cat.id !== undefined && String(cat.id).trim() !== ''
          ? String(cat.id)
          : cat.title || `cat-${index}`,
      title: cat.title,
      subtitle: '',
      imageSrc: '',
      imageAlt: cat.title,
    })),
  );

  readonly isEditingCategory = computed(() => this.editingCategoryId() !== undefined);

  readonly categoryOptions = computed(() => {
    const titles = new Set<string>();

    for (const cat of this.categories()) {
      const clean = cat.title.trim();
      if (clean) titles.add(clean);
    }

    for (const prod of this.products()) {
      const clean = prod.category.trim();
      if (clean) titles.add(clean);
    }

    return Array.from(titles).sort((a, b) => a.localeCompare(b, 'fr'));
  });

  readonly filteredProducts = computed(() => {
    const filter = this.selectedCategoryFilter();
    if (filter === 'all') {
      return this.products();
    }

    const normalizedFilter = filter.trim().toLowerCase();
    const selectedCat = this.categories().find((c) => this.getCategoryKey(c) === normalizedFilter);

    if (selectedCat) {
      return this.products().filter((p) => this.matchesProductToCategory(p.category, selectedCat));
    }

    return this.products().filter(
      (p) => (p.category ?? '').trim().toLowerCase() === normalizedFilter,
    );
  });

  readonly categoryRowsWithCount = computed(() => {
    const allProducts = this.products();

    return this.categories().map((cat) => {
      const count = allProducts.filter((p) =>
        this.matchesProductToCategory(p.category, cat),
      ).length;

      return { category: cat, count };
    });
  });

  selectTab(tab: AdminTab): void {
    this.activeTab.set(tab);
  }

  onCategoryFilterChange(value: string): void {
    this.selectedCategoryFilter.set(value);
  }

  onDeleteCategoryFromTable(cat: Category): void {
    this.deleteCategory.emit({
      id: cat.id,
      title: cat.title,
    });
  }

  startEditCategory(cat: DashboardCategoryRow): void {
    this.editingCategoryId.set(cat.id ?? cat.title);
    this.categoryTitleInput.set(cat.title);
  }

  cancelEditCategory(): void {
    this.editingCategoryId.set(undefined);
    this.categoryTitleInput.set('');
  }

  onCategoryFormSubmit(): void {
    const cleanName = this.categoryTitleInput().trim();
    if (!cleanName) return;

    this.saveCategory.emit({
      name: cleanName,
      editingId: this.editingCategoryId(),
    });

    this.cancelEditCategory();
  }

  private getCategoryKey(cat: DashboardCategoryRow): string {
    return String(cat.id ?? cat.title)
      .trim()
      .toLowerCase();
  }

  private matchesProductToCategory(
    productCategory: string,
    category: DashboardCategoryRow,
  ): boolean {
    const prodCat = (productCategory ?? '').trim().toLowerCase();
    if (!prodCat) {
      return false;
    }

    const catId = category.id !== undefined ? String(category.id).trim().toLowerCase() : '';
    const catTitle = (category.title ?? '').trim().toLowerCase();

    return (catId !== '' && prodCat === catId) || (catTitle !== '' && prodCat === catTitle);
  }
}
