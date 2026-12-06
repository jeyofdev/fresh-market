import { Component, computed, input, output } from '@angular/core';

import { CategoryProductLink } from '@features/dashboard/models/category-product-link.model';
import { CategoryShowcaseItem } from '@features/category/models/category-showcase-item.model';
import { FormsModule } from '@angular/forms';
import { TableCell } from '@shared/ui/table/table-cell/table-cell';
import { TableHead } from '@shared/ui/table/table-head/table-head';
import { TableRowActions } from '@shared/ui/table/table-row-actions/table-row-actions';
import { TableRowEmpty } from '@shared/ui/table/table-row-empty/table-row-empty';
import { TableTitle } from '@shared/ui/table/table-title/table-title';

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
