import { Component, computed, effect, input, output, signal } from '@angular/core';

import { CategoryShowcaseItem } from '@app/model/category-showcase-item.model';
import { FormsModule } from '@angular/forms';
import { TableCell } from '@app/components/ui/table/table-cell/table-cell';
import { TableHead } from '@app/components/ui/table/table-head/table-head';
import { TableRowActions } from '@app/components/ui/table/table-row-actions/table-row-actions';
import { TableRowEmpty } from '@app/components/ui/table/table-row-empty/table-row-empty';
import { TableTitle } from '@app/components/ui/table/table-title/table-title';

export interface AdminCategoryRow {
  id?: string | number;
  title: string;
}

export interface CategoryProductLink {
  category?: string;
}

@Component({
  selector: 'app-category-table',
  imports: [FormsModule, TableCell, TableHead, TableRowActions, TableRowEmpty, TableTitle],
  templateUrl: './category-table.html',
})
export class CategoryTable {
  categories = input<CategoryShowcaseItem[]>([]);
  products = input<CategoryProductLink[]>([]);
  active = input<boolean>(false);
  showHeader = input<boolean>(true);

  editCategory = output<CategoryShowcaseItem>();
  deleteCategory = output<CategoryShowcaseItem>();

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
}
