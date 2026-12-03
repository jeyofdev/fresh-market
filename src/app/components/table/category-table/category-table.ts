import { Component, computed, input, output, signal } from '@angular/core';

import { FormsModule } from '@angular/forms';

export interface AdminCategoryRow {
  id?: string | number;
  title: string;
}

export interface CategoryProductLink {
  category?: string;
}

@Component({
  selector: 'app-category-table',
  imports: [FormsModule],
  templateUrl: './category-table.html',
})
export class CategoryTable {
  categories = input<AdminCategoryRow[]>([]);
  products = input<CategoryProductLink[]>([]);
  active = input<boolean>(false);
  showForm = input<boolean>(true);

  saveCategory = output<{ name: string; editingId?: string | number }>();
  deleteCategory = output<AdminCategoryRow>();

  categoryTitleInput = signal<string>('');
  editingCategoryId = signal<string | number | undefined>(undefined);

  readonly isEditingCategory = computed(() => this.editingCategoryId() !== undefined);

  readonly categoryRowsWithCount = computed(() => {
    const allProducts = this.products();

    return this.categories().map((cat) => {
      const catId = cat.id !== undefined ? String(cat.id).trim().toLowerCase() : '';
      const catTitle = (cat.title ?? '').trim().toLowerCase();

      const count = allProducts.filter((p) => {
        const prodCat = (p.category ?? '').trim().toLowerCase();
        if (!prodCat) return false;

        return (catId !== '' && prodCat === catId) || (catTitle !== '' && prodCat === catTitle);
      }).length;

      return { category: cat, count };
    });
  });

  showHeader = input<boolean>(true);

  readonly countLabel = computed(() => {
    const count = this.categoryRowsWithCount().length;
    return count <= 1 ? `${count} catégorie` : `${count} catégories`;
  });

  startEditCategory(cat: AdminCategoryRow): void {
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
}
