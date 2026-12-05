import { Component, computed, effect, input, output, signal } from '@angular/core';

import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { FormsModule } from '@angular/forms';
import { TableCell } from '@app/components/ui/table/table-cell/table-cell';
import { TableHead } from '@app/components/ui/table/table-head/table-head';
import { TableRowActions } from '@app/components/ui/table/table-row-actions/table-row-actions';
import { TableRowEmpty } from '@app/components/ui/table/table-row-empty/table-row-empty';

export interface AdminCategoryRow {
  id?: string | number;
  title: string;
}

export interface CategoryProductLink {
  category?: string;
}

@Component({
  selector: 'app-category-table',
  imports: [FormsModule, TableCell, TableHead, TableRowActions, TableRowEmpty],
  templateUrl: './category-table.html',
})
export class CategoryTable {
  categories = input<CategoryShowcaseItem[]>([]);
  products = input<CategoryProductLink[]>([]);
  active = input<boolean>(false);
  showForm = input<boolean>(true);
  showHeader = input<boolean>(true);
  editingCategory = input<CategoryShowcaseItem | null | undefined>(undefined);

  saveCategory = output<{ name: string; editingId?: string | number }>();
  editCategory = output<CategoryShowcaseItem>();
  deleteCategory = output<CategoryShowcaseItem>();
  cancelEdit = output<void>();

  categoryTitleInput = signal<string>('');
  categorySubtitleInput = signal<string>('');
  categoryImageSrcInput = signal<string>('');
  categoryImageAltInput = signal<string>('');
  categoryStitchSrcInput = signal<string>('');
  editingCategoryId = signal<string | undefined>(undefined);

  private lastSyncedId: string | null = null;

  constructor() {
    effect(() => {
      const target = this.editingCategory();
      const targetId = target?.id ?? null;

      if (targetId !== this.lastSyncedId) {
        this.lastSyncedId = targetId;
        if (target) {
          this.editingCategoryId.set(target.id);
          this.categoryTitleInput.set(target.title ?? '');
          this.categorySubtitleInput.set(target.subtitle ?? '');
          this.categoryImageSrcInput.set(target.imageSrc ?? '');
          this.categoryImageAltInput.set(target.imageAlt ?? '');
          this.categoryStitchSrcInput.set(target.stitchSrc ?? '');
        } else {
          this.resetLocalForm();
        }
      }
    });
  }

  readonly isEditingCategory = computed(() => {
    const id = this.editingCategoryId();
    return id !== undefined && id.trim().length > 0;
  });

  readonly countLabel = computed(() => {
    const count = this.categoryRowsWithCount().length;
    return count <= 1 ? `${count} catégorie` : `${count} catégories`;
  });

  readonly categoryRowsWithCount = computed(() => {
    const allProducts = this.products();

    return this.categories().map((cat) => {
      const catId = cat.id ? String(cat.id).trim().toLowerCase() : '';
      const catTitle = (cat.title ?? '').trim().toLowerCase();

      const count = allProducts.filter((p) => {
        const prodCat = (p.category ?? '').trim().toLowerCase();
        if (!prodCat) return false;

        return (catId !== '' && prodCat === catId) || (catTitle !== '' && prodCat === catTitle);
      }).length;

      return { category: cat, count };
    });
  });

  startEditCategory(cat: CategoryShowcaseItem): void {
    this.lastSyncedId = cat.id;
    this.editingCategoryId.set(cat.id);
    this.categoryTitleInput.set(cat.title ?? '');
    this.categorySubtitleInput.set(cat.subtitle ?? '');
    this.categoryImageSrcInput.set(cat.imageSrc ?? '');
    this.categoryImageAltInput.set(cat.imageAlt ?? '');
    this.categoryStitchSrcInput.set(cat.stitchSrc ?? '');
    this.editCategory.emit(cat);
  }

  cancelEditCategory(): void {
    this.lastSyncedId = null;
    this.resetLocalForm();
    this.cancelEdit.emit();
  }

  onCategoryFormSubmit(): void {
    const cleanName = this.categoryTitleInput().trim();
    if (!cleanName) return;

    this.saveCategory.emit({
      name: cleanName,
      editingId: this.editingCategoryId(),
    });

    this.lastSyncedId = null;
    this.resetLocalForm();
  }

  private resetLocalForm(): void {
    this.editingCategoryId.set(undefined);
    this.categoryTitleInput.set('');
    this.categorySubtitleInput.set('');
    this.categoryImageSrcInput.set('');
    this.categoryImageAltInput.set('');
    this.categoryStitchSrcInput.set('');
  }
}
